/* طَيُّ الْوَرَقِ: the stage. The paper is drawn in 3D (WebGL) as white paper,
   the white of the family's own (the father, 2026-12-13: the child must never
   take a color on the screen for the paper's color); the guides are drawn
   flat over it on a second canvas: the fold line dashed, a gold dot on the
   corner that moves and a gold ring where it lands, the dot's way as an arrow,
   a finger pressing the crease, a dashed line and scissors where a grown-up
   cuts. Only the part about to fold glows, and the glow fades once it is
   down. A finger or the mouse turns the view all the way round. */
(function () {
  'use strict';
  const E = window.foldEngine;

  /* 4 by 4 matrices, column-major as WebGL takes them */
  const perspective = (fov, aspect, near, far) => {
    const f = 1 / Math.tan(fov / 2), nf = 1 / (near - far);
    return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
  };
  const lookAt = (eye, at, up) => {
    const z = E.unit(E.sub(eye, at)), x = E.unit(E.cross(up, z)), y = E.cross(z, x);
    return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -E.dot(x, eye), -E.dot(y, eye), -E.dot(z, eye), 1];
  };
  const mult = (a, b) => {
    const o = new Array(16).fill(0);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
    return o;
  };

  const VS = `attribute vec3 aPos; attribute vec3 aNrm; attribute float aTint;
    uniform mat4 uVP; varying vec3 vN; varying float vT;
    void main(){ vN = aNrm; vT = aTint; gl_Position = uVP * vec4(aPos, 1.0); }`;
  const FS = `precision mediump float; varying vec3 vN; varying float vT;
    uniform vec3 uGlow; uniform vec3 uEyeDir;
    void main(){
      vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
      vec3 k = normalize(vec3(-0.42, 1.0, 0.62)), f = normalize(vec3(0.7, 0.35, -0.45));
      float light = 0.84 + 0.13 * max(dot(n, k), 0.0) + 0.05 * max(dot(n, f), 0.0) + 0.04 * max(n.y, 0.0);
      float rim = pow(1.0 - abs(dot(n, uEyeDir)), 3.0) * 0.08;
      vec3 c = vec3(0.992, 0.987, 0.972) * (light - rim);
      c = mix(c, uGlow, vT);
      gl_FragColor = vec4(min(c, vec3(1.0)), 1.0);
    }`;
  const LVS = `attribute vec3 aPos; uniform mat4 uVP; void main(){ gl_Position = uVP * vec4(aPos, 1.0); }`;
  const LFS = `precision mediump float; uniform vec4 uColor; void main(){ gl_FragColor = uColor; }`;
  const SVS = `attribute vec2 aXY; uniform mat4 uVP; uniform vec3 uMid; uniform vec2 uSize; varying vec2 vUV;
    void main(){ vUV = aXY; gl_Position = uVP * vec4(uMid.x + aXY.x * uSize.x, 0.0, uMid.z + aXY.y * uSize.y, 1.0); }`;
  const SFS = `precision mediump float; varying vec2 vUV; uniform float uA;
    void main(){ float r = length(vUV); float a = uA * pow(max(0.0, 1.0 - r), 1.6); gl_FragColor = vec4(0.16, 0.12, 0.08, a); }`;

  function program(gl, vs, fs) {
    const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram();
    gl.attachShader(p, make(gl.VERTEX_SHADER, vs)); gl.attachShader(p, make(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }

  function view(stage, opts = {}) {
    const glCanvas = document.createElement('canvas');
    glCanvas.className = 'fold-gl';
    const ink = document.createElement('canvas');
    ink.className = 'fold-ink';
    stage.append(glCanvas, ink);
    const gl = glCanvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: !!opts.keep });
    if (!gl) throw new Error('no webgl');
    const paperP = program(gl, VS, FS), lineP = program(gl, LVS, LFS), shadowP = program(gl, SVS, SFS);
    const buf = gl.createBuffer(), lbuf = gl.createBuffer(), sbuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, sbuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const c2 = ink.getContext('2d');

    /* the camera turns about the model: spin round it, tilt over it */
    const cam = { spin: 0, tilt: 52, dist: 30, mid: [0, 0, 0], goal: { spin: 0, tilt: 52, dist: 30, mid: [0, 0, 0] }, user: false };
    let W = 1, H = 1, dpr = 1, VP = null, eye = [0, 0, 1];

    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const r = stage.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      for (const c of [glCanvas, ink]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    }
    size();

    /* a drag turns the view; let go and it stays where it was left */
    let drag = null;
    glCanvas.style.touchAction = ink.style.touchAction = 'none';
    const target = opts.interactive === false ? null : ink;
    if (target) {
      target.addEventListener('pointerdown', (e) => {
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, spin: cam.goal.spin, tilt: cam.goal.tilt };
        target.setPointerCapture(e.pointerId);
        cam.user = true;
        if (opts.onTouch) opts.onTouch();
      });
      target.addEventListener('pointermove', (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        cam.goal.spin = drag.spin - ((e.clientX - drag.x) / Math.min(W, 600)) * 200;
        cam.goal.tilt = Math.max(-70, Math.min(88, drag.tilt + ((e.clientY - drag.y) / Math.min(H, 600)) * 140));
        cam.spin = cam.goal.spin; cam.tilt = cam.goal.tilt;
      });
      const up = (e) => { if (drag && e.pointerId === drag.id) drag = null; };
      target.addEventListener('pointerup', up);
      target.addEventListener('pointercancel', up);
    }

    /* aim the camera at what a step shows: its middle, far enough for all of it */
    function aim(bounds, how = {}) {
      const g = cam.goal;
      const fov = 0.6, fit = Math.min(W / H, 1.25);
      g.dist = ((bounds.size * 0.55) / Math.tan(fov / 2) / Math.min(1, fit) + 2) * (how.scale || 1);
      /* room under the model (for a name and a button): look a little below it */
      g.mid = E.sub(bounds.mid, [0, (how.drop || 0) * bounds.size, 0]);
      if (how.tilt != null) g.tilt = how.tilt;
      if (how.spin != null) g.spin = how.spin;
      if (how.now) Object.assign(cam, { spin: g.spin, tilt: g.tilt, dist: g.dist, mid: g.mid.slice() });
    }
    function settle(dt) {
      const k = 1 - Math.exp(-dt * 5);
      const g = cam.goal;
      cam.spin += (g.spin - cam.spin) * k;
      cam.tilt += (g.tilt - cam.tilt) * k;
      cam.dist += (g.dist - cam.dist) * k;
      cam.mid = E.lerp3(cam.mid, g.mid, k);
    }

    function project(p) {
      const x = VP[0] * p[0] + VP[4] * p[1] + VP[8] * p[2] + VP[12];
      const y = VP[1] * p[0] + VP[5] * p[1] + VP[9] * p[2] + VP[13];
      const w = VP[3] * p[0] + VP[7] * p[1] + VP[11] * p[2] + VP[15];
      return [(x / w * 0.5 + 0.5) * W, (1 - (y / w * 0.5 + 0.5)) * H, w];
    }

    /* the paper: each face a fan of triangles with its own normal (Newell's way) */
    function drawPaper(faces, glow) {
      const data = [], lines = [];
      for (const f of faces) {
        const n = [0, 0, 0];
        for (let i = 0; i < f.P.length; i++) {
          const a = f.P[i], b = f.P[(i + 1) % f.P.length];
          n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]);
        }
        const N = E.unit(n), t = glow ? glow(f) : 0;
        for (let i = 1; i + 1 < f.P.length; i++) for (const p of [f.P[0], f.P[i], f.P[i + 1]]) data.push(p[0], p[1], p[2], N[0], N[1], N[2], t);
        for (let i = 0; i < f.P.length; i++) if (!f.soft[i]) { const a = f.P[i], b = f.P[(i + 1) % f.P.length]; lines.push(a[0], a[1], a[2], b[0], b[1], b[2]); }
      }
      gl.useProgram(paperP);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW);
      const loc = (n) => gl.getAttribLocation(paperP, n);
      gl.enableVertexAttribArray(loc('aPos')); gl.vertexAttribPointer(loc('aPos'), 3, gl.FLOAT, false, 28, 0);
      gl.enableVertexAttribArray(loc('aNrm')); gl.vertexAttribPointer(loc('aNrm'), 3, gl.FLOAT, false, 28, 12);
      gl.enableVertexAttribArray(loc('aTint')); gl.vertexAttribPointer(loc('aTint'), 1, gl.FLOAT, false, 28, 24);
      gl.uniformMatrix4fv(gl.getUniformLocation(paperP, 'uVP'), false, VP);
      gl.uniform3fv(gl.getUniformLocation(paperP, 'uGlow'), [1.0, 0.86, 0.5]);
      gl.uniform3fv(gl.getUniformLocation(paperP, 'uEyeDir'), E.unit(E.sub(eye, cam.mid)));
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.5, 2);
      gl.drawArrays(gl.TRIANGLES, 0, data.length / 7);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      for (const n of ['aPos', 'aNrm', 'aTint']) gl.disableVertexAttribArray(loc(n));
      /* the edges and creases, fine and grey, hidden where paper covers them */
      gl.useProgram(lineP);
      gl.bindBuffer(gl.ARRAY_BUFFER, lbuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(lines), gl.DYNAMIC_DRAW);
      const lp = gl.getAttribLocation(lineP, 'aPos');
      gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 3, gl.FLOAT, false, 12, 0);
      gl.uniformMatrix4fv(gl.getUniformLocation(lineP, 'uVP'), false, VP);
      gl.uniform4fv(gl.getUniformLocation(lineP, 'uColor'), [0.47, 0.44, 0.40, 0.75]);
      gl.lineWidth(1);
      gl.drawArrays(gl.LINES, 0, lines.length / 3);
      gl.disableVertexAttribArray(lp);
    }

    function drawShadow(faces) {
      const b = E.bounds(faces);
      gl.useProgram(shadowP);
      gl.bindBuffer(gl.ARRAY_BUFFER, sbuf);
      const p = gl.getAttribLocation(shadowP, 'aXY');
      gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 8, 0);
      gl.uniformMatrix4fv(gl.getUniformLocation(shadowP, 'uVP'), false, VP);
      gl.uniform3fv(gl.getUniformLocation(shadowP, 'uMid'), [b.mid[0], 0, b.mid[2]]);
      gl.uniform2fv(gl.getUniformLocation(shadowP, 'uSize'), [(b.hi[0] - b.lo[0]) * 0.75 + 1.2, (b.hi[2] - b.lo[2]) * 0.75 + 1.2]);
      const lift = Math.max(0, b.lo[1]);
      gl.uniform1f(gl.getUniformLocation(shadowP, 'uA'), (cam.tilt > 2 ? 0.2 : 0.06) / (1 + lift * 0.25));
      gl.depthMask(false);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.depthMask(true);
      gl.disableVertexAttribArray(p);
    }

    /* the guides, flat over the paper */
    const GOLD = '#E3A12F', TEAL = '#1C877D', INK = 'rgba(43,31,22,.9)';
    function dashed(pts, color, width, dash, alpha = 1) {
      c2.save();
      c2.globalAlpha = alpha;
      c2.strokeStyle = color; c2.lineWidth = width; c2.lineCap = 'round'; c2.setLineDash(dash);
      c2.beginPath();
      pts.forEach((p, i) => (i ? c2.lineTo(p[0], p[1]) : c2.moveTo(p[0], p[1])));
      c2.stroke();
      c2.restore();
    }
    function arrowHead(a, b, color, size, alpha = 1) {
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      c2.save();
      c2.globalAlpha = alpha;
      c2.fillStyle = color;
      c2.beginPath();
      c2.moveTo(b[0] + Math.cos(ang) * size * 0.4, b[1] + Math.sin(ang) * size * 0.4);
      c2.lineTo(b[0] + Math.cos(ang + 2.5) * size, b[1] + Math.sin(ang + 2.5) * size);
      c2.lineTo(b[0] + Math.cos(ang - 2.5) * size, b[1] + Math.sin(ang - 2.5) * size);
      c2.closePath();
      c2.fill();
      c2.restore();
    }
    function dot(p, r, alpha = 1) {
      c2.save();
      c2.globalAlpha = alpha;
      c2.shadowColor = 'rgba(80,50,10,.35)'; c2.shadowBlur = 6 * dpr / dpr;
      c2.fillStyle = GOLD; c2.strokeStyle = '#fff'; c2.lineWidth = 3;
      c2.beginPath(); c2.arc(p[0], p[1], r, 0, Math.PI * 2); c2.fill(); c2.stroke();
      c2.restore();
    }
    function ring(p, r, alpha = 1, pulse = 0) {
      c2.save();
      c2.globalAlpha = alpha;
      c2.strokeStyle = GOLD; c2.lineWidth = 3.5;
      c2.beginPath(); c2.arc(p[0], p[1], r * (1 + pulse * 0.25), 0, Math.PI * 2); c2.stroke();
      c2.globalAlpha = alpha * 0.25; c2.fillStyle = GOLD; c2.fill();
      c2.restore();
    }
    /* a finger, drawn plainly (a hand is allowed; no face anywhere), pressing */
    function finger(p, alpha = 1) {
      c2.save();
      c2.globalAlpha = alpha;
      c2.translate(p[0], p[1]);
      c2.rotate(-0.55);
      const w = 24;
      c2.shadowColor = 'rgba(60,35,15,.3)'; c2.shadowBlur = 8; c2.shadowOffsetY = 4;
      c2.fillStyle = '#EDC29A'; c2.strokeStyle = '#B9875E'; c2.lineWidth = 2;
      c2.beginPath();
      c2.moveTo(-w / 2, -86); c2.lineTo(-w / 2, -w / 2);
      c2.arc(0, -w / 2, w / 2, Math.PI, 0, true);
      c2.lineTo(w / 2, -86);
      c2.closePath();
      c2.fill();
      c2.shadowColor = 'transparent';
      c2.stroke();
      c2.fillStyle = 'rgba(255,240,225,.85)';
      c2.beginPath(); c2.ellipse(0, -w * 0.62, w * 0.3, w * 0.42, 0, 0, Math.PI * 2); c2.fill();
      c2.restore();
      c2.save();
      c2.globalAlpha = alpha * 0.5;
      c2.strokeStyle = '#fff'; c2.lineWidth = 2;
      c2.beginPath(); c2.arc(p[0], p[1], 7, 0, Math.PI * 2); c2.stroke();
      c2.restore();
    }
    function scissors(p, ang, alpha = 1) {
      c2.save();
      c2.globalAlpha = alpha;
      c2.translate(p[0], p[1]);
      c2.rotate(ang);
      c2.lineWidth = 3.5; c2.strokeStyle = '#3B4A5A'; c2.fillStyle = '#C9D3DC';
      for (const s of [1, -1]) {
        c2.save();
        c2.rotate(s * 0.28);
        c2.beginPath(); c2.moveTo(0, 0); c2.lineTo(34, -2 * s); c2.lineTo(34, 2 * s); c2.closePath(); c2.fill(); c2.stroke();
        c2.beginPath(); c2.ellipse(-16, 0, 10, 7, 0, 0, Math.PI * 2); c2.lineWidth = 5; c2.strokeStyle = '#E2574C'; c2.stroke();
        c2.restore();
      }
      c2.fillStyle = '#3B4A5A'; c2.beginPath(); c2.arc(0, 0, 3, 0, Math.PI * 2); c2.fill();
      c2.restore();
    }

    function guides(g) {
      c2.setTransform(dpr, 0, 0, dpr, 0, 0);
      c2.clearRect(0, 0, W, H);
      if (!g) return;
      const pr = (p) => project(p);
      if (g.line) {
        const a = pr(g.line[0]), b = pr(g.line[1]);
        dashed([a, b], g.cut ? '#3B4A5A' : TEAL, 3.5, [11, 9], g.lineAlpha ?? 1);
      }
      if (g.path && g.path.length > 1) {
        const pts = g.path.map(pr);
        dashed(pts.slice(0, -1), GOLD, 3, [2, 7], g.pathAlpha ?? 1);
        arrowHead(pts[pts.length - 3] || pts[0], pts[pts.length - 2], GOLD, 13, g.pathAlpha ?? 1);
      }
      if (g.ring) ring(pr(g.ring), 13, g.ringAlpha ?? 1, g.pulse || 0);
      for (const r of g.rings || []) ring(pr(r), 11, g.ringAlpha ?? 1, g.pulse || 0);
      for (const d of g.dots || []) dot(pr(d), 8, g.dotAlpha ?? 1);
      if (g.dot) dot(pr(g.dot), 10, g.dotAlpha ?? 1);
      if (g.finger) finger(pr(g.finger), g.fingerAlpha ?? 1);
      if (g.scissors) {
        const a = pr(g.scissors[0]), b = pr(g.scissors[1]);
        scissors(a, Math.atan2(b[1] - a[1], b[0] - a[0]), g.scissorsAlpha ?? 1);
      }
    }

    let last = performance.now();
    function frame(faces, g, glow) {
      const now = performance.now();
      settle(Math.min(0.1, (now - last) / 1000));
      last = now;
      if (glCanvas.width !== Math.round(W * dpr) || stage.getBoundingClientRect().width !== W) size();
      const sp = (cam.spin * Math.PI) / 180, tl = (cam.tilt * Math.PI) / 180;
      eye = E.add(cam.mid, [cam.dist * Math.cos(tl) * Math.sin(sp), cam.dist * Math.sin(tl), cam.dist * Math.cos(tl) * Math.cos(sp)]);
      const up = Math.abs(cam.tilt) > 87 ? [-Math.sin(sp), 0, -Math.cos(sp)] : [0, 1, 0];
      VP = mult(perspective(0.6, W / H, Math.max(0.5, cam.dist - 40), cam.dist + 40), lookAt(eye, cam.mid, up));
      gl.viewport(0, 0, glCanvas.width, glCanvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      if (faces.length) {
        if (cam.tilt > 0) drawShadow(faces);
        drawPaper(faces, glow);
      }
      guides(g);
    }

    addEventListener('resize', size);
    return { frame, aim, cam, size, canvas: glCanvas, ink, project: (p) => project(p), get user() { return cam.user; }, set user(v) { cam.user = v; } };
  }

  window.foldView = view;
})();
