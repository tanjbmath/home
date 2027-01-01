import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
const ids=(section)=>[...html.split(`id="${section}"`)[1].split("</section>")[0].matchAll(/<article class="card [^"]+" id="([^"]+)"/g)].map(m=>m[1]);
test("Galactic Math Defender belongs to Learning; all eleven entries remain",()=>{assert.deepEqual(ids("learn"),["mini","space"]);assert.deepEqual(ids("play"),["build","slice","towns","utarsim","tide","fireworks"]);assert.deepEqual(ids("classroom"),["step","local","vote"]);assert.equal(new Set([...ids("learn"),...ids("play"),...ids("classroom")]).size,11);});
