{
  // The 83 weld points: how far along the shaft (0 to 100), and the angle from the top in degrees.
  const points = [[0.0,35],[1.1,33],[2.4,15],[3.4,4],[4.4,6],[6.1,-18],[7.3,-27],[8.7,-39],[10.2,-49],[11.3,-64],[12.4,-70],[13.7,-79],[14.9,-86],[16.0,-97],[17.3,-123],[18.7,-123],[19.9,-139],[21.1,-148],[22.4,-155],[23.8,-158],[25.0,-176],[26.2,168],[27.1,162],[28.4,145],[30.1,133],[31.3,125],[32.6,123],[33.8,104],[34.8,105],[35.9,80],[36.9,69],[38.0,65],[39.3,50],[40.4,41],[41.5,41],[42.6,21],[44.1,7],[45.4,4],[46.7,-21],[48.2,-25],[49.4,-48],[50.7,-51],[52.0,-60],[53.0,-73],[54.2,-71],[55.6,-104],[57.0,-115],[58.3,-124],[59.5,-130],[60.6,-142],[61.8,-146],[63.0,-165],[64.0,-169],[65.3,-175],[66.5,165],[67.8,155],[68.9,147],[70.0,138],[71.2,121],[72.3,125],[73.8,106],[75.0,101],[76.1,79],[77.0,71],[78.4,53],[79.5,54],[80.7,38],[82.1,27],[83.4,16],[84.6,10],[85.7,6],[87.1,-17],[88.3,-30],[89.3,-41],[90.6,-50],[91.7,-67],[93.0,-65],[94.0,-84],[95.4,-100],[96.7,-101],[97.8,-113],[98.9,-128],[100.0,-133]];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const add = (parent, tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.append(e); return e; };

  // The strip at the bottom of the first receipt is drawn from the same points.
  const code = document.getElementById('code');
  points.forEach(([x, a], i) => add(code, 'rect', { x: i * 3.6 + 1, y: 0, height: 56, width: (0.7 + 1.9 * Math.abs(Math.cos(a * Math.PI / 180))).toFixed(2), fill: '#161a33' }));

  const svg = document.getElementById('weld');
  add(svg, 'line', { x1: 12, x2: 588, y1: 95, y2: 95, stroke: '#c5cbe6', 'stroke-width': 26, 'stroke-linecap': 'round' });
  const line = add(svg, 'polyline', { fill: 'none', stroke: '#3a3ff0', 'stroke-width': 2, opacity: .35 });
  const dots = points.map(() => add(svg, 'circle', { r: 5, fill: '#3a3ff0' }));
  let turned = 0, frame = 0;
  const draw = t => {
    turned = t;
    const at = points.map(([x, a]) => { const r = a * (1 - t) * Math.PI / 180; return [26 + x * 5.48, 95 + 68 * Math.sin(r), Math.cos(r)]; });
    at.forEach(([x, y, up], i) => { dots[i].setAttribute('cx', x.toFixed(1)); dots[i].setAttribute('cy', y.toFixed(1)); dots[i].setAttribute('opacity', up < 0 ? .32 : 1); });
    line.setAttribute('points', at.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' '));
  };
  draw(0);
  const turn = document.getElementById('turn'), note = document.getElementById('weldnote');
  turn.addEventListener('click', () => {
    const on = turn.getAttribute('aria-pressed') !== 'true', from = turned, to = on ? 1 : 0, t0 = performance.now();
    turn.setAttribute('aria-pressed', on);
    turn.textContent = on ? 'Hold it still' : 'Turn the auger';
    note.textContent = on ? 'Auger turning. Every point comes to the top, so the arm moves in a line.' : 'Auger still. The arm has to swing side to side.';
    cancelAnimationFrame(frame);
    if (still) return draw(to);
    const step = now => { const k = Math.min(1, (now - t0) / 1100), e = 1 - (1 - k) ** 3; draw(from + (to - from) * e); if (k < 1) frame = requestAnimationFrame(step); };
    frame = requestAnimationFrame(step);
  });

  const clips = [...document.querySelectorAll('.clips video')], button = document.getElementById('clips');
  const label = () => { button.textContent = clips.some(v => !v.paused) ? 'Pause the clips' : 'Play the clips'; };
  clips.forEach(v => { v.addEventListener('play', label); v.addEventListener('pause', label); });
  button.addEventListener('click', () => { const run = clips.every(v => v.paused); clips.forEach(v => run ? v.play().catch(() => {}) : v.pause()); });
}
