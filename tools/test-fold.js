/* Builds every craft of طَيُّ الْوَرَقِ (public/js/fold-models.js) and checks it:
   every fold brings its point onto its target, no face is lost or left
   twisted, and the paper stays on or above the table.

     node tools/test-fold.js            all crafts
     node tools/test-fold.js plane      one craft, step by step */
const E = require('../public/js/fold-engine.js');
const M = require('../public/js/fold-models.js');
const only = process.argv[2];
let bad = 0, checks = 0;
const fail = (msg) => { bad++; console.log('  FAIL', msg); };
for (const craft of M.CRAFTS) {
  if (only && craft.id !== only) continue;
  let made;
  try { made = M.build(craft); } catch (e) { fail(`${craft.id}: ${e.stack}`); continue; }
  const steps = made.steps.concat(made.show ? [made.show] : []);
  let motions = 0;
  steps.forEach((st, i) => {
    for (const m of st.motions) {
      motions++;
      if (m.kind === 'fold' && m.X && m.Y) {
        const end = m.point(m.X, 1);
        const d = Math.hypot(end[0] - m.Y[0], end[2] - m.Y[2]);
        checks++;
        if (d > 0.05) fail(`${craft.id} step ${i + 1}: the point lands ${d.toFixed(3)} in from its target`);
      }
      for (const t of [0, 0.5, 1]) {
        const faces = m.at(t);
        for (const f of faces) {
          checks++;
          if (f.P.some((p) => p.some((x) => !Number.isFinite(x)))) fail(`${craft.id} step ${i + 1}: a point is not a number`);
          if (t === 1 && m.kind !== 'slide' && f.P.some((p) => p[1] < -0.02)) { fail(`${craft.id} step ${i + 1} (${m.kind}): paper under the table (${Math.min(...f.P.map((p) => p[1])).toFixed(2)})`); break; }
        }
      }
      /* a rigid face keeps its shape: edge lengths in the world match the paper's */
      if (m.kind !== 'shape' && m.kind !== 'slide') for (const f of m.at(1)) {
        for (let k = 0; k < f.uv.length; k++) {
          const j = (k + 1) % f.uv.length;
          const lp = Math.hypot(f.uv[j][0] - f.uv[k][0], f.uv[j][1] - f.uv[k][1]);
          const lw = E.len(E.sub(f.P[j], f.P[k]));
          checks++;
          if (Math.abs(lp - lw) > 1e-3) { fail(`${craft.id} step ${i + 1}: a face is stretched (${lp.toFixed(3)} on paper, ${lw.toFixed(3)} in the world)`); break; }
        }
      }
    }
    if (only) {
      const b = E.bounds(st.motions.length ? st.motions[st.motions.length - 1].at(1) : []);
      console.log(`  ${i + 1}. ${st.text || '(show)'}  faces ${st.motions.at(-1)?.at(1).length}  size ${b.hi.map((x, k) => (x - b.lo[k]).toFixed(2)).join(' x ')}`);
    }
  });
  const fb = E.bounds(made.final);
  console.log(`${craft.id.padEnd(9)} ${String(made.steps.length).padStart(2)} steps, ${String(motions).padStart(2)} motions, ${String(made.final.length).padStart(3)} faces, finished ${fb.hi.map((x, k) => (x - fb.lo[k]).toFixed(1)).join(' x ')} in`);
}
console.log(bad ? `${bad} problems in ${checks} checks` : `all ${checks} checks pass`);
process.exit(bad ? 1 : 0);
