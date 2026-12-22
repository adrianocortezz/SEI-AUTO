import {libraryData,combineLibrary,markers,preferences,sessionV2,restoreV2,validateView,viewFields} from "./session.mjs";
import {schedule,nextDue,referenceWeek,calendar,guide,geminiPlan,n8nPlan,indicators} from "./core.mjs";
import {compose,compareAssignments,expandDraft} from "./core.mjs";
import {Documents, Tasks, snapshot, snapshotLimit, restore} from "./session.mjs";
let documents = new Documents();
import {dashboard, readBoard, normalize, board, states, deadline, differences, dueLabels, pageOf} from "./core.mjs";
const el = id => document.getElementById(id);
for (const label of markers) el("marker").add(new Option(label,label));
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

function edit(label, preview, value, max, save, multiline = false) {
  if (el("load").disabled) return;
  const dialog = el("editor");
  el("change").hidden = multiline;
  el("revision").hidden = !multiline;
  const input = el(multiline ? "revision" : "change");
  el("caption").textContent = label;
  el("preview").textContent = preview;
  el("error").value = "";
  input.maxLength = max;
  input.value = value;
  el("apply").onclick = () => {
    try { save(multiline ? input.value : input.value.trim()); }
    catch { el("error").value = "Confira o valor e os limites indicados."; return; }
    dialog.close();
  };
  dialog.onclose = () => { input.value = ""; el("apply").onclick = null; };
  el("cancel").onclick = () => dialog.close();
  dialog.showModal();
  input.select();
}

const metricLabels = {all:"Todos", only:"Favoritos", pending:"Com demandas abertas",
  sem_data:"Sem prazo", atrasado:"Atrasados", vence_hoje:"Na referência",
  proximo:"Próximos", em_dia:"Em dia"};
for (const [key,label] of Object.entries(metricLabels)) {
  const shortcut = button(label, () => {
    el("query").value = el("marker").value = el("filter").value = "";
    el("only").checked = key === "only";
    el("pending").checked = key === "pending";
    el("urgency").value = Object.hasOwn(dueLabels,key) ? key : "";
    refreshViews();
    page = 1;
    render();
  });
  shortcut.id = "metric-" + key;
  el("metrics").append(shortcut);
}

function updateDashboard() {
  const valid = el("reference").validity.valid && el("warning").validity.valid;
  const summary = dashboard(rows,stars,valid ? el("reference").value : "",el("warning").valueAsNumber);
  const {counts,tasks,done} = summary;
  el("months").textContent = [...calendar(rows)].map(([month,days]) =>
    month + " · " + [...days.values()].reduce((a,b) => a+b,0) + " vencimentos").join("\n") || "Sem prazos";
  const actions = n8nPlan(summary);
  el("report").onclick = () => downloadJSON({schema:"sei-auto.indicators.v1",counts:indicators(summary)},"sei-auto-indicators.json");
  el("actions").textContent = JSON.stringify(actions,null,2);
  el("saveActions").disabled = !actions.length;
  el("saveActions").onclick = () => downloadJSON(actions,"sei-auto-n8n.json");
  el("advice").value = guide(summary);
  el("plan").textContent = JSON.stringify(geminiPlan(summary),null,2);
  for (const [key,count] of Object.entries(counts)) {
    const node = el("metric-" + key);
    node.disabled = count === null;
    node.textContent = metricLabels[key] + " · " + (count ?? "—");
  }
  el("progress").value = tasks ?
    "Demandas concluídas · " + done + " de " + tasks + " (" + Math.floor(done*100/tasks) + "%)" :
    "Nenhuma demanda cadastrada";
}

function updatePage(groups) {
  el("week").disabled = !el("reference").value || !el("reference").validity.valid;
  updateDashboard();
  renderAgenda();
  const valid = el("reference").validity.valid && el("warning").validity.valid;
  const reference = valid ? el("reference").value : "";
  el("hint").value = !valid ? "Confira a data e o alerta inteiro de 0 a 365 dias." :
    !reference ? "Escolha uma referência para classificar os vencimentos." : "";
  if (!reference && el("urgency").value !== "sem_data") el("urgency").value = "";
  const result = pageOf(groups,reference,el("warning").valueAsNumber,el("urgency").value,page,el("group").value,el("sort").value);
  el("markMany").disabled = el("batch").disabled = el("moveMany").disabled = !result.total;
  for (const option of el("urgency").options) {
    if (!option.value) continue;
    option.disabled = !reference && option.value !== "sem_data";
    option.textContent = dueLabels[option.value] + " (" + result.counts[option.value] + ")";
  }
  page = result.page;
  el("previous").disabled = page === 1;
  el("next").disabled = page === result.pages;
  el("total").value = result.total + " resultados · " + page + " de " + result.pages;
  return result;
}
el("batch").onclick = () => {
  const result = render();
  if (!result.total) return;
  edit("Projeto para " + result.total + " registros · todas as páginas",
    result.matches.map(item => JSON.stringify(item.id) + " → " + (item.project || "Sem projeto")).join("\n"),
    "",64, value => {
      if (!value) throw Error("EMPTY");
      for (const item of result.matches) item.project = value;
      render();
    });
};

el("previous").onclick = () => { page--; render(); };
el("next").onclick = () => { page++; render(); };

function render(focusId) {
  renderTree();
  const container = el("board");
  container.replaceChildren();
  const marker = el("marker").value;
  const visible = rows.filter(row => (!marker || (row.marker || "none") === marker) &&
    (!el("pending").checked || row.tasks?.pending));
  const groups = board(visible, el("query").value, el("filter").value, stars, el("only").checked,
    el("reference").validity.valid ? el("reference").value : "");
  container.classList.toggle("compact",el("compact").checked);
  const result = updatePage(groups);
  if (el("group").value === "kanban") { kanban(container,result.buckets); return result; }
  for (const [state,items] of result.buckets) {
    if (!items.length) continue;
    const heading = document.createElement("h2");
    const mode = el("group").value;
    const label = mode === "marker" ? state || "Sem marcador" : mode === "state" ? states[state] : mode === "due" ?
      state || "Sem prazo" : state ? "Projeto " + state : "Sem projeto";
    heading.textContent = label + " · " + items.length;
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
      const changeProject = button("Editar projeto", () => edit("Projeto · até 64 caracteres",item.id,item.project || "",64,value => {
        item.project = value;
        render(item.id);
      }));
      const rename = button("Editar título", () => edit("Título · até 256 caracteres",item.id,item.title,256,value => {
        if (!value) throw Error("EMPTY");
        item.title = value;
        render(item.id);
      }));
      card.append(star,title,mode === "project" ? changeProject : project);
      const picker = document.createElement("select");
      picker.setAttribute("aria-label","Marcador " + item.id);
      picker.add(new Option("Sem marcador",""));
      for (const label of markers) picker.add(new Option(label,label));
      picker.value = item.marker || "";
      picker.onchange = () => {
        clearMarkerUndo();
        item.marker = picker.value;
        render(item.id);
        if (!document.activeElement.closest("article")) el("marker").focus();
      };
      card.append(rename,picker);
      container.append(card, dueEditor(item,status), taskPanel(item));
      if (focusId === item.id) star.focus();
    }
  }
  if (!container.childElementCount) container.textContent = "Nenhum resultado";
  return result;
}
const scheme = matchMedia("(prefers-color-scheme: dark)");
function applyTheme() {
  const mode = el("theme").value;
  document.documentElement.dataset.theme = mode === "auto" ? (scheme.matches ? "dark" : "light") : mode;
}
scheme.onchange = el("theme").onchange = applyTheme;
applyTheme();

const filters = [...viewFields,"marker"];
function property(id) {
  return el(id).type === "checkbox" ? "checked" : "value";
}
const views = new Map();
function refreshViews(name = "") {
  el("views").replaceChildren(new Option("Escolha uma visão",""),
    ...Array.from(views.keys(),key => new Option(key,key)));
  el("views").value = name;
  el("forget").disabled = !name;
  el("remember").disabled = views.size >= 10;
}
for (const id of filters) el(id).oninput = () => {
  refreshViews();
  page = 1;
  render();
};
el("remember").onclick = () => edit("Nome único · até 40 caracteres","Até 10 visões por importação","",40,name => {
  if (!name || views.has(name) || views.size >= 10) throw Error("NAME");
  const view = Object.fromEntries(filters.map(id => [id,el(id)[property(id)]]));
  view.warning = String(el("warning").valueAsNumber);
  views.set(name,validateView(view));
  refreshViews(name);
});
el("views").onchange = () => {
  const view = views.get(el("views").value);
  el("forget").disabled = !view;
  if (!view) return;
  for (const id of filters) el(id)[property(id)] = view[id] ?? "";
  page = 1;
  render();
};
el("forget").onclick = () => {
  views.delete(el("views").value);
  refreshViews();
};
el("load").onclick = async () => {
  const file = el("file").files[0];
  const profile = el("profile").value;
  const workspace = profile === "workspace-v1" || profile === "workspace-v2";
  el("load").disabled = true;
  try {
    if (!file || file.size > (workspace ? snapshotLimit : 1048576)) throw Error();
    const text = new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer());
    const data = JSON.parse(text);
    if (!workspace && data?.schema === "sei-auto.workspace.v1") throw Error("PROFILE");
    const imported = profile === "workspace-v2" ? restoreV2(data) : workspace ? restore(data) : readBoard(profile,data);
    clearUndo();
    clearMarkerUndo();
    rows = imported.rows;
    el("marker").value = "";
    el("month").replaceChildren();
    populateSources();
    el("group").value = "state";
    el("sort").value = "due";
    el("compact").checked = false;
    stars.clear();
    for (const id of imported.stars || []) stars.add(id);
    views.clear();
    if (imported.style) useStyle(imported.style);
    for (const [name,view] of imported.views || []) views.set(name,view);
    refreshViews();
    page = 1;
    el("urgency").value = "";
    el("reference").value = imported.reference;
    el("warning").value = imported.warning;
    resetIndex(imported.documents);
    el("pending").checked = false;
    el("query").value = el("marker").value = el("filter").value = "";
    el("only").checked = false;
    render();
    el("notice").textContent = rows.length + " registros importados";
  } catch {
    el("notice").textContent = "Importação recusada. Confira perfil, JSON e limite do arquivo. Quadro anterior mantido.";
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
        updateDashboard();
        if (el("pending").checked && !tasks.pending) render();
        else {
          summary.textContent = "Demandas em aberto · " + tasks.pending;
        }
      };
      label.append(check, task.title);
      const rename = button("Renomear", () => edit("Demanda · até 120 caracteres",item.id,task.title,120,value => {
        tasks.rename(task,value);
        update();
      }));
      line.append(label, rename, button("Excluir", () => {
        tasks.remove(task);
        updateDashboard();
        if (el("pending").checked && !tasks.pending) render();
        else update();
      }));
      list.append(line);
    }
  }
  panel.append(summary, list, input, button("Adicionar", () => {
    try {
      tasks.add(input.value);
      updateDashboard();
      input.value = message.value = "";
      update();
      input.focus();
    } catch { message.value = "Informe um texto. Limite de 20 demandas."; }
  }), message);
  update();
  return panel;
}

function renderTree() {
  const root = el("processTree");
  const row = rows.find(item => item.id === el("sourceRow").value);
  root.replaceChildren();
  renderPacket(row);
  if (!row) return;
  const info = document.createElement("p");
  info.textContent = [row.title,states[row.state],row.due,row.marker].filter(Boolean).join(" · ");
  root.append(info);
  const folders = new Map([["",root]]);
  let count = 0;
  for (const [name,text] of documents.search("")) {
    if (documents.owner(name) !== row.id) continue;
    count++;
    let parent = root, path = "";
    for (const part of documents.folder(name).split("/").filter(Boolean)) {
      path += "/" + part;
      if (!folders.has(path)) {
        const branch = document.createElement("details");
        branch.open = true;
        const label = document.createElement("summary");
        label.textContent = part;
        branch.append(label);
        parent.append(branch);
        folders.set(path,branch);
      }
      parent = folders.get(path);
    }
    parent.append(button(name, () => {
      el("left").value = text;
      el("diff").textContent = "";
      el("left").focus();
    }));
  }
  if (!count) root.append("Sem documentos vinculados.");
}
el("sourceRow").onchange = renderIndex;

function renderIndex() {
  renderTree();
  const index = el("index");
  index.replaceChildren();
  const select = el("folders");
  const previous = select.value;
  const paths = documents.folders();
  select.replaceChildren(new Option("Todas",""), ...paths.map(path => new Option(path,path)));
  if (paths.includes(previous)) select.value = previous;
  for (const [name,text] of documents.search(el("search").value, select.value)) {
    const line = entry();
    const title = document.createElement("span");
    title.textContent = [documents.folder(name),name].filter(Boolean).join(" / ");
    const move = button("Mover", () => edit("Mover para pasta", name + " · até 4 níveis de 40 caracteres, separados por /. Vazio para raiz.",
      documents.folder(name),120,path => {
        documents.move(name,path);
        select.value = el("path").value = "";
        renderIndex();
      }));
    function load(id) {
      el(id).value = text;
      el("diff").textContent = "";
    }
    const revise = button("Editar", () => edit("Revisar texto · até 8192 caracteres",name,text,8192,value => {
      documents.revise(name,value);
      el("message").value = "Índice atualizado. Cópias no comparador permanecem.";
      renderIndex();
    },true));
    const owner = documents.owner(name);
    if (owner) title.textContent += " · " + owner;
    const link = button(owner ? "Desvincular" : "Vincular ao registro", () => {
      documents.link(name,owner ? undefined : el("sourceRow").value);
      renderIndex();
    });
    link.disabled = !rows.length;
    line.append(title, link, move, revise, button("Original", () => load("left")),
      button("Revisão", () => load("right")), button("Remover", () => {
        documents.remove(name);
        el("message").value = "Removido do índice. Cópias no comparador permanecem.";
        renderIndex();
      }));
    index.append(line);
  }
}

function resetIndex(index = new Documents()) {
  el("libraryFile").value = el("libraryStatus").value = "";
  el("pattern").value = el("pattern").defaultValue;
  el("patternStatus").value = "";
  documents = index;
  el("folders").value = "";
  for (const id of ["path","name","text","search","left","right","message"]) el(id).value = "";
  el("diff").textContent = "";
  renderIndex();
}

el("folders").onchange = () => {
  el("path").value = el("folders").value;
  renderIndex();
};
el("save").onclick = () => {
  try {
    documents.add(el("name").value, el("text").value, el("path").value);
    el("folders").value = "";
    el("name").value = el("text").value = el("search").value = "";
    el("message").value = "Documento indexado.";
    renderIndex();
  } catch { el("message").value = "Confira nome único, conteúdo e pasta (4 níveis de 40 caracteres). Até 40 documentos."; }
};
el("left").oninput = el("right").oninput = () => { el("diff").textContent = ""; };
el("search").oninput = renderIndex;
render();

el("backup").onclick = () => saveWorkspace(false);
el("backupFull").onclick = () => saveWorkspace(true);
function saveWorkspace(full) {
  try {
    if (!el("reference").validity.valid) throw Error("DATE");
    const data = snapshot(rows,stars,documents,el("reference").value,el("warning").valueAsNumber);
    if (full) downloadJSON(sessionV2(data,styleSnapshot(),views),"sei-auto-workspace-v2.json");
    else downloadJSON(data,"sei-auto-workspace.json");
  } catch {
    el("notice").textContent = "Cópia indisponível. Confira referência, alerta e limite de 24 MiB.";
  }
};

// Only accept drags originating from a card in this render.
function kanban(container, buckets) {
  let dragged;
  const tip = document.createElement("p");
  tip.textContent = "Arraste ou escolha um estado. As colunas mostram a página atual. Filtros continuam ativos.";
  container.append(tip);
  const grid = document.createElement("div");
  grid.className = "lanes";
  container.append(grid);
  function move(item,state) {
    if (!item || item.state === state) return;
    clearUndo();
    item.state = state;
    render();
    el("notice").textContent = "Estado local alterado para " + states[state] + ".";
    const next = Array.from(container.querySelectorAll("select"))
      .find(node => node.dataset.id === item.id);
    (next || el("group")).focus();
  }
  for (const [state,list] of buckets) {
    const lane = document.createElement("div");
    const heading = document.createElement("h2");
    heading.textContent = states[state] + " · " + list.length;
    lane.append(heading);
    lane.dataset.state = state;
    lane.ondragover = event => { if (dragged) event.preventDefault(); };
    lane.ondrop = event => {
      event.preventDefault();
      move(dragged,state);
      dragged = null;
    };
    for (const {item,status} of list) {
      const card = document.createElement("article");
      card.draggable = true;
      card.ondragstart = event => {
        dragged = item;
        event.dataTransfer.setData("text/plain","SEI-AUTO");
      };
      card.ondragend = () => { dragged = null; };
      const select = document.createElement("select");
      select.dataset.id = item.id;
      select.setAttribute("aria-label","Estado local " + item.id);
      for (const [key,label] of Object.entries(states)) select.add(new Option(label,key));
      select.value = state;
      select.onchange = () => move(item,select.value);
      const title = document.createElement("span");
      title.textContent = item.id + " · " + item.title + "\n" + dueLabels[status];
      card.append(title,select);
      lane.append(card);
    }
    grid.append(lane);
  }
}

function populateSources() {
  el("recordRef").value = el("refStatus").value = "";
  el("makeRef").disabled = !rows.length;
  el("sourceRow").replaceChildren(...rows.map(row => new Option(row.id,row.id)));
  el("insert").disabled = !rows.length;
}
populateSources();
renderTree();
el("insert").onclick = () => {
  const field = el("text");
  const row = rows.find(item => item.id === el("sourceRow").value);
  const fragment = compose(el("model").value,row);
  if (field.value.length + fragment.length - (field.selectionEnd-field.selectionStart) > field.maxLength) {
    el("message").value = "Sem espaço para o modelo. Limite de 8192 caracteres.";
    return;
  }
  field.setRangeText(fragment,field.selectionStart,field.selectionEnd,"end");
  field.focus();
  el("message").value = "Modelo inserido. Revise antes de indexar.";
};
el("print").onclick = () => {
  if (!el("text").value.trim()) {
    el("message").value = "Escreva um rascunho antes de imprimir.";
    return;
  }
  el("paper").textContent = el("text").value;
  window.print();
};
window.addEventListener("afterprint", () => { el("paper").textContent = ""; });
function downloadJSON(data,filename) {
    const file = new Blob([JSON.stringify(data)],{type:"application/json"});
    if (file.size > snapshotLimit) throw Error("LIMIT");
    const link = document.createElement("a");
    link.download = filename;
    link.href = URL.createObjectURL(file);
    try { link.click(); }
    finally { setTimeout(() => URL.revokeObjectURL(link.href),30000); }
    el("notice").textContent = "Download solicitado. Confira o arquivo antes de fechar.";
}

let lastStates = [];
function clearUndo() {
  lastStates = [];
  el("undoStates").disabled = true;
}
for (const [key,label] of Object.entries(states)) el("targetState").add(new Option(label,key));
el("moveMany").onclick = () => {
  if (el("load").disabled) return;
  const {matches} = render();
  if (!matches.length) return;
  const dialog = el("bulkDialog");
  el("affected").textContent = matches.length + " registros\n" +
    matches.map(item => JSON.stringify(item.id) + " · " + states[item.state]).join("\n");
  el("targetState").selectedIndex = -1;
  el("commitStates").disabled = true;
  el("targetState").onchange = () => {
    el("commitStates").disabled = matches.every(item => item.state === el("targetState").value);
  };
  el("commitStates").onclick = () => {
    const next = el("targetState").value;
    if (!Object.hasOwn(states,next)) return;
    lastStates = matches.filter(item => item.state !== next).map(item => [item,item.state]);
    for (const [item] of lastStates) item.state = next;
    el("undoStates").disabled = false;
    el("notice").textContent = lastStates.length + " estados alterados localmente.";
    dialog.close();
    render();
  };
  dialog.onclose = () => {
    el("affected").textContent = "";
    el("commitStates").onclick = el("targetState").onchange = null;
  };
  dialog.showModal();
};
el("cancelStates").onclick = () => el("bulkDialog").close();
el("undoStates").onclick = () => {
  for (const [item,state] of lastStates) item.state = state;
  el("notice").textContent = lastStates.length + " estados restaurados.";
  clearUndo();
  render();
};

function styleSnapshot() {
  return preferences({schema:"sei-auto.preferences.v1",theme:el("theme").value,
    compact:el("compact").checked,sort:el("sort").value,group:el("group").value});
}
function useStyle(data) {
  el("theme").value = data.theme;
  el("compact").checked = data.compact;
  el("sort").value = data.sort;
  el("group").value = data.group;
  applyTheme();
}
el("saveStyle").onclick = () => downloadJSON(styleSnapshot(),"sei-auto-preferences.json");
el("loadStyle").onclick = async () => {
  const file = el("styleFile").files[0];
  el("loadStyle").disabled = true;
  try {
    if (!file || file.size > 4096) throw Error("FILE");
    const value = new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer());
    useStyle(preferences(JSON.parse(value)));
    refreshViews();
    page = 1;
    render();
    el("styleNote").value = "Preferências aplicadas.";
  } catch {
    el("styleNote").value = "Preferências inválidas. Limite de 4 KiB.";
  } finally { el("loadStyle").disabled = false; }
};
function applyQuery(query) {
  el("query").value = query;
  el("marker").value = el("filter").value = el("urgency").value = "";
  el("pending").checked = el("only").checked = false;
  refreshViews();
  page = 1;
  render();
  el("query").focus();
}
el("week").onclick = () => applyQuery(referenceWeek(el("reference").value));

function renderAgenda() {
  if (!el("agenda").open) return;
  const months = calendar(rows);
  el("exportSchedule").disabled = !months.size;
  el("exportSchedule").onclick = () => downloadJSON(schedule(months),"sei-auto-agenda.json");
  const select = el("month");
  const chosen = select.value;
  const refField = el("reference");
  const next = refField.value && refField.validity.valid ? nextDue(rows,refField.value) : null;
  const shortcut = el("nextDue");
  shortcut.disabled = !next;
  shortcut.textContent = next ? "Primeiro prazo desde a referência · " + next : "Sem próximo prazo ou referência";
  shortcut.onclick = () => { select.value = next.slice(0,7); applyQuery("data:" + next); };
  const ref = el("reference").value.slice(0,7);
  const options = Array.from(months.keys(), key => new Option(key.slice(5) + "/" + key.slice(0,4),key));
  select.replaceChildren(...options);
  if (months.has(chosen)) select.value = chosen;
  else if (months.has(ref)) select.value = ref;
  el("earlier").disabled = select.selectedIndex <= 0;
  el("later").disabled = select.selectedIndex >= months.size - 1;
  select.disabled = months.size === 0;
  const grid = el("days");
  grid.replaceChildren();
  const dates = months.get(select.value);
  if (!dates) {
    el("calendarInfo").value = "Nenhum prazo salvo. Informe um vencimento no quadro.";
    return;
  }
  const total = [...dates.values()].reduce((a,b) => a+b,0);
  el("calendarInfo").value = total + (total === 1 ? " vencimento" : " vencimentos") + " · " + dates.size + (dates.size === 1 ? " dia com prazo" : " dias com prazo");
  for (const label of ["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"]) {
    const title = document.createElement("span");
    title.textContent = label;
    grid.append(title);
  }
  const first = Date.parse(select.value + "-01");
  const offset = new Date(first).getUTCDay();
  for (let i=0;i<31;i++) {
    const date = new Date(first+i*86400000).toISOString();
    if (!date.startsWith(select.value + "-")) break;
    const iso = date.slice(0,10);
    const count = dates.get(iso);
    const cell = button(String(i+1) + (count ? "\n" + count : ""),() => applyQuery("data:" + iso));
    cell.disabled = !count;
    cell.setAttribute("aria-label",iso + " · " + (count || 0) + " vencimentos");
    cell.setAttribute("aria-pressed",String(el("query").value === "data:" + iso));
    if (!i) cell.style.gridColumnStart = String(offset+1);
    grid.append(cell);
  }
}
el("agenda").ontoggle = renderAgenda;
el("month").onchange = renderAgenda;
el("earlier").onclick = () => { el("month").selectedIndex--; renderAgenda(); };
el("later").onclick = () => { el("month").selectedIndex++; renderAgenda(); };
el("showAll").onclick = () => applyQuery("");

el("days").onkeydown = event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const cells = [...el("days").querySelectorAll("button:enabled")];
  const index = cells.indexOf(event.target);
  if (index < 0) return;
  const moves = {ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:cells.length-1};
  if (!Object.hasOwn(moves,event.key)) return;
  event.preventDefault();
  cells[moves[event.key]]?.focus();
};
el("desktop").onclick = () => window.open("popup.html#workspace","_blank","noopener,noreferrer");
if (location.hash === "#workspace") {
  document.body.classList.add("workspace");
  el("launch").hidden = true;
  if (el("ro-check")) el("ro-check").hidden = true;
  if (el("ro-count")) el("ro-count").hidden = true;
  el("overview").open = el("agenda").open = true;
  document.title = "SEI-AUTO · Área de trabalho";
  el("notice").textContent = "Sessão independente. Importe a cópia v2 em Arquivos JSON locais.";
  renderAgenda();
}

let assignmentReference = null;
const assignmentFile = el("assignmentFile");
const assignmentStatus = el("assignmentStatus");
el("clearAssignments").onclick = () => {
  assignmentReference = null;
  assignmentFile.value = "";
  assignmentStatus.value = "Referência descartada.";
};
el("compareAssignments").onclick = async () => {
  const controls = [assignmentFile, el("compareAssignments"), el("clearAssignments")];
  controls.forEach(control => control.disabled = true);
  try {
    const file = assignmentFile.files[0];
    if (!file || file.size > 131072) throw Error();
    const text = new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer());
    const {current, added} = compareAssignments(assignmentReference, JSON.parse(text));
    const message = assignmentReference ? "Novas atribuições · " + added : "Referência criada";
    assignmentReference = current;
    assignmentStatus.value = message + " · Total atual · " + current.size;
  } catch {
    assignmentStatus.value = "Lista inválida ou acima de 128 KiB. Referência preservada.";
  } finally {
    assignmentFile.value = "";
    controls.forEach(control => control.disabled = false);
  }
};

el("makeRef").onclick = () => {
  const id = el("sourceRow").value;
  if (!id) return;
  el("recordRef").value = "local:" + JSON.stringify(id);
  el("recordRef").select();
  el("refStatus").value = "Copie a referência para usar nesta mesma base.";
};
el("goRef").onclick = () => {
  const ref = el("recordRef").value;
  const row = rows.find(item => "local:" + JSON.stringify(item.id) === ref);
  if (!row) {
    el("refStatus").value = "Referência não encontrada nesta base.";
    return;
  }
  el("sourceRow").value = row.id;
  renderIndex();
  el("refStatus").value = "Registro localizado.";
  el("sourceRow").focus();
};

function applyPattern(preview) {
  const status = el("patternStatus");
  try {
    const row = rows.find(item => item.id === el("sourceRow").value);
    const fragment = expandDraft(el("pattern").value,row);
    if (preview) {
      el("right").value = fragment;
      el("diff").textContent = "";
      status.value = "Prévia enviada ao campo Revisão.";
      el("right").focus();
      return;
    }
    const field = el("text");
    if (field.value.length + fragment.length - (field.selectionEnd - field.selectionStart) > 8192)
      throw Error("LIMIT");
    field.setRangeText(fragment,field.selectionStart,field.selectionEnd,"end");
    field.focus();
    status.value = "Modelo inserido. Confira o rascunho.";
  } catch {
    status.value = "Confira o registro, os campos e o limite de 8192 caracteres.";
  }
}
el("previewPattern").onclick = () => applyPattern(true);
el("insertPattern").onclick = () => applyPattern(false);

function renderPacket(row) {
  const entries = row ? documents.search("").filter(([name]) => documents.owner(name) === row.id) : [];
  el("printPacket").disabled = !entries.length;
  el("packetStatus").value = "";
  el("packetList").textContent = entries.length ?
    entries.map(([name],i) => (i+1) + ". " + name).join("\n") : "Sem documentos vinculados.";
  return entries;
}
el("printPacket").onclick = () => {
  const row = rows.find(item => item.id === el("sourceRow").value);
  const entries = renderPacket(row);
  if (!entries.length) return;
  const paper = el("paper");
  paper.replaceChildren(...entries.map(([name,text],i) => {
    const sheet = document.createElement("span");
    sheet.textContent = row.id + " · " + (i+1) + "/" + entries.length + " · " + name + "\n\n" + text;
    return sheet;
  }));
  try {
    window.print();
  } catch {
    el("packetStatus").value = "Impressão indisponível.";
  } finally {
    paper.replaceChildren();
  }
};

let lastMarkers = [];
function clearMarkerUndo() {
  lastMarkers = [];
  el("undoMarkers").disabled = true;
}
const targetMarker = el("targetMarker");
for (const marker of markers) targetMarker.add(new Option(marker,marker));
el("markMany").onclick = () => {
  if (el("load").disabled) return;
  const {matches} = render();
  if (!matches.length) return;
  const dialog = el("markDialog");
  const confirm = el("confirmMarks");
  targetMarker.selectedIndex = -1;
  confirm.disabled = true;
  el("markPreview").textContent = matches.length + " registros\n" +
    matches.map(item => JSON.stringify(item.id) + " · " + (item.marker || "Sem marcador")).join("\n");
  targetMarker.onchange = () => {
    confirm.disabled = matches.every(item => (item.marker || "") === targetMarker.value);
  };
  confirm.onclick = () => {
    const next = targetMarker.value;
    if (targetMarker.selectedIndex < 0 || (next && !markers.includes(next))) return;
    lastMarkers = matches.filter(item => (item.marker || "") !== next).map(item => [item,item.marker]);
    for (const [item] of lastMarkers) item.marker = next;
    el("undoMarkers").disabled = false;
    el("notice").textContent = lastMarkers.length + " marcadores alterados.";
    dialog.close();
    render();
  };
  dialog.onclose = () => {
    el("markPreview").textContent = "";
    confirm.onclick = targetMarker.onchange = null;
  };
  dialog.showModal();
};
el("cancelMarks").onclick = () => el("markDialog").close();
el("undoMarkers").onclick = () => {
  for (const [item,marker] of lastMarkers) item.marker = marker;
  el("notice").textContent = lastMarkers.length + " marcadores restaurados.";
  clearMarkerUndo();
  render();
};

el("exportLibrary").onclick = () => downloadJSON(libraryData(documents),"biblioteca.json");
el("mergeLibrary").onclick = async () => {
  const field = el("libraryFile");
  const status = el("libraryStatus");
  const original = documents;
  field.disabled = el("mergeLibrary").disabled = true;
  try {
    const file = field.files[0];
    if (!file || file.size > 2 * 1024 * 1024) throw Error("LIMIT");
    const text = new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer());
    if (original !== documents) return;
    const before = documents.search("").length;
    documents = combineLibrary(documents,JSON.parse(text));
    renderIndex();
    status.value = "Novos documentos · " + (documents.search("").length - before);
  } catch (error) {
    status.value = error.message === "CONFLICT" ? "Conflito de nome. Biblioteca preservada." :
      "Confira o arquivo, o limite de 2 MiB e o máximo de 40 documentos.";
  } finally {
    field.value = "";
    field.disabled = el("mergeLibrary").disabled = false;
  }
};
