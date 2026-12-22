import {searchPredicate,deadline,exactFields,normalize,states,dueLabels} from "./core.mjs";
// Independent session-only collections. MIT, AI-assisted.
function bounded(value, limit) {
  if (typeof value !== "string" || value.length > limit || !value.trim()) throw Error("INVALID");
  return value.trim();
}

export class Documents {
  #texts = new Map();

  #owners = new Map();
  owner(name) { return this.#owners.get(name); }
  link(name,id) {
    if (!this.#texts.has(name)) throw Error("MISSING");
    if (id === undefined) this.#owners.delete(name);
    else this.#owners.set(name,id);
  }

  #paths = new Map();

  static path(value) {
    if (value === "") return "";
    const parts = bounded(value, 120).split("/").map(part => bounded(part, 40));
    if (parts.length > 4 || parts.some(part => part === "." || part === "..")) throw Error("PATH");
    return parts.join("/");
  }

  folder(name) { return this.#paths.get(name); }

  revise(name,text) {
    if (!this.#texts.has(name)) throw Error("MISSING");
    bounded(text,8192);
    this.#texts.set(name,text);
  }

  move(name, path) {
    if (!this.#texts.has(name)) throw Error("MISSING");
    this.#paths.set(name, Documents.path(path));
  }

  folders() {
    const paths = new Set();
    for (const path of this.#paths.values()) {
      const parts = path.split("/");
      while (parts.length && path) {
        paths.add(parts.join("/"));
        parts.pop();
      }
    }
    return [...paths].sort();
  }

  add(name, text, path = "") {
    const key = bounded(name, 80);
    bounded(text, 8192);
    if (this.#texts.size >= 40 || this.#texts.has(key)) throw Error("LIMIT");
    this.#paths.set(key, Documents.path(path));
    this.#texts.set(key, text);
  }

  search(query, folder = "") {
    const matches = searchPredicate(query);
    return Array.from(this.#texts).filter(([name,text]) => {
      const path = this.folder(name);
      return (!folder || path === folder || path.startsWith(folder + "/")) && matches([name,text,path]);
    });
  }

  remove(name) { this.#owners.delete(name); this.#texts.delete(name); this.#paths.delete(name); }
}

export class Tasks {
  #items = [];

  add(value) {
    const title = bounded(value, 120);
    if (this.#items.length >= 20) throw Error("LIMIT");
    this.#items.push({title, done:false});
  }

  rename(task, value) {
    if (!this.#items.includes(task)) throw Error("MISSING");
    task.title = bounded(value,120);
  }

  get pending() { return this.#items.filter(item => !item.done).length; }
  get items() { return this.#items.slice(); }
  remove(task) { this.#items = this.#items.filter(item => item !== task); }
}

// Explicit, synthetic-only export. Never serialize the DOM or browser metadata.
export const markers = Object.freeze(["Urgente","Revisar","Aguardar retorno"]);
export const snapshotLimit = 24 * 1024 * 1024;
export function snapshot(rows,stars,documents,reference,warning) {
  deadline(reference || "2000-01-01",reference || "2000-01-01",warning);
  return {
    schema:"sei-auto.workspace.v1",reference,warning,
    rows:rows.map(({id,title,state,project,due,tasks,marker}) => ({
      ...(marker ? {marker} : {}),
      id,title,state,project:project || "",due:due || "",favorite:stars.has(id),
      tasks:(tasks?.items || []).map(({title,done}) => ({title,done}))
    })),
    documents:documents.search("").map(([name,text]) => ({name,text,path:documents.folder(name),
      ...(documents.owner(name) ? {owner:documents.owner(name)} : {})}))
  };
}

// Build a detached candidate. Nothing in the active workspace is mutated.
export function restore(data) {
  if (!exactFields(data,["schema","reference","warning","rows","documents"]) ||
      data.schema !== "sei-auto.workspace.v1" || typeof data.reference !== "string" ||
      !Array.isArray(data.documents) || data.documents.length > 40) throw Error("WORKSPACE");
  const {reference,warning} = data;
  deadline(reference || "2000-01-01",reference || "2000-01-01",warning);
  const rows = normalize("fixture-v5",data);
  const stars = new Set();
  rows.forEach((row,i) => {
    const source = data.rows[i];
    const optional = Object.hasOwn(source,"marker") ? ["marker"] : [];
    if (optional.length) {
      if (!markers.includes(source.marker)) throw Error("ROW");
      row.marker = source.marker;
    }
    if (!exactFields(source,[...optional,"id","title","state","project","due","favorite","tasks"]) ||
        !Object.hasOwn(states,source.state) || typeof source.favorite !== "boolean" ||
        typeof source.project !== "string" || source.project.length > 64 ||
        !Array.isArray(source.tasks) || source.tasks.length > 20) throw Error("ROW");
    row.project = source.project;
    if (source.due !== "") {
      deadline(source.due,source.due);
      row.due = source.due;
    }
    if (source.favorite) stars.add(row.id);
    row.tasks = new Tasks();
    for (const task of source.tasks) {
      if (!exactFields(task,["title","done"]) || typeof task.done !== "boolean") throw Error("TASK");
      row.tasks.add(task.title);
      row.tasks.items.at(-1).done = task.done;
    }
  });
  const documents = new Documents();
  for (const doc of data.documents) {
    const linked = Object.hasOwn(doc ?? {},"owner");
    if (linked && !rows.some(row => row.id === doc.owner)) throw Error("OWNER");
    if (!exactFields(doc,linked ? ["name","text","path","owner"] : ["name","text","path"])) throw Error("DOCUMENT");
    documents.add(doc.name,doc.text,doc.path);
    if (linked) documents.link(doc.name.trim(),doc.owner);
  }
  return {rows,stars,documents,reference,warning};
}

export function preferences(data) {
  if (!exactFields(data,["schema","theme","compact","sort","group"]) ||
      data.schema !== "sei-auto.preferences.v1" || typeof data.compact !== "boolean" ||
      !["auto","light","dark"].includes(data.theme) ||
      !["state","kanban","project","due","marker"].includes(data.group) ||
      !["due","-due","id","-id","title","-title"].includes(data.sort)) throw Error("PREFERENCES");
  return {...data};
}

export const viewFields = ["sort","compact","group","query","filter","only","pending","urgency","reference","warning"];

export function validateView(view) {
  const fields = Object.hasOwn(view ?? {},"marker") ? [...viewFields,"marker"] : viewFields;
  if ((fields !== viewFields && !["","none",...markers].includes(view.marker)) ||
      !exactFields(view,fields) || typeof view.query !== "string" || view.query.length > 128 ||
      /[\r\n]/u.test(view.query) || typeof view.only !== "boolean" || typeof view.pending !== "boolean" ||
      typeof view.filter !== "string" || (view.filter && !Object.hasOwn(states,view.filter)) ||
      typeof view.urgency !== "string" || (view.urgency && !Object.hasOwn(dueLabels,view.urgency)) ||
      typeof view.warning !== "string" || !/^\d{1,3}$/u.test(view.warning) ||
      typeof view.reference !== "string") throw Error("VIEW");
  preferences({schema:"sei-auto.preferences.v1",theme:"auto",compact:view.compact,group:view.group,sort:view.sort});
  deadline(view.reference || "2000-01-01",view.reference || "2000-01-01",Number(view.warning));
  return {...view};
}

export function sessionV2(workspace,style,views) {
  const data = {schema:"sei-auto.workspace.v2",workspace,style,views:Array.from(views,([name,view]) => ({name,view}))};
  restoreV2(data);
  return data;
}

export function restoreV2(data) {
  if (!exactFields(data,["schema","workspace","style","views"]) || data.schema !== "sei-auto.workspace.v2" ||
      !Array.isArray(data.views) || data.views.length > 10) throw Error("SESSION");
  const views = new Map();
  for (const entry of data.views) {
    if (!exactFields(entry,["name","view"])) throw Error("VIEW");
    const name = bounded(entry.name,40);
    if (name !== entry.name || /[\r\n]/u.test(name) || views.has(name)) throw Error("NAME");
    views.set(name,validateView(entry.view));
  }
  return {...restore(data.workspace),style:preferences(data.style),views};
}

export function libraryData(index) {
  return {schema:"sei-auto.library.v1",documents:index.search("").map(([name,text]) =>
    ({name,text,path:index.folder(name)}))};
}

export function combineLibrary(index,data) {
  if (!exactFields(data,["schema","documents"]) || data.schema !== "sei-auto.library.v1" ||
      !Array.isArray(data.documents) || data.documents.length > 40) throw Error("LIBRARY");
  const candidate = new Documents();
  const existing = new Map(index.search(""));
  for (const [name,text] of existing) {
    candidate.add(name,text,index.folder(name));
    candidate.link(name,index.owner(name));
  }
  const seen = new Set();
  for (const doc of data.documents) {
    if (!exactFields(doc,["name","text","path"]) || typeof doc.name !== "string" ||
        doc.name !== doc.name.trim() || seen.has(doc.name) || typeof doc.path !== "string")
      throw Error("DOCUMENT");
    seen.add(doc.name);
    if (!existing.has(doc.name)) candidate.add(doc.name,doc.text,doc.path);
    else if (existing.get(doc.name) !== doc.text || index.folder(doc.name) !== doc.path)
      throw Error("CONFLICT");
  }
  return candidate;
}
