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
    function total(selector, ids) {
      const tables = document.querySelectorAll(selector);
      if (tables.length > 1) return "unknown";
      const table = tables[0];
      if (!table || !visible(table)) return null;
      if (table.rows.length > 500) return "limit";
      let rows = 0;
      for (const row of table.rows) {
        if (row.parentElement.tagName !== "TBODY" || !visible(row) || !row.querySelector("td")) continue;
        const links = row.getElementsByTagName("a");
        if (links.length > 20) return "limit";
        const numbers = new Set();
        for (const link of links) {
          if (link.closest("tr") !== row || !visible(link)) continue;
          const number = link.innerText.trim();
          if (/^\d{4,5}\.\d{6}\/\d{4}-\d{2}$/.test(number)) numbers.add(number);
        }
        if (numbers.size !== 1) return "unknown";
        ids.add(numbers.values().next().value);
        rows++;
      }
      return rows;
    }
    const incoming = new Set(), outgoing = new Set();
    const received = total("table#tblProcessosRecebidos", incoming);
    const generated = total("table#tblProcessosGerados", outgoing);
    const both = Number.isInteger(received) && Number.isInteger(generated);
    return {
      received, generated,
      uniqueReceived:Number.isInteger(received) ? incoming.size : null,
      uniqueGenerated:Number.isInteger(generated) ? outgoing.size : null,
      shared:both ? [...incoming].filter(id => outgoing.has(id)).length : null
    };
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
      const {received,generated,uniqueReceived,uniqueGenerated,shared} = result;
      function summary(label,rows,unique) {
        if (!Number.isInteger(rows)) {
          if (unique !== null) throw Error();
          return label + " · " + format(rows);
        }
        if (!Number.isInteger(unique) || unique < Math.min(rows,1) || unique > rows) throw Error();
        return label + " · linhas " + format(rows) + " · distintos " + unique +
          " · repetições " + (rows - unique);
      }
      const lines = [
        "Página atual",
        summary("Recebidos",received,uniqueReceived),
        summary("Gerados",generated,uniqueGenerated)
      ];
      if (uniqueReceived !== null && uniqueGenerated !== null) {
        if (!Number.isInteger(shared) || shared < 0 || shared > Math.min(uniqueReceived,uniqueGenerated))
          throw Error();
        lines.push("Nas duas tabelas · " + shared,
          "Total sem duplicidade · " + (uniqueReceived + uniqueGenerated - shared));
      } else {
        if (shared !== null) throw Error();
        lines.push("Total indisponível. Confira as duas tabelas.");
      }
      return lines.join("\n");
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
