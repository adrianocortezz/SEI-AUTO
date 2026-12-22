import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {normalize, board, deadline, differences} from "../extension/core.mjs";
const fixture = n => JSON.parse(readFileSync("examples/v"+n+".json"));
const data = fixture(5);
const item = Object.freeze(data.rows[0]);
Object.freeze(data.rows);
Object.freeze(data);
test("A1–4", () => {
  const rows = normalize("fixture-v5",data);
  assert.deepEqual(normalize("fixture-v4",fixture(4)),rows);
  assert.notEqual(rows[0],item);
  assert.throws(()=>normalize("bad",data),/PROFILE/);
  for (const invalid of [[item,item],[null],[{}],[{...item,id:"a".repeat(65)}],
      [{...item,title:"x".repeat(257)}],Array(1001).fill(item)])
    assert.throws(()=>normalize("fixture-v5",{rows:invalid}),/RECORD|LAYOUT/);
  assert.equal(normalize("fixture-v5",{rows:[{...item,state:"constructor"}]})[0].state,"unknown");
});
test("F01/02/04/06", () => {
  const stars = new Set();
  stars.add("X").add("X");
  const groups = board([{...item,project:"ABC"}],"abc","pending",stars,true);
  assert.equal(groups.pending.length,1);
  assert.equal(Object.values(groups).flat().length,1);
  stars.delete("X"); stars.delete("X");
  assert.deepEqual(board([item],"","",stars,true).pending,[]);
});
test("F03/05", () => {
  assert.deepEqual(["01","02","09","10"].map(d=>deadline("2026-12-"+d,"2026-12-02")),
    ["atrasado","vence_hoje","proximo","em_dia"]);
  assert.throws(()=>deadline("2025-02-29","2025-02-28"),/DATE/);
  assert.deepEqual(differences("a\nb","a\nc"),["2  − b  + c"]);
});

import {Documents, Tasks} from "../extension/session.mjs";
test("F05 index limits and search", () => {
  const docs = new Documents();
  docs.add(" Doc ", " Texto A ");
  assert.throws(() => docs.add("Doc","secret"), /LIMIT/);
  assert.throws(() => docs.add("x","a".repeat(8193)), /INVALID/);
  assert.deepEqual(docs.search("texto"), [["Doc"," Texto A "]]);
  docs.remove("Doc");
  for (let i=0; i<40; i++) docs.add(String(i),"a".repeat(8192));
  assert.throws(() => docs.add("extra","x"), /LIMIT/);
  assert.equal(docs.search("").length,40);
});
test("F06 local tasks", () => {
  const tasks = new Tasks();
  assert.throws(() => tasks.add(" "), /INVALID/);
  assert.throws(() => tasks.add("a".repeat(121)), /INVALID/);
  for (let i=0; i<20; i++) tasks.add("task");
  assert.throws(() => tasks.add("extra"), /LIMIT/);
  const task = tasks.items[0];
  task.done = true;
  assert.equal(tasks.pending,19);
  task.done = false;
  assert.equal(tasks.pending,20);
  tasks.remove(task);
  assert.equal(tasks.items.length,19);
});

import {pageOf} from "../extension/core.mjs";
import {spawnSync} from "node:child_process";
test("D1 parity with Python calendar days", () => {
  const cases = [];
  for (const ref of ["2024-02-28","2025-12-31","2026-03-08"]) {
    for (const window of [0,1,7,365]) {
      for (const offset of [-1,0,1,7,8,365,366]) {
        const due = new Date(Date.parse(ref)+offset*86400000).toISOString().slice(0,10);
        cases.push([due,ref,window]);
      }
    }
  }
  const python = spawnSync(process.env.PYTHON || "python",["-c",
    "import json,sys; from datetime import date; from sei_auto.__main__ import classify; print(json.dumps([classify(date.fromisoformat(a),date.fromisoformat(b),w) for a,b,w in json.loads(sys.argv[1])]))", JSON.stringify(cases)],
    {timeout: 10000, encoding:"utf8"});
  assert.equal(python.status,0,python.stderr);
  assert.deepEqual(cases.map(args=>deadline(...args)),JSON.parse(python.stdout));
  for (const w of [NaN,366,-1,1.1,"7"]) assert.throws(()=>deadline("2024-01-01","2024-01-01",w),/WINDOW/);
});
test("D2 dates and ordering leave source intact", () => {
  const active = Object.freeze([{id:"a",state:"active"},{id:"b",state:"active",due:"2025-01-01"},
    {id:"c",state:"active",due:"2024-12-31"}]);
  const view = pageOf({active},"2025-01-01",7,"",1);
  assert.deepEqual(view.visible.active.map(r=>r.item.id),["c","b","a"]);
  assert.equal(view.counts.atrasado,1);
  assert.equal(view.counts.sem_data,1);
  assert.equal(pageOf({active},"2025-01-01",7,"vence_hoje",2).total,1);
  assert.equal(pageOf({active},"",7,"",1).counts.indefinido,2);
});
test("Q1 exact page boundaries and filtering", () => {
  const active = Array.from({length:1000},(_,i)=>({id:i,state:"active"}));
  const seen = [];
  for (let i=1;i<=20;i++) {
    const view = pageOf({active},"",7,"",i);
    assert.equal(view.pages,20);
    assert.equal(view.visible.active.length,50);
    seen.push(...view.visible.active.map(r=>r.item));
  }
  assert.deepEqual(seen,active);
  assert.equal(pageOf({active},"",7,"vence_hoje",20).page,1);
});

test("F01.2 Portuguese search preserves IDs and combines with filters", () => {
  const entries = Object.freeze([
    Object.freeze({id:"A-1", state:"active", title:"Licitação", project:"Saúde"}),
    Object.freeze({id:"A-2", state:"pending", title:"Licitação", project:"Educação"})
  ]);
  const find = (q, state="", only=false) => Object.values(board(entries,q,state,new Set(["A-1"]),only)).flat();
  assert.deepEqual(find(" SAUDE  a-1 LICITACAO "), [entries[0]]);
  assert.deepEqual(find("licitação", "", true), [entries[0]]);
  assert.deepEqual(find("educacao", "active"), []);
  assert.deepEqual(find("saude educacao"), []);
  assert.deepEqual(find(".*"), []);
  assert.equal(find("  ").length,2);
});

test("F05.2 search terms cannot leak across documents", () => {
  const docs = new Documents();
  docs.add("Revisão","Órgão responsável");
  docs.add("Revisao","Versão [2]");
  assert.deepEqual(docs.search("ORGAO revisao"), [["Revisão","Órgão responsável"]]);
  assert.deepEqual(docs.search("revisão [2]"), [["Revisao","Versão [2]"]]);
  assert.deepEqual(docs.search("orgao versao"), []);
  assert.equal(docs.search("").length,2);
});

import {readBoard} from "../extension/core.mjs";
test("B1–3 CSV CLI to board, including non-default alert", () => {
  const run = warning => {
    const result = spawnSync(process.env.PYTHON || "python",
      ["-m","sei_auto","examples/prazos.csv","--quadro","--hoje","2026-12-01","--alerta",String(warning)],
      {encoding:"utf8",timeout:10000});
    assert.equal(result.status,0,result.stderr);
    return JSON.parse(result.stdout);
  };
  assert.deepEqual(run(7), JSON.parse(readFileSync("examples/quadro.json","utf8")));
  const {rows,reference,warning} = readBoard("prazos-v1",run(5));
  assert.equal(warning,5);
  assert.deepEqual(rows.map(r=>deadline(r.due,reference,warning)),
    ["atrasado","vence_hoje","em_dia","em_dia"]);
  assert.ok(rows.every(r=>r.state === "unknown"));
});

test("B2 refuse schema drift, duplicate ids and malformed dates", () => {
  const data = JSON.parse(readFileSync("examples/quadro.json","utf8"));
  const item = data.rows[0];
  for (const change of [{rows:[]},{warning:true},{warning:366},{reference:"2026-02-29"},
    {schema:"future"},{extra:true},{rows:[item,item]},{rows:[{...item,status:"active"}]},
    {rows:[{...item,due:"2026-13-01"}]},{rows:[{...item,id:"😀".repeat(33)}]},
    {rows:Array(1001).fill(item)}]) {
    assert.throws(()=>readBoard("prazos-v1",{...data,...change}),/RECORD|DATE|LAYOUT|WINDOW/);
  }
});

test("L1 group before slicing, including prototype-like project names", () => {
  const active = Array.from({length:51},(_,i) => ({state:"active",project:i ? "__proto__":"Z"}));
  const view = pageOf({active},"",7,"",1,"project");
  assert.equal(view.buckets.get("__proto__").length,50);
  assert.equal(view.matches.length,51);
  assert.equal(pageOf({active},"",7,"",2,"project").buckets.get("Z").length,1);
  assert.equal(pageOf({active},"",7,"",1,"due").buckets.get("").length,50);
});
test("L2 path segments, accent search and atomic moves", () => {
  const docs = new Documents();
  docs.add("A","x","Órgão / Atas");
  docs.add("B","y","Órgão2");
  assert.deepEqual(docs.search("orgao","Órgão"),[["A","x"]]);
  for (const path of ["../a","a//b","a/b/c/d/e","a".repeat(41)]) {
    assert.throws(() => docs.move("A",path));
    assert.equal(docs.folder("A"),"Órgão/Atas");
  }
  docs.move("A","");
  docs.remove("B");
  assert.deepEqual(docs.folders(),[]);
});

test("L5 field restrictions and exclusion", () => {
  const rows = [{id:"A",title:"Ofício",project:"Teste",state:"pending"}];
  const query = q => board(rows,q,"",new Set(),false).pending.length;
  assert.equal(query("id:a titulo:oficio -projeto:outro estado:pendente"),1);
  assert.equal(query("titulo:teste"),0);
  assert.equal(query("-oficio"),0);
});
test("L7 sorting within groups before pagination", () => {
  const active = Array.from({length:51},(_,i) => ({state:"active",id:String(i),project:"A"}));
  const pending = [{state:"pending",id:"100",project:"A",due:"2026-01-01"}];
  const sort = order => pageOf({active,pending},"",7,"",1,"project",order).buckets.get("A");
  assert.equal(sort("-id")[0].item.id,"100");
  assert.equal(sort("id")[49].item.id,"49");
  assert.equal(sort("-due")[0].item.id,"100");
  assert.equal(active[0].id,"0");
});
test("L10 deadline operator, leap day, exclusive upper bound and missing reference", () => {
  const rows = ["2024-02-27","2024-02-28","2024-02-29","2024-03-01",null]
    .map((due,i) => ({id:String(i),title:"a",state:"active",due}));
  const ids = (query,ref="2024-02-28") => board(rows,query,"",new Set(),false,ref).active.map(x => x.id);
  assert.deepEqual(ids("prazo:<2d"),["1","2"]);
  assert.deepEqual(ids("-prazo:<2d"),["0","3","4"]);
  assert.deepEqual(ids("-prazo:<2d",""),[]);
  assert.deepEqual(ids("prazo:<366d"),[]);
});
test("L11 reject blank and stale task edits", () => {
  const tasks = new Tasks();
  tasks.add("A");
  const [task] = tasks.items;
  assert.throws(() => tasks.rename(task," "));
  assert.equal(task.title,"A");
  tasks.remove(task);
  assert.throws(() => tasks.rename(task,"B"));
});
test("L12 edits retain folder and content on validation failure", () => {
  const docs = new Documents();
  docs.add("A","old","a/b");
  assert.throws(() => docs.revise("A"," "));
  assert.equal(docs.search("old").length,1);
  docs.revise("A","new");
  assert.deepEqual(docs.search("new","a"),[["A","new"]]);
});
import {snapshot} from "../extension/session.mjs";
test("L13 explicit allowlist for workspace export", () => {
  const row = {id:"a",state:"active",title:"Demo",extra:"omit",tasks:new Tasks()};
  row.tasks.add("Check");
  const data = snapshot([row],new Set(["a"]),new Documents(),"",7);
  assert.deepEqual(data.rows[0],{id:"a",state:"active",title:"Demo",favorite:true,
    project:"",due:"",tasks:[{title:"Check",done:false}]});
  assert.throws(() => snapshot([],new Set(),new Documents(),"",366));
});
import {restore} from "../extension/session.mjs";
test("L14 workspace round trip and nested validation", () => {
  const docs = new Documents();
  docs.add("A","  a\nb  ","X/Y");
  const tasks = new Tasks();
  tasks.add("Review");
  tasks.items[0].done = true;
  const rows = [{id:"A",title:"Demo",project:"P",state:"active",due:"2024-02-29",tasks}];
  const data = snapshot(rows,new Set(["A"]),docs,"2024-02-28",0);
  const copy = restore(JSON.parse(JSON.stringify(data)));
  assert.deepEqual(snapshot(copy.rows,copy.stars,copy.documents,copy.reference,copy.warning),data);
  for (const breakData of [
    x => x.rows.push(x.rows[0]), x => x.documents.push(x.documents[0]),
    x => x.rows[0].state = "constructor", x => x.rows[0].due = "2023-02-29",
    x => x.rows[0].tasks[0].done = 1, x => x.rows[0].favorite = "no",
    x => x.rows[0].tasks = Array(21).fill(x.rows[0].tasks[0]),
    x => x.documents[0].extra = true, x => x.schema = "v2",
    x => x.warning = 400, x => x.reference = null, x => x.rows[0].project = "x".repeat(65)
  ]) {
    const candidate = JSON.parse(JSON.stringify(data));
    breakData(candidate);
    assert.throws(() => restore(candidate));
  }
});
import {dashboard} from "../extension/core.mjs";
test("D1–2 all pages, records vs tasks and inclusive deadline window", () => {
  const tasks = new Tasks();
  tasks.add("A");
  tasks.add("B");
  tasks.add("C");
  tasks.items[0].done = true;
  const rows = Array.from({length:60},(_,id) => ({id}));
  rows[59].tasks = tasks;
  ["2024-02-28","2024-02-29","2024-03-07","2024-03-08"].forEach((due,i) => rows[i].due = due);
  assert.deepEqual(dashboard(rows,new Set([59]),"2024-02-29",7),{
    counts:{all:60,only:1,pending:1,sem_data:56,atrasado:1,vence_hoje:1,proximo:1,em_dia:1},
    tasks:3,done:1
  });
  const empty = dashboard([],new Set(),"",NaN);
  assert.equal(empty.tasks,0);
  assert.equal(empty.counts.atrasado,null);
  assert.equal(empty.counts.sem_data,0);
});
import {compose} from "../extension/core.mjs";
test("E23 current state, literal content and completed tasks", () => {
  const row = {title:"<b>",id:"Demo",state:"pending",tasks:new Tasks()};
  row.tasks.add("A");
  row.tasks.items[0].done = true;
  assert.match(compose("summary",row),/<b>.*\n.*\nEstado: Pendente/);
  assert.ok(compose("review",row).endsWith("[x] A"));
  assert.throws(() => compose("constructor",row));
});
test("P24 insertion, deletion and bounded alignment", () => {
  assert.deepEqual(differences("A\nB","A\nC\nB"),["2  − ∅  + C"]);
  assert.deepEqual(differences("A\nC\nB","A\nB"),["2  − C  + ∅"]);
  assert.match(differences("a\n".repeat(1000),"b\n".repeat(1000))[0],/posição/);
  assert.deepEqual(differences("\n".repeat(1000),"\n".repeat(1000)),[]);
});
import {guide,geminiPlan} from "../extension/core.mjs";
test("G25 deterministic priority and aggregate-only Gemini input", () => {
  const summary = dashboard([{id:"PRIVATE",title:"PRIVATE",due:"2026-01-01"}],new Set(),"2026-01-02",7);
  summary.counts.secret = "PRIVATE";
  assert.match(guide(summary),/atrasados/);
  assert.ok(!JSON.stringify(geminiPlan(summary)).includes("PRIVATE"));
  summary.counts.all = "PRIVATE";
  assert.throws(() => geminiPlan(summary));
});
import {n8nPlan} from "../extension/core.mjs";
test("N26 aggregated alert queue excludes nonurgent and handles unknowns", () => {
  const rows = [{id:"private",due:"2025-12-01"},{due:"2025-12-20"},{}];
  const plan = ref => n8nPlan(dashboard(rows,new Set(),ref,2)).map(item => item.json);
  assert.deepEqual(plan("2025-12-01"),[{category:"vence_hoje",count:1},{category:"sem_data",count:1}]);
  assert.deepEqual(plan("").at(-1),{category:"indefinido",count:2});
});
test("A27 richer fixtures and strict profile isolation", () => {
  const sample = n => JSON.parse(readFileSync("examples/board-v"+n+".json"));
  const a = readBoard("fixture-v4",sample(4));
  assert.deepEqual(a,readBoard("fixture-v5",sample(5)));
  assert.equal(a.rows[0].due,"2028-02-29");
  assert.equal(a.rows[0].project,"Treinamento");
  const data = sample(4);
  data.items[0].vencimento = "29/02/2027";
  assert.throws(() => readBoard("fixture-v4",data));
  const v5 = sample(5);
  v5.rows[0].project = 7;
  assert.throws(() => readBoard("fixture-v5",v5));
  assert.throws(() => readBoard("fixture-v5",{schema:"unknown",rows:[]}));
});
import {preferences} from "../extension/session.mjs";
test("V29 only visual settings, no records or custom selectors", () => {
  const data = {schema:"sei-auto.preferences.v1",theme:"auto",compact:true,sort:"id",group:"kanban"};
  assert.deepEqual(preferences(data),data);
  for (const extra of [{rows:[]},{theme:"x"},{group:"__proto__"},{sort:"x"},{compact:"false"}])
    assert.throws(() => preferences({...data,...extra}));
});
import {restoreV2,sessionV2} from "../extension/session.mjs";
test("W30 versioned backup rejects duplicate views and dynamic properties", () => {
  const style = {schema:"sei-auto.preferences.v1",theme:"auto",compact:true,sort:"id",group:"kanban"};
  const view = {sort:"id",compact:true,group:"kanban",query:"",filter:"",only:true,pending:false,urgency:"",reference:"",warning:"7"};
  const data = sessionV2(snapshot([],new Set(),new Documents(),"",7),style,new Map([["A",view]]));
  assert.deepEqual(restoreV2(data).views.get("A"),view);
  const marked = {...view,marker:"Urgente",group:"marker"};
  assert.deepEqual(restoreV2({...data,views:[{name:"A",view:marked}]}).views.get("A"),marked);
  assert.throws(()=>restoreV2({...data,views:[{name:"A",view:{...marked,marker:"invalid"}}]}));
  assert.throws(() => restoreV2({...data,views:data.views.concat(data.views)}));
  for (const extra of [{warning:"366"},{reference:"bad"},{onclick:"x"},{filter:["closed"]}]) {
    assert.throws(() => restoreV2({...data,views:[{name:"A",view:{...view,...extra}}]}));
  }
});
import {indicators} from "../extension/core.mjs";
test("R40 shared Python / JS contract", () => {
  const rows = ["2026-01-01","2026-01-02","2026-01-03","2026-02-01",""]
    .map((due,id) => ({id,due,tasks:{pending:id<2 ? 1 : 0,items:[{}]}}));
  const counts = indicators(dashboard(rows,new Set([0]),"2026-01-02",7));
  assert.deepEqual({schema:"sei-auto.indicators.v1",counts},JSON.parse(readFileSync("examples/indicators.json")));
});

const dateRows = ["2028-02-28","2028-02-29","2028-03-01",null].map((due,i) =>
  ({id:String(i),title:"Demo",due,state:"active"}));
const dateMatches = q => board(dateRows,q,"",new Set(),false).active.map(item => item.id);
test("4.1 exact date and exclusion", () => {
  assert.deepEqual(dateMatches("data:2028-02-29"),["1"]);
  assert.deepEqual(dateMatches("-data:2028-02-29"),["0","2","3"]);
  assert.deepEqual(dateMatches("-data:2027-02-29"),[]);
});
test("4.2 inclusive interval, negation and invalid ranges", () => {
  assert.deepEqual(dateMatches("período:2028-02-29..2028-03-01"),["1","2"]);
  assert.deepEqual(dateMatches("-periodo:2028-02-29..2028-03-01"),["0","3"]);
  assert.deepEqual(dateMatches("-periodo:2028-03-01..2028-02-28"),[]);
  assert.deepEqual(dateMatches("-periodo:bad..date"),[]);
});
import {referenceWeek} from "../extension/core.mjs";
test("4.3 ISO week crossing year and upper bound", () => {
  assert.equal(referenceWeek("2027-01-01"),"periodo:2026-12-28..2027-01-03");
  assert.ok(referenceWeek("9999-12-31").endsWith("9999-12-31"));
});
import {calendar} from "../extension/core.mjs";
test("D50 sparse calendar, exact dates and duplicate due dates", () => {
  const rows = ["2028-12-01","2028-02-29","2028-02-29",null].map((due,i) =>
    ({id:String(i),title:"Modelo",due,state:"active"}));
  const months = calendar(rows);
  assert.deepEqual([...months.keys()],["2028-02","2028-12"]);
  assert.equal(months.get("2028-02").get("2028-02-29"),2);
  const search = q => board(rows,q,"",new Set(),false).active.length;
  assert.equal(search("data:2028-02-29"),2);
  assert.equal(search("-data:2028-02-29"),2);
  assert.equal(search("-data:2027-02-29"),0);
  assert.equal(calendar([]).size,0);
});
import {nextDue} from "../extension/core.mjs";
test("4.7 jump to first deadline on or after reference", () => {
  assert.equal(nextDue([...dateRows].reverse(),"2028-02-29"),"2028-02-29");
  assert.equal(nextDue(dateRows,"2028-03-02"),null);
  assert.throws(() => nextDue(dateRows,""));
});
import {schedule} from "../extension/core.mjs";
test("4.8 export dates and counts only", () => {
  assert.deepEqual(schedule(calendar([dateRows[1],dateRows[1],dateRows[3]])),
    {schema:"sei-auto.schedule.v1",days:[{date:"2028-02-29",count:2}]});
});

test("G52 marker groups precede paging and survive backup", () => {
  const rows = Array.from({length:51},(_,i)=>({id:String(i),title:"Teste",state:"active"}));
  rows[50].marker = "Urgente";
  const saved = snapshot(rows,new Set(),new Documents(),"",7);
  const copy = restore(saved);
  const page = pageOf({active:copy.rows},"",7,"",1,"marker");
  assert.equal(page.buckets.get("Urgente")[0].item.id,"50");
  assert.equal(page.buckets.get("").length,49);
  saved.rows[0].marker = "constructor";
  assert.throws(()=>restore(saved),/ROW/);
});

import {compareAssignments} from "../extension/core.mjs";
test("A53 compare complete snapshots without mutating the reference", () => {
  const list = ids => ({schema:"sei-auto.assignments.v1",ids});
  const first = compareAssignments(null,list(["A","B"]));
  assert.equal(first.added,0);
  assert.equal(compareAssignments(first.current,list(["B","A"])).added,0);
  for (const ids of [["A","A"],[null],[" "],["x".repeat(65)],Array.from({length:1001},(_,i)=>String(i))])
    assert.throws(()=>compareAssignments(first.current,list(ids)));
  const next = compareAssignments(first.current,list(["C","B"]));
  assert.equal(next.added,1);
  assert.equal(compareAssignments(next.current,list(["A","B"])).added,1);
  assert.deepEqual([...first.current],["A","B"]);
});

test("T54 links survive backup and reject missing records", () => {
  const docs = new Documents();
  docs.add("A","texto","Atas/Anual");
  docs.link("A","X");
  const data = snapshot([{id:"X",title:"Teste",state:"active"}],new Set(),docs,"",7);
  assert.equal(restore(data).documents.owner("A"),"X");
  data.documents[0].owner = "Y";
  assert.throws(()=>restore(data),/OWNER/);
  docs.remove("A");
  assert.equal(docs.owner("A"),undefined);
});

test("S55 marker inclusion and exclusion", () => {
  const rows = [{id:"X",title:"A",state:"active",marker:"Urgente"},{id:"Y",title:"A",state:"active"}];
  assert.deepEqual(board(rows,"marcador:URGENTE titulo:a","",new Set(),false).active,[rows[0]]);
  assert.deepEqual(board(rows,"-marcador:urgente","",new Set(),false).active,[rows[1]]);
});

import {expandDraft} from "../extension/core.mjs";
test("E56 literal one-pass fields and limits", () => {
  const row = {id:"A",title:"{{id}} $& <i>",state:"active"};
  assert.equal(expandDraft("{{titulo}} {{id}} {{prazo}}",row),"{{id}} $& <i> A A definir");
  for (const invalid of ["{{constructor}}","{{id","}}","{{}}"," ".repeat(10)])
    assert.throws(()=>expandDraft(invalid,row));
  assert.throws(()=>expandDraft("{{titulo}}".repeat(40),{...row,title:"X".repeat(256)}));
});

import {libraryData,combineLibrary} from "../extension/session.mjs";
test("L59 additive library is atomic and omits links", () => {
  const docs = new Documents();
  docs.add("A","abc","Atas");
  docs.link("A","PRIVATE");
  const data = libraryData(docs);
  assert.ok(!JSON.stringify(data).includes("PRIVATE"));
  data.documents.unshift({name:"B",text:"xyz",path:""});
  const merged = combineLibrary(docs,data);
  assert.equal(merged.owner("A"),"PRIVATE");
  assert.equal(merged.search("").length,2);
  data.documents[1].text = "changed";
  assert.throws(()=>combineLibrary(docs,data),/CONFLICT/);
  assert.equal(docs.search("").length,1);
  assert.throws(()=>combineLibrary(docs,{...data,documents:[{...data.documents[0],owner:"A"}]}));
});
