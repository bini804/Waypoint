'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {parseGrid,search,paint} = require('./engine.js');
test('takes a longer road to avoid marsh', () => {
  const grid = parseGrid('S5G\n...');
  assert.deepEqual(search(grid,true).path,[0,3,4,5,2]);
  assert.equal(search(grid,false).cost,4);
});
test('does not wrap across a row boundary', () => {
  assert.equal(search(parseGrid('#S\nG#'),true).cost,null);
});
test('includes goal entry cost and excludes start', () => {
  assert.equal(search(parseGrid('S5G'),true).cost,6);
});
test('rejects invalid terrain and duplicate endpoints', () => {
  for (const map of ['SGG','S...','SSG','SG\n.','SXG'])
    assert.throws(() => parseGrid(map));
});
test('painting preserves endpoints and source', () => {
  const g = parseGrid('S.G');
  assert.equal(paint(g,0,'#'),g);
  assert.equal(paint(g,1,'G').cells,'SG.');
  assert.equal(g.cells,'S.G');
});
test('open map heuristic saves expansions', () => {
  const g = parseGrid('S...\n....\n....\n...G');
  assert.ok(search(g,true).order.length < search(g,false).order.length);
});
test('all 2187 ternary 3×3 terrains agree with independent relaxation', () => {
  for (let n=0;n<3**7;n++) {
    const raw = 'S'+Array.from({length:7},(_,i) => '.#5'[Math.floor(n/3**i)%3]).join('')+'G';
    const g = parseGrid(raw.match(/.../g).join('\n'));
    const d = [0,...Array(8).fill(Infinity)];
    for (let pass=0;pass<8;pass++) for (let a=0;a<9;a++) for (let b=0;b<9;b++) {
      const adjacent = Math.abs(a-b)===3 || (Math.abs(a-b)===1 && Math.floor(a/3)===Math.floor(b/3));
      if (adjacent && raw[b]!=='#') d[b] = Math.min(d[b],d[a]+(raw[b]==='5'?5:1));
    }
    for (const heuristic of [true,false])
      assert.equal(search(g,heuristic).cost,Number.isFinite(d[8])?d[8]:null,raw);
  }
});
