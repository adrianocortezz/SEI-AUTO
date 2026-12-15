// Independent session-only collections. MIT, AI-assisted.
function bounded(value, limit) {
  if (typeof value !== "string" || value.length > limit || !value.trim()) throw Error("INVALID");
  return value.trim();
}

export class Documents {
  #texts = new Map();

  add(name, text) {
    const key = bounded(name, 80);
    bounded(text, 8192);
    if (this.#texts.size >= 40 || this.#texts.has(key)) throw Error("LIMIT");
    this.#texts.set(key, text);
  }

  search(query) {
    const term = query.toLowerCase();
    return Array.from(this.#texts).filter(([name, text]) =>
      name.toLowerCase().includes(term) || text.toLowerCase().includes(term));
  }

  remove(name) { this.#texts.delete(name); }
}

export class Tasks {
  #items = [];

  add(value) {
    const title = bounded(value, 120);
    if (this.#items.length >= 20) throw Error("LIMIT");
    this.#items.push({title, done:false});
  }

  get pending() { return this.#items.filter(item => !item.done).length; }
  get items() { return this.#items.slice(); }
  remove(task) { this.#items = this.#items.filter(item => item !== task); }
}
