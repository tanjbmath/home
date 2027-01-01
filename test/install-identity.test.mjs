import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('Arcade ID is distinct on the shared GitHub Pages origin',()=>{
  const url='https://tanjbmath.github.io/home/manifest.webmanifest';
  const manifest=JSON.parse(readFileSync(new URL('../manifest.webmanifest',import.meta.url),'utf8'));
  const start=new URL(manifest.start_url,url);
  assert.equal(start.href,'https://tanjbmath.github.io/home/');
  assert.equal(new URL(manifest.scope,url).href,start.href);
  assert.equal(new URL(manifest.id,start.origin+'/').href,start.href);
  assert.notEqual(new URL(manifest.id,start.origin+'/').href,start.origin+'/');
  assert.equal(manifest.display,'standalone');
});
