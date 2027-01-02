import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
const js=readFileSync(new URL("../spotlight.js",import.meta.url),"utf8");
const sw=readFileSync(new URL("../sw.js",import.meta.url),"utf8");
const ids=(section)=>[...html.split(`id="${section}"`)[1].split("</section>")[0].matchAll(/<article class="card [^"]+" id="([^"]+)"/g)].map(m=>m[1]);
const card=(id)=>html.split(`id="${id}">`)[1].split("</article>")[0];
test("Galactic Math Defender remains Learning; ten entries remain",()=>{
 assert.deepEqual(ids("learn"),["mini","space"]);assert.deepEqual(ids("play"),["build","slice","towns","tide","fireworks"]);assert.deepEqual(ids("classroom"),["step","local","vote"]);
 assert.equal(new Set([...ids("learn"),...ids("play"),...ids("classroom")]).size,10);
 assert.doesNotMatch(html+js+sw,/utarsim/i);
 assert.match(html,/<strong>10<\/strong>/);assert.match(html,/01 \/ 10/);
});
test("STEP and NumVote are showcase-only, STEP Local remains playable",()=>{
 for(const id of ["step","vote"]){
  const c=card(id);assert.match(c,new RegExp(`data-learn="${id}"`));assert.match(c,/Learn more/);
  assert.doesNotMatch(c,/href=|data-preview=|data-open=/);
 }
 assert.doesNotMatch(html,/stepmath\.web\.app|numvote\.web\.app/i);
 assert.match(card("local"),/https:\/\/steplocal\.tanjb\.workers\.dev\//);
 assert.match(card("local"),/data-preview=/);assert.match(html,/id="project-details"/);
 assert.match(js,/primary\.removeAttribute\('href'\)/);assert.match(js,/delete preview\.dataset\.preview/);
});
test("new actual-capture OG and shell version are linked",()=>{
 assert.match(html,/project-arcade-og-10-2027\.jpg/);assert.match(sw,/project-arcade-og-10-2027\.jpg/);assert.match(sw,/prefix \+ 'v11'/);
});

test("mock classroom gallery includes three captures per project",()=>{ for(const path of ["step-demo-teacher.webp", "step-demo-review.webp", "step-demo-student.webp", "vote-demo-teacher.webp", "vote-demo-student.webp", "vote-demo-present.webp"]){assert.ok(html.includes(path));assert.ok(sw.includes(path));} assert.match(html,/fictional student data/); });
