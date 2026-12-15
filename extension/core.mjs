export const states = {pending:"Pendente", active:"Em curso", closed:"Concluído", unknown:"Sem estado"};

export function normalize(profile, data) {
  const legacy = profile === "fixture-v4";
  if (!legacy && profile !== "fixture-v5") throw Error("PROFILE");
  const rows = legacy ? data?.items : data?.rows;
  if (!Array.isArray(rows) || rows.length > 1000) throw Error("LAYOUT");
  const seen = new Set();
  return Array.from(rows, row => {
    const id = legacy ? row?.key : row?.id;
    const title = legacy ? row?.label : row?.title;
    const state = legacy ? row?.status : row?.state;
    if (typeof id !== "string" || !id.trim() || id.length > 64 ||
        typeof title !== "string" || !title.trim() || title.length > 256 ||
        typeof state !== "string" || seen.has(id)) throw Error("RECORD");
    seen.add(id);
    return {id, title, state: Object.hasOwn(states, state) ? state : "unknown"};
  });
}

export function board(rows, query, filter, favorites, only) {
  const groups = Object.fromEntries(Object.keys(states).map(key => [key, []]));
  for (const item of rows) {
    if (filter && item.state !== filter || only && !favorites.has(item.id)) continue;
    if ([item.title, item.id, item.project || ""].some(s => s.toLowerCase().includes(query.toLowerCase())))
      groups[item.state].push(item);
  }
  return groups;
}

function day(s) {
  if (typeof s !== "string" || !/^\d{4}-\d\d-\d\d$/.test(s) || s.startsWith("0000")) throw Error("DATE");
  const ms = Date.parse(s);
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0,10) !== s) throw Error("DATE");
  return ms / 86400000;
}

export function deadline(due, reference) {
  const n = day(due) - day(reference);
  return n < 0 ? "atrasado" : n === 0 ? "vence_hoje" : n <= 7 ? "proximo" : "em_dia";
}

export function differences(a,b) {
  const left = a.split("\n"), right = b.split("\n");
  const changes = [];
  for (let i=0; i<Math.max(left.length,right.length); i++)
    if (left[i] !== right[i]) changes.push((i+1) + "  − " + (left[i] ?? "∅") + "  + " + (right[i] ?? "∅"));
  return changes;
}
