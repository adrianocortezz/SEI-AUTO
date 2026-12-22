// The same self-contained function runs before injection and inside the tab.
export function inspectStructure(url, count = false) {
  const page = new URL(url ?? location.href);
  const actions = page.searchParams.getAll("acao");
  if (page.origin !== "https://sei.sistemas.ro.gov.br" ||
      page.protocol !== "https:" || page.username || page.password ||
      page.pathname !== "/sei/controlador.php" ||
      actions.length !== 1 || actions[0] !== "procedimento_controlar") return null;
  if (url != null) return true;
  if (window !== window.top || document.querySelector('input[type="password" i]')) return null;
  if (count) {
    const visible = element => element.checkVisibility({visibilityProperty:true, opacityProperty:true})
      && element.getClientRects().length > 0;
    function total(selector) {
      const table = document.querySelector(selector);
      if (!table || !visible(table)) return null;
      if (table.rows.length > 500) return "limit";
      let rows = 0;
      for (const row of table.rows) {
        if (row.parentElement.tagName !== "TBODY" || !visible(row) || !row.querySelector("td")) continue;
        const links = row.getElementsByTagName("a");
        if (links.length > 20) return "limit";
        const recognized = Array.from(links).some(link =>
          link.closest("tr") === row && visible(link) &&
          /^\d{4,5}\.\d{6}\/\d{4}-\d{2}$/.test(link.innerText.trim()));
        if (!recognized) return "unknown";
        rows++;
      }
      return rows;
    }
    return {received:total("table#tblProcessosRecebidos"), generated:total("table#tblProcessosGerados")};
  }
  return {
    received: !!document.querySelector("table#tblProcessosRecebidos"),
    generated: !!document.querySelector("table#tblProcessosGerados")
  };
}

export async function diagnose(api, count = false) {
  const denied = "Abra Controle de Processos no SEI/RO. A tela de login não é compatível.";
  try {
    const [tab] = await api.tabs.query({active:true, currentWindow:true});
    if (!tab?.url || !Number.isInteger(tab.id) || !inspectStructure(tab.url)) return denied;
    const [frame] = await api.scripting.executeScript({
      target:{tabId:tab.id, frameIds:[0]}, world:"ISOLATED", func:inspectStructure, args:[null, count]
    });
    const result = frame?.result;
    if (frame?.frameId !== 0 || !result) return denied;
    if (count) {
      function format(value) {
        if (value === null) return "tabela ausente ou oculta";
        if (value === "limit") return "limite excedido";
        if (value === "unknown") return "formato desconhecido";
        if (!Number.isInteger(value) || value < 0 || value > 500) throw Error();
        return String(value);
      }
      return "Linhas visíveis nesta página — recebidos " + format(result.received) +
        " · gerados " + format(result.generated);
    }
    if (typeof result?.received !== "boolean" ||
        typeof result?.generated !== "boolean") return denied;
    const label = flag => flag ? "presente" : "não localizada";
    return "Tabela de recebidos " + label(result.received) +
      ". Tabela de gerados " + label(result.generated) + ".";
  } catch {
    return "Verificação indisponível. Reabra a extensão na aba desejada.";
  }
}

if (typeof document !== "undefined") {
  const buttons = document.querySelectorAll("#ro-check, #ro-count");
  const status = document.getElementById("ro-status");
  for (const button of buttons) {
    button.onclick = async () => {
      buttons.forEach(item => item.disabled = true);
      status.value = "Verificando…";
      status.value = await diagnose(globalThis.chrome, button.id === "ro-count");
      buttons.forEach(item => item.disabled = false);
    };
  }
}
