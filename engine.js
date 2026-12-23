'use strict';
function parseGrid(source) {
  const rows = source.trim().split(/\r?\n/);
  const width = rows[0].length;
  if (width < 2 || width > 24 || rows.length > 20 ||
      rows.some(row => row.length !== width || /[^.#5SG]/.test(row)))
    throw Error('Use 2–24 columns, up to 20 equal-width rows, and only . # 5 S G.');
  const cells = rows.join('');
  if (cells.split('S').length !== 2 || cells.split('G').length !== 2)
    throw Error('Add exactly one S and one G.');
  return {cells, width, start:cells.indexOf('S'), goal:cells.indexOf('G')};
}

// Small grids allow a transparent linear scan of the frontier.
// A smaller estimated total wins, then a larger settled distance.
function search(grid, useHeuristic) {
  const {cells,width,start,goal} = grid;
  const distance = Array(cells.length).fill(Infinity);
  const parent = Array(cells.length).fill(-1);
  const frontier = new Set([start]), closed = new Set(), order = [];
  const row = i => Math.floor(i / width);
  const estimate = i => distance[i] + (useHeuristic ?
    Math.abs(row(i)-row(goal)) + Math.abs(i%width - goal%width) : 0);
  distance[start] = 0;
  while (frontier.size) {
    let current = -1;
    for (const i of frontier) {
      if (current < 0 || estimate(i) < estimate(current) ||
        (estimate(i) === estimate(current) && distance[i] > distance[current])) current = i;
    }
    frontier.delete(current);
    closed.add(current);
    order.push(current);
    if (current === goal) {
      const path = [];
      for (let i = goal; i !== -1; i = parent[i]) path.push(i);
      return {path:path.reverse(), cost:distance[goal], order};
    }
    for (const next of [current+1,current+width,current-1,current-width]) {
      if (next < 0 || next >= cells.length || closed.has(next) || cells[next] === '#') continue;
      if (Math.abs(row(next)-row(current)) + Math.abs(next%width-current%width) !== 1) continue;
      const candidate = distance[current] + (cells[next] === '5' ? 5 : 1);
      if (candidate < distance[next]) {
        distance[next] = candidate;
        parent[next] = current;
        frontier.add(next);
      }
    }
  }
  return {path:[], cost:null, order};
}

function paint(grid,i,tool) {
  const cells = grid.cells.split('');
  if (i < 0 || i >= cells.length || 'SG'.includes(cells[i])) return grid;
  if (tool === 'S' || tool === 'G') cells[cells.indexOf(tool)] = '.';
  cells[i] = tool;
  return {...grid,cells:cells.join(''),start:cells.indexOf('S'),goal:cells.indexOf('G')};
}
if (typeof module !== 'undefined') module.exports = {parseGrid,search,paint};
