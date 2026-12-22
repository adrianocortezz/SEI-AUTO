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

function fold(text) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/gu, "").toLowerCase();
}

export function searchPredicate(query) {
  const terms = [...new Set(fold(query).split(/\s+/u).filter(Boolean))];
  return fields => {
    if (!terms.length) return true;
    const values = fields.map(fold);
    return terms.every(term => values.some(value => value.includes(term)));
  };
}

export function board(rows, query, filter, favorites, only, reference = "") {
  const terms = fold(query).split(/\s+/u).filter(Boolean).map(token => {
    const exclude = token.startsWith("-") && token.length > 1;
    const word = exclude ? token.slice(1) : token;
    if (word.startsWith("periodo:")) {
      const parts = word.slice(8).split("..");
      if (parts.length !== 2 || parts[0] > parts[1]) return {invalid:true};
      try { parts.forEach(day); } catch { return {invalid:true}; }
      return {range:parts,exclude};
    }
    if (word.startsWith("data:")) {
      const date = word.slice(5);
      try { day(date); } catch { return {invalid:true}; }
      return {date,exclude};
    }
    if (word.startsWith("prazo:")) {
      const days = /^prazo:<(\d{1,3})d$/u.exec(word)?.[1];
      if (!reference || !days || Number(days) > 365 || !Number(days)) return {invalid:true};
      return {exclude, days:Number(days), start:day(reference)};
    }
    const parts = /^(id|titulo|projeto|estado|marcador):(.+)$/u.exec(word);
    return {exclude, field:parts?.[1], value:parts?.[2] ?? word};
  });
  const groups = Object.fromEntries(Object.keys(states).map(key => [key, []]));
  for (const item of rows) {
    if (filter && item.state !== filter || only && !favorites.has(item.id)) continue;
    const fields = {titulo:fold(item.title), id:fold(item.id), projeto:fold(item.project || ""),
       marcador:fold(item.marker || ""), estado:fold(states[item.state] || "")};
    if (terms.every(({exclude,field,value,days,start,invalid,date,range}) => {
      if (invalid) return false;
      if (range) return Boolean(item.due && item.due >= range[0] && item.due <= range[1]) !== exclude;
      if (date) return (item.due === date) !== exclude;
      if (days) {
        const distance = item.due ? day(item.due) - start : Infinity;
        return (distance >= 0 && distance < days) !== exclude;
      }
      const hit = field ? fields[field].includes(value) :
        [fields.titulo,fields.id,fields.projeto].some(text => text.includes(value));
      return hit !== exclude;
    }))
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

export function deadline(due, reference, warning = 7) {
  if (!Number.isInteger(warning) || warning < 0 || warning > 365) throw Error("WINDOW");
  const n = day(due) - day(reference);
  return n < 0 ? "atrasado" : n === 0 ? "vence_hoje" : n <= warning ? "proximo" : "em_dia";
}

export function differences(a,b) {
  const left = a.split("\n"), right = b.split("\n");
  if (a === b) return [];
  const changes = [];
  // Bound alignment memory. Large inputs use the positional comparison.
  const width = right.length+1;
  const size = (left.length+1)*width;
  const scores = size <= 500000 ? new Uint16Array(size) : null;
  if (scores) {
    for (let i=left.length-1;i>=0;i--) {
      for (let j=right.length-1;j>=0;j--) {
        const k = i*width+j;
        scores[k] = left[i] === right[j] ? scores[k+width+1]+1 :
          Math.max(scores[k+width],scores[k+1]);
      }
    }
  } else changes.push("Comparação por posição · textos extensos");
  let i = 0, j = 0;
  while (i < left.length || j < right.length) {
    if (left[i] === right[j]) { i++; j++; continue; }
    const k = i*width+j;
    const remove = i < left.length && j < right.length && scores && scores[k+width] > scores[k+1];
    const insert = i < left.length && j < right.length && scores && scores[k+1] > scores[k+width];
    const before = insert ? undefined : left[i];
    const after = remove ? undefined : right[j];
    changes.push((i+1) + "  − " + (before ?? "∅") + "  + " + (after ?? "∅"));
    if (!insert) i++;
    if (!remove) j++;
  }
  return changes;
}

export const dueLabels = {
  atrasado: "Atrasado", vence_hoje: "Vence hoje", proximo: "Próximo",
  em_dia: "Em dia", sem_data: "Sem vencimento", indefinido: "Sem classificação"
};

export function pageOf(groups, reference, warning, filter, requested, mode = "state", order = "due") {
  const counts = Object.fromEntries(Object.keys(dueLabels).map(k => [k, 0]));
  const selected = [];
  for (const items of Object.values(groups)) {
    for (const item of items) {
      const status = !item.due ? "sem_data" :
        reference ? deadline(item.due, reference, warning) : "indefinido";
      counts[status]++;
      if (!filter || status === filter) selected.push({item,status});
    }
  }
  const pages = Math.max(1, Math.ceil(selected.length / 50));
  const page = Math.min(Math.max(1,requested),pages);
  const byState = mode === "state" || mode === "kanban";
  const key = ({item}) => byState ? item.state : mode === "marker" ? item.marker || "" : mode === "due" ? item.due || "" : item.project || "";
  const compare = new Intl.Collator("pt-BR",{numeric:true}).compare;
  const field = order.replace(/^-/, "");
  const direction = order.startsWith("-") ? -1 : 1;
  const rank = Object.keys(states);
  selected.sort((a,b) => {
    const x = key(a), y = key(b);
    if (x !== y) {
      if (byState) return rank.indexOf(x) - rank.indexOf(y);
      if (!x || !y) return x ? -1 : 1;
      return compare(x,y) || (x < y ? -1 : 1);
    }
    const left = a.item[field], right = b.item[field];
    if (!left || !right) return Number(Boolean(right)) - Number(Boolean(left));
    return direction * compare(left,right);
  });
  const buckets = new Map(byState ? Object.keys(states).map(k => [k,[]]) : []);
  for (const row of selected.slice((page-1)*50,page*50)) {
    const group = key(row);
    if (!buckets.has(group)) buckets.set(group,[]);
    buckets.get(group).push(row);
  }
  return {visible:Object.fromEntries(buckets), buckets, counts, page, pages, total:selected.length,
    matches:selected.map(row => row.item)};
}

export function exactFields(value, keys) {
  return value !== null && typeof value === "object" && !Array.isArray(value) &&
    Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value,key));
}

export function readBoard(profile, data) {
  if (profile !== "prazos-v1") {
    if (data?.schema !== undefined) throw Error("PROFILE");
    const rows = normalize(profile,data);
    const legacy = profile === "fixture-v4";
    const source = legacy ? data.items : data.rows;
    rows.forEach((row,index) => {
      const raw = source[index];
      const project = legacy ? raw.projeto : raw.project;
      const due = legacy ? raw.vencimento : raw.due;
      if (project !== undefined) {
        if (typeof project !== "string" || project.length > 64 || /[\r\n]/u.test(project)) throw Error("PROJECT");
        row.project = project.trim();
      }
      if (due !== undefined) {
        if (typeof due !== "string") throw Error("DATE");
        const iso = legacy ? /^(\d{2})\/(\d{2})\/(\d{4})$/u.exec(due) : null;
        if (legacy && !iso) throw Error("DATE");
        row.due = legacy ? [iso[3],iso[2],iso[1]].join("-") : due;
        day(row.due);
      }
    });
    return {rows,reference:"",warning:7};
  }
  if (!exactFields(data, ["schema","reference","warning","rows"]) ||
      data.schema !== "sei-auto.deadlines.v1" || !Array.isArray(data.rows) ||
      !data.rows.length || data.rows.length > 1000) throw Error("LAYOUT");
  const {reference,warning} = data;
  deadline(reference,reference,warning);
  const seen = new Set();
  const rows = Array.from(data.rows, entry => {
    if (!exactFields(entry, ["id","due"])) throw Error("RECORD");
    const {id,due} = entry;
    if (typeof id !== "string" || !id || id.trim() !== id || id.length > 64 || seen.has(id))
      throw Error("RECORD");
    day(due);
    seen.add(id);
    return {id, title:"Prazo importado", state:"unknown", due};
  });
  return {rows,reference,warning};
}

export function dashboard(rows, stars, reference, warning) {
  const counts = {all:rows.length, only:0, pending:0, sem_data:0,
    atrasado:0, vence_hoje:0, proximo:0, em_dia:0};
  let tasks = 0, open = 0;
  for (const row of rows) {
    if (stars.has(row.id)) counts.only++;
    if (row.tasks) {
      const remaining = row.tasks.pending;
      if (remaining) counts.pending++;
      tasks += row.tasks.items.length;
      open += remaining;
    }
    if (!row.due) counts.sem_data++;
    else if (reference) counts[deadline(row.due,reference,warning)]++;
  }
  if (!reference) {
    for (const key of ["atrasado","vence_hoje","proximo","em_dia"]) counts[key] = null;
  }
  return {counts,tasks,done:tasks-open};
}

export function compose(kind,row) {
  if (!row) throw Error("ROW");
  const header = row.id + " — " + row.title;
  const project = row.project || "Sem projeto";
  const due = row.due || "A definir";
  if (kind === "summary") return [header,"Projeto: " + project,"Estado: " + states[row.state],"Prazo: " + due].join("\n");
  if (kind === "review") return [header,"Revisão até " + due,
    ...(row.tasks?.items || []).map(task => (task.done ? "[x] " : "[ ] ") + task.title)].join("\n");
  if (kind === "note") return "Referência: " + header + "\nAssunto: " + project + "\nEncaminhamento: ";
  throw Error("TEMPLATE");
}

export function indicators(summary) {
  const data = {};
  for (const key of ["all","only","pending","sem_data","atrasado","vence_hoje","proximo","em_dia"]) {
    const n = summary.counts[key];
    if (n !== null && (!Number.isInteger(n) || n < 0 || n > 1000)) throw Error("COUNT");
    data[key] = n;
  }
  return data;
}

export function guide(summary) {
  const counts = indicators(summary);
  if (!counts.all) return "Importe registros sintéticos para começar.";
  if (counts.atrasado === null) return "Defina a referência e o alerta do quadro.";
  if (counts.atrasado) return "Revise primeiro os prazos atrasados. Confira o estado de cada registro.";
  if (counts.vence_hoje) return "Confira os vencimentos na data de referência.";
  if (counts.proximo) return "Planeje as entregas na janela de alerta.";
  if (counts.pending) return "Revise as demandas abertas.";
  if (counts.sem_data) return "Confira quais registros sem data precisam de prazo.";
  return "Nenhum alerta de prazo ou demanda aberta.";
}

export function geminiPlan(summary) {
  const text = "Sugira prioridades para este quadro sintético. Valores nulos indicam ausência de classificação. " +
    JSON.stringify(indicators(summary));
  return {contents:[{role:"user",parts:[{text}]}]};
}

export function n8nPlan(summary) {
  const counts = indicators(summary);
  const order = ["atrasado","vence_hoje","proximo","sem_data"];
  const result = order.filter(key => counts[key] > 0)
    .map(key => ({json:{category:key,count:counts[key]}}));
  if (counts.atrasado === null && counts.all > counts.sem_data)
    result.push({json:{category:"indefinido",count:counts.all-counts.sem_data}});
  return result;
}

export function referenceWeek(reference) {
  const value = day(reference);
  const monday = value - (new Date(value*86400000).getUTCDay()+6)%7;
  const iso = n => new Date(n*86400000).toISOString().slice(0,10);
  return "periodo:" + iso(Math.max(day("0001-01-01"),monday)) + ".." +
    iso(Math.min(day("9999-12-31"),monday+6));
}
// Aggregate all saved deadlines, independent of filters and pagination.
export function calendar(rows) {
  const months = new Map();
  const dates = rows.map(row => row.due).filter(Boolean).sort();
  for (const date of dates) {
    day(date);
    const month = date.slice(0,7);
    if (!months.has(month)) months.set(month,new Map());
    const days = months.get(month);
    days.set(date,(days.get(date) || 0)+1);
  }
  return months;
}

export function nextDue(rows,reference) {
  day(reference);
  return rows.reduce((best,{due}) => due && due >= reference && (!best || due < best) ? due : best,null);
}

export function schedule(months) {
  return {schema:"sei-auto.schedule.v1",days:[...months.values()].flatMap(dates =>
    [...dates].map(([date,count]) => ({date,count})))};
}

export function compareAssignments(previous, data) {
  if (data?.schema !== "sei-auto.assignments.v1" || Object.keys(data).length !== 2 ||
      !Array.isArray(data.ids) || data.ids.length > 1000) throw Error("ASSIGNMENTS");
  const current = new Set();
  let added = 0;
  for (const id of data.ids) {
    if (typeof id !== "string" || !/^[A-Za-z0-9._/-]{1,64}$/.test(id) ||
        current.has(id)) throw Error("ASSIGNMENTS");
    current.add(id);
    if (previous && !previous.has(id)) added++;
  }
  return {current, added};
}

export function expandDraft(template,row) {
  if (!row || !template.trim() || template.length > 2048) throw Error("TEMPLATE");
  const fields = new Map([
    ["id",row.id],["titulo",row.title],["estado",states[row.state]],
    ["projeto",row.project || "Sem projeto"],["prazo",row.due || "A definir"],
    ["marcador",row.marker || "Sem marcador"]
  ]);
  const output = template.replace(/\{\{([^{}]*)\}\}|\{\{|\}\}/gu, (_,key) => {
    if (!fields.has(key)) throw Error("FIELD");
    return fields.get(key);
  });
  if (output.length > 8192) throw Error("LIMIT");
  return output;
}
