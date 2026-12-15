import {normalize, board, states, deadline, differences} from "./core.mjs";
const el = id => document.getElementById(id);
const stars = new Set();
let rows = normalize("fixture-v5", {rows:[
  {id:"A1",title:"Revisar minuta",state:"active"},
  {id:"B2",title:"Conferir anexos",state:"pending"}
]});
for (const [key,label] of Object.entries(states)) el("filter").add(new Option(label,key));

function render(focusId) {
  const container = el("board");
  container.replaceChildren();
  const groups = board(rows, el("query").value, el("filter").value, stars, el("only").checked);
  for (const [state,items] of Object.entries(groups)) {
    if (!items.length) continue;
    const heading = document.createElement("h2");
    heading.textContent = states[state] + " · " + items.length;
    container.append(heading);
    for (const item of items) {
      const card = document.createElement("article");
      const title = document.createElement("span");
      title.textContent = item.id + " · " + item.title;
      const star = document.createElement("button");
      star.textContent = stars.has(item.id) ? "★" : "☆";
      star.setAttribute("aria-label", "Favorito " + item.id);
      star.setAttribute("aria-pressed", String(stars.has(item.id)));
      star.onclick = () => {
        if (stars.has(item.id)) stars.delete(item.id);
        else stars.add(item.id);
        render(item.id);
      };
      const project = document.createElement("input");
      project.placeholder = "Projeto";
      project.setAttribute("aria-label", "Projeto " + item.id);
      project.maxLength = 64;
      project.value = item.project || "";
      project.oninput = () => { item.project = project.value; };
      card.append(star,title,project);
      container.append(card);
      if (focusId === item.id) star.focus();
    }
  }
  if (!container.childElementCount) container.textContent = "Nenhum resultado";
}
for (const id of ["query","filter","only"]) el(id).oninput = () => render();
el("load").onclick = async () => {
  const file = el("file").files[0];
  const profile = el("profile").value;
  el("load").disabled = true;
  try {
    if (!file || file.size > 1048576) throw Error();
    const text = new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer());
    rows = normalize(profile, JSON.parse(text));
    stars.clear();
    el("query").value = el("filter").value = "";
    el("only").checked = false;
    render();
    el("notice").textContent = rows.length + " registros importados";
  } catch {
    el("notice").textContent = "Importação recusada. Confira perfil, JSON e limite de 1 MiB. Quadro anterior mantido.";
  } finally { el("load").disabled = false; }
};
el("ref").oninput = el("due").oninput = () => {
  try { el("result").value = deadline(el("due").value,el("ref").value); }
  catch { el("result").value = "Informe duas datas válidas."; }
};
el("compare").onclick = () => {
  el("diff").textContent = differences(el("left").value,el("right").value).join("\n") || "Textos iguais";
};
render();
