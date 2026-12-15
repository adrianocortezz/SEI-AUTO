// The same self-contained function runs before injection and inside the tab.
export function inspectStructure(url) {
  const page = new URL(url ?? location.href);
  const actions = page.searchParams.getAll("acao");
  if (page.origin !== "https://sei.sistemas.ro.gov.br" ||
      page.protocol !== "https:" || page.username || page.password ||
      page.pathname !== "/sei/controlador.php" ||
      actions.length !== 1 || actions[0] !== "procedimento_controlar") return null;
  if (url !== undefined) return true;
  if (window !== window.top || document.querySelector('input[type="password" i]')) return null;
  return {
    received: !!document.querySelector("table#tblProcessosRecebidos"),
    generated: !!document.querySelector("table#tblProcessosGerados")
  };
}

export async function diagnose(api) {
  const denied = "Abra Controle de Processos no SEI/RO. A tela de login não é compatível.";
  try {
    const [tab] = await api.tabs.query({active:true, currentWindow:true});
    if (!tab?.url || !Number.isInteger(tab.id) || !inspectStructure(tab.url)) return denied;
    const [frame] = await api.scripting.executeScript({
      target:{tabId:tab.id, frameIds:[0]}, world:"ISOLATED", func:inspectStructure
    });
    const result = frame?.result;
    if (frame?.frameId !== 0 || typeof result?.received !== "boolean" ||
        typeof result?.generated !== "boolean") return denied;
    const label = flag => flag ? "presente" : "não localizada";
    return "Tabela de recebidos " + label(result.received) +
      ". Tabela de gerados " + label(result.generated) + ".";
  } catch {
    return "Verificação indisponível. Reabra a extensão na aba desejada.";
  }
}

if (typeof document !== "undefined") {
  const button = document.getElementById("ro-check");
  button.onclick = async () => {
    button.disabled = true;
    document.getElementById("ro-status").value = await diagnose(globalThis.chrome);
    button.disabled = false;
  };
}
