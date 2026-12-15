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
