import {searchPredicate,deadline} from "./core.mjs";
// Independent session-only collections. MIT, AI-assisted.
function bounded(value, limit) {
  if (typeof value !== "string" || value.length > limit || !value.trim()) throw Error("INVALID");
  return value.trim();
}

export class Documents {
  #texts = new Map();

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

  remove(name) { this.#texts.delete(name); this.#paths.delete(name); }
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
export const snapshotLimit = 24 * 1024 * 1024;
export function snapshot(rows,stars,documents,reference,warning) {
  deadline(reference || "2000-01-01",reference || "2000-01-01",warning);
  return {
    schema:"sei-auto.workspace.v1",reference,warning,
    rows:rows.map(({id,title,state,project,due,tasks}) => ({
      id,title,state,project:project || "",due:due || "",favorite:stars.has(id),
      tasks:(tasks?.items || []).map(({title,done}) => ({title,done}))
    })),
    documents:documents.search("").map(([name,text]) => ({name,text,path:documents.folder(name)}))
  };
}
