import {Documents, Tasks} from "./session.mjs";
let documents = new Documents();
import {readBoard, normalize, board, states, deadline, differences, dueLabels, pageOf} from "./core.mjs";
const el = id => document.getElementById(id);
const stars = new Set();
let rows = normalize("fixture-v5", {rows:[
  {id:"A1",title:"Revisar minuta",state:"active"},
  {id:"B2",title:"Conferir anexos",state:"pending"}
]});
for (const [key,label] of Object.entries(states)) el("filter").add(new Option(label,key));
let page = 1;
for (const [key,label] of Object.entries(dueLabels)) el("urgency").add(new Option(label,key));

function dueEditor(item,status) {
  const line = document.createElement("div");
  line.className = "due";
  const field = document.createElement("input");
  field.type = "date";
  field.required = true;
  field.min = "0001-01-01";
  field.max = "9999-12-31";
  field.value = item.due || "";
  field.setAttribute("aria-label", "Vencimento " + item.id);
  const badge = document.createElement("output");
  badge.dataset.status = status;
  badge.value = dueLabels[status];
  field.oninput = () => {
    badge.value = "Aguardando confirmação";
    badge.dataset.status = "";
  };
  const save = button("Salvar prazo", () => {
    if (!field.reportValidity()) return;
    item.due = field.value;
    render();
  });
  save.setAttribute("aria-label","Salvar prazo " + item.id);
  line.append(field,save);
  if (item.due) {
    const clear = button("Remover", () => {
      delete item.due;
      render();
    });
    clear.setAttribute("aria-label", "Remover prazo " + item.id);
    line.append(clear);
  }
  line.append(badge);
  return line;
}

function updatePage(groups) {
  const valid = el("reference").validity.valid && el("warning").validity.valid;
  const reference = valid ? el("reference").value : "";
  el("hint").value = !valid ? "Confira a data e o alerta inteiro de 0 a 365 dias." :
    !reference ? "Escolha uma referência para classificar os vencimentos." : "";
  if (!reference && el("urgency").value !== "sem_data") el("urgency").value = "";
  const result = pageOf(groups,reference,el("warning").valueAsNumber,el("urgency").value,page);
  for (const option of el("urgency").options) {
    if (!option.value) continue;
    option.disabled = !reference && option.value !== "sem_data";
    option.textContent = dueLabels[option.value] + " (" + result.counts[option.value] + ")";
  }
  page = result.page;
  el("previous").disabled = page === 1;
  el("next").disabled = page === result.pages;
  el("total").value = result.total + " resultados · " + page + " de " + result.pages;
  return result.visible;
}
el("previous").onclick = () => { page--; render(); };
el("next").onclick = () => { page++; render(); };

function render(focusId) {
  const container = el("board");
  container.replaceChildren();
  const visible = el("pending").checked ? rows.filter(row => row.tasks?.pending) : rows;
  const groups = board(visible, el("query").value, el("filter").value, stars, el("only").checked);
  for (const [state,items] of Object.entries(updatePage(groups))) {
    if (!items.length) continue;
    const heading = document.createElement("h2");
    heading.textContent = states[state] + " · " + items.length;
    container.append(heading);
    for (const {item,status} of items) {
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
      container.append(card, dueEditor(item,status), taskPanel(item));
      if (focusId === item.id) star.focus();
    }
  }
  if (!container.childElementCount) container.textContent = "Nenhum resultado";
}
for (const id of ["query","filter","only","pending","urgency","reference","warning"]) el(id).oninput = () => { page = 1; render(); };
el("load").onclick = async () => {
  const file = el("file").files[0];
  const profile = el("profile").value;
  el("load").disabled = true;
  try {
    if (!file || file.size > 1048576) throw Error();
    const text = new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer());
    const imported = readBoard(profile, JSON.parse(text));
    rows = imported.rows;
    stars.clear();
    page = 1;
    el("urgency").value = "";
    el("reference").value = imported.reference;
    el("warning").value = imported.warning;
    resetIndex();
    el("pending").checked = false;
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
function button(label, action) {
  const node = document.createElement("button");
  node.textContent = label;
  node.onclick = action;
  return node;
}

function entry() {
  const node = document.createElement("div");
  node.className = "entry";
  return node;
}

function taskPanel(item) {
  const tasks = item.tasks ??= new Tasks();
  const panel = document.createElement("details");
  const summary = document.createElement("summary");
  const list = document.createElement("div");
  const input = document.createElement("input");
  input.maxLength = 120;
  input.placeholder = "Nova demanda";
  input.setAttribute("aria-label", "Nova demanda " + item.id);
  const message = document.createElement("output");
  function update() {
    summary.textContent = "Demandas em aberto · " + tasks.pending;
    list.replaceChildren();
    for (const task of tasks.items) {
      const line = entry();
      const label = document.createElement("label");
      const check = document.createElement("input");
      check.type = "checkbox";
      check.checked = task.done;
      check.onchange = () => {
        task.done = check.checked;
        if (el("pending").checked && !tasks.pending) render();
        else {
          summary.textContent = "Demandas em aberto · " + tasks.pending;
        }
      };
      label.append(check, task.title);
      line.append(label, button("Excluir", () => {
        tasks.remove(task);
        if (el("pending").checked && !tasks.pending) render();
        else update();
      }));
      list.append(line);
    }
  }
  panel.append(summary, list, input, button("Adicionar", () => {
    try {
      tasks.add(input.value);
      input.value = message.value = "";
      update();
      input.focus();
    } catch { message.value = "Informe um texto. Limite de 20 demandas."; }
  }), message);
  update();
  return panel;
}

function renderIndex() {
  const index = el("index");
  index.replaceChildren();
  for (const [name,text] of documents.search(el("search").value)) {
    const line = entry();
    const title = document.createElement("span");
    title.textContent = name;
    function load(id) {
      el(id).value = text;
      el("diff").textContent = "";
    }
    line.append(title, button("Original", () => load("left")),
      button("Revisão", () => load("right")), button("Remover", () => {
        documents.remove(name);
        el("message").value = "Removido do índice. Cópias no comparador permanecem.";
        renderIndex();
      }));
    index.append(line);
  }
}

function resetIndex() {
  documents = new Documents();
  for (const id of ["name","text","search","left","right","message"]) el(id).value = "";
  el("diff").textContent = "";
  renderIndex();
}

el("save").onclick = () => {
  try {
    documents.add(el("name").value, el("text").value);
    el("name").value = el("text").value = el("search").value = "";
    el("message").value = "Documento indexado.";
    renderIndex();
  } catch { el("message").value = "Confira nome único e conteúdo. Limite de 40 documentos."; }
};
el("left").oninput = el("right").oninput = () => { el("diff").textContent = ""; };
el("search").oninput = renderIndex;
render();
