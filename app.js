const example = `....#..........G
.##.#..5555.###.
....#..5..5...#.
.#.....5..555.#.
.#.#######....#.
.#...55....##...
.###.55.##.####.
...#.55..#......
.#...###.#####..
S#.5............`;
let grid, runs, timer, drawing = false;
const selected = () => runs[$('algorithm').value];
function pause() {
  clearInterval(timer);
  timer = null;
  $('play').textContent = 'Replay search →';
}
function draw() {
  const {path,order} = selected();
  const step = Number($('step').value);
  $('count').textContent = step+' / '+order.length;
  const closed = new Set(order.slice(0,step));
  const route = new Set(step === order.length ? path : []);
  Array.from($('grid').children).forEach((el,i) => {
    const c = grid.cells[i];
    const type = 'SG'.includes(c) ? 'endpoint' : c==='#' ? 'wall' :
      route.has(i) ? 'path' : closed.has(i) ? 'visited' : c==='5' ? 'marsh' : '';
    el.className = 'tile '+type;
    el.firstChild.textContent = 'SG5'.includes(c) ? c : '';
    el.setAttribute('aria-label','Row '+(Math.floor(i/grid.width)+1)+', column '+(i%grid.width+1)+', '+c);
  });
}
function solve(next) {
  pause();
  $('error').textContent = '';
  grid = next;
  runs = {'A*':search(grid,true), Dijkstra:search(grid,false)};
  const result = selected();
  $('map').value = grid.cells.match(new RegExp('.{'+grid.width+'}', 'g')).join('\n');
  $('step').max = result.order.length;
  $('step').value = result.order.length;
  $('summary').innerHTML = stats([['Cost',result.cost === null?'Blocked':result.cost],
    ['Moves',result.path.length ? result.path.length-1 : '—'],['Expanded',result.order.length]]);
  $('compare').innerHTML = Object.keys(runs).map(name => {
    const n = runs[name].order.length;
    return '<div class="row"><b>'+name+'</b><small>'+n+' / '+grid.cells.length+' expanded</small></div>'+
      '<div class="track"><span style="width:'+100*n/grid.cells.length+'%"></span></div>';
  }).join('');
  const board = $('grid');
  board.style.gridTemplateColumns = 'repeat('+grid.width+',minmax(0,1fr))';
  board.style.maxWidth = grid.width * 48 + 'px';
  if (board.children.length !== grid.cells.length)
    board.innerHTML = Array.from(grid.cells,(_,i) => '<button data-i="'+i+'"><span></span></button>').join('');
  draw();
}
$('output').innerHTML = '<div id="summary"></div><div class="key">'+
  [['#273835','Wall'],['#f7ce85','Marsh · 5'],['#a6d8d4','Expanded'],['#ff9c5d','Path']].map(([c,label]) =>
    '<div><i style="background:'+c+'"></i>'+label+'</div>').join('')+
  '</div><div id="grid"></div><h2>Search effort</h2><div id="compare"></div>'+
  '<small>Totals show the completed run. The slider changes the map only.</small>';
function edit(target) {
  const tile = target && target.closest('#grid button');
  if (!tile) return;
  const next = paint(grid,Number(tile.dataset.i),$('brush').value);
  if (next.cells !== grid.cells) solve(next);
}
$('grid').onpointerdown = e => { drawing = true; edit(e.target); };
$('grid').onpointermove = e => {
  if (drawing) edit(document.elementFromPoint(e.clientX,e.clientY));
};
window.onpointerup = window.onpointercancel = () => { drawing = false; };
$('grid').onclick = e => { if (!e.detail) edit(e.target); };
$('step').oninput = () => { pause(); draw(); };
$('algorithm').onchange = () => solve(grid);
$('play').onclick = () => {
  if (timer) return pause();
  $('step').value = 0;
  draw();
  $('play').textContent = 'Pause';
  timer = setInterval(() => {
    $('step').value = Number($('step').value)+1;
    draw();
    if ($('step').value === $('step').max) pause();
  },45);
};
$('apply').onclick = () => attempt(() => solve(parseGrid($('map').value)));
$('reset').onclick = () => solve(parseGrid(example));
$('empty').onclick = () => solve({...grid,cells:grid.cells.replace(/[#5]/g,'.')});
$('export').onclick = () => download({grid,runs});
$('reset').click();
