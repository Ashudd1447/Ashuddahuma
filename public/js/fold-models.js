/* طَيُّ الْوَرَقِ: the eleven crafts, easiest first (the father's yes to the list,
   2026-12-13). The first three take letter paper as it is and he can make them
   alone; from the fourth a grown-up first makes a square from letter paper (the
   steps marked adult), and sits beside him. Every line is Claude's draft, in
   Fusha with its Egyptian twin (the dialect rule), recorded as
   fold-<craft>-<n> (+ -masri).

   Points: W(x, y) is a place on the table in inches, x to the right and y up the
   screen as the child sees it, the sheet's middle at (0, 0); P(u, v) a point of
   the paper, from its lower left corner. Letter paper lies upright (8.5 by 11);
   a square stands as a diamond, its corner P(0, 0) toward the child. */
(function () {
  'use strict';
  const E = typeof module !== 'undefined' ? require('./fold-engine.js') : window.foldEngine;
  const W = (x, y) => ({ w: [x, y] });
  const P = (u, v) => ({ p: [u, v] });
  const LW = 8.5, LH = 11, S = 8.5;
  const a = S / Math.SQRT2;            /* half the diamond's diagonal */
  const deg = Math.PI / 180;
  /* the paper's own regions, for folds that take one layer only */
  const region = (fn) => (f) => { const [u, v] = E.uvMid(f); return fn(u, v); };

  /* Standing a flat model up to face the child: turn it about the left-right
     line so that its top (far side) rises, and rest it on the table */
  const standUp = (s, angle = 90) => s.rigid({ d: [1, 0, 0], angle, settle: true });

  /* Shapes that are not one fold: the open cup, the open hat, the fan */
  function bulge(s, opts) {
    const { front, depth, width, from, to, axis = 'z' } = opts;
    s.shape((f, Pts) => {
      const sign = front(f) ? 1 : -1;
      return Pts.map((p) => {
        const w = Math.max(0, 1 - (p[0] / width) ** 2);
        const g = Math.min(1, Math.max(0, (p[1] - from) / (to - from)));
        const k = depth * w * g * g * (3 - 2 * g) * sign;
        return axis === 'z' ? [p[0], p[1], p[2] + k] : [p[0], p[1] + k, p[2]];
      });
    });
  }

  /* The square, made by a grown-up from letter paper: the corner down to the
     side, the strip under it cut off, opened. It ends as the diamond every
     square craft starts from. */
  function square(s) {
    s.step({ adult: true, line: 'fold-square-1', text: 'لِلْكَبِيرِ: اِطْوِ الزَّاوِيَةَ إِلَى الْجَنْبِ', masri: 'للكبير: اطوي الطرف لحد الجنب' }, (s) => {
      s.fold({ to: [P(0, LH), P(LW, LH - LW)], dots: [] });
    });
    s.step({ adult: true, line: 'fold-square-2', text: 'قُصَّ الشَّرِيطَ الَّذِي تَحْتُ', masri: 'قص الحتة اللي تحت', cut: [W(-4.25, LH - LW - 5.5), W(4.25, LH - LW - 5.5)] }, (s) => {
      s.cut(W(-5, LH - LW - 5.5), W(5, LH - LW - 5.5));
      s.remove(region((u, v) => v < LH - LW), [0, 0, 9]);
    });
    s.step({ adult: true, line: 'fold-square-3', text: 'اِفْتَحْهَا: صَارَتْ مُرَبَّعًا', masri: 'افتحها: بقت مربع' }, (s) => {
      s.unfold(s.lastFold);
      /* to the middle of the table, turned as a diamond, its uncut corner toward the child */
      const b = E.bounds(s.faces);
      s.rigid({ o: [b.mid[0], 0, b.mid[2]], d: [0, 1, 0], angle: 45, move: [-b.mid[0], 0, -b.mid[2]] });
      s.replace(E.sheet(S, S, -45));
    });
  }

  const CRAFTS = [
    {
      id: 'card', name: 'بِطَاقَة', paper: 'letter', alone: true,
      build(s) {
        let h;
        s.step({ text: 'ضَعِ الزَّاوِيَةَ عَلَى الزَّاوِيَةِ', masri: 'حط الطرف على الطرف' }, (s) => {
          h = s.fold({ to: [P(0, 0), P(0, LH)], dots: [[P(LW, 0), P(LW, LH)]] });
        });
        s.step({ text: 'اِضْغَطْ عَلَى الطَّيَّةِ بِإِصْبَعِكَ', masri: 'اضغط على التنية بصباعك' }, (s) => {
          s.press(W(-4.25, 0), W(4.25, 0));
        });
        s.step({ text: 'اِفْتَحْهَا قَلِيلًا، وَاجْعَلْهَا تَقِفُ', masri: 'افتحها شوية وخليها تقف' }, (s) => {
          s.unfold(h, 70 / 180);
          s.rigid({ d: [1, 0, 0], angle: -125, settle: true });
        });
      },
      view: { tilt: 20, spin: 38 },
    },
    {
      id: 'house', name: 'بَيْت', paper: 'letter', alone: true,
      build(s) {
        s.step({ text: 'اِطْوِ الْوَرَقَةَ مِنْ فَوْقُ إِلَى تَحْتُ: الزَّاوِيَةُ عَلَى الزَّاوِيَةِ', masri: 'اطوي الورقة من فوق لتحت، الطرف على الطرف' }, (s) => {
          s.fold({ to: [P(0, LH), P(0, 0)], dots: [[P(LW, LH), P(LW, 0)]] });
        });
        s.step({ text: 'اِطْوِهَا مِنَ الْجَنْبِ إِلَى الْجَنْبِ، ثُمَّ افْتَحْهَا: صَارَ فِي الْوَسَطِ خَطٌّ', masri: 'اطويها من الجنب للجنب وافتحها: بقى فيه خط في النص' }, (s) => {
          const h = s.fold({ to: [W(4.25, -5.5), W(-4.25, -5.5)], dots: [[W(4.25, 0), W(-4.25, 0)]] });
          s.unfold(h);
        });
        s.step({ text: 'أَنْزِلِ الزَّاوِيَةَ إِلَى الْخَطِّ', masri: 'نزّل الطرف لحد الخط' }, (s) => {
          s.fold({ to: [W(4.25, 0), W(0, -4.25)] });
        });
        s.step({ text: 'أَنْزِلِ الزَّاوِيَةَ الْأُخْرَى إِلَى الْخَطِّ', masri: 'ونزّل الطرف التاني لحد الخط' }, (s) => {
          s.fold({ to: [W(-4.25, 0), W(0, -4.25)] });
        });
      },
      show: (s) => standUp(s),
    },
    {
      id: 'fan', name: 'مِرْوَحَة', paper: 'letter', alone: true,
      build(s) {
        const p = LH / 6, y = (k) => -5.5 + k * p;
        s.step({ text: 'اِطْوِ شَرِيطًا صَغِيرًا مِنْ تَحْتُ', masri: 'اطوي حتة صغيرة من تحت' }, (s) => {
          s.fold({ to: [W(-4.25, y(0)), W(-4.25, y(2))], dots: [[W(4.25, y(0)), W(4.25, y(2))]] });
        });
        s.step({ text: 'اِقْلِبِ الْوَرَقَةَ، وَاطْوِ الشَّرِيطَ مَرَّةً أُخْرَى', masri: 'اقلب الورقة واطوي تاني' }, (s) => {
          s.turn();
          s.fold({ to: [W(-4.25, y(1)), W(-4.25, y(3))] });
        });
        s.step({ text: 'اِقْلِبْ وَاطْوِ، اِقْلِبْ وَاطْوِ، حَتَّى آخِرِ الْوَرَقَةِ', masri: 'اقلب واطوي، اقلب واطوي، لحد آخر الورقة' }, (s) => {
          for (let k = 2; k <= 4; k++) {
            s.turn();
            s.fold({ to: [W(-4.25, y(k)), W(-4.25, y(k + 2))] });
          }
        });
        s.step({ text: 'أَمْسِكْ طَرَفًا بِيَدِكَ، وَافْتَحِ الطَّرَفَ الْآخَرَ: مِرْوَحَةٌ!', masri: 'امسك طرف بإيدك وافتح الطرف التاني: مروحة!' }, (s) => {
          /* the six strips spread from one end held together, standing up */
          const rib = (v) => Math.round(v / p);
          s.shape((f, Pts) => f.uv.map(([u, v]) => {
            const j = rib(v), phi = (-55 + j * (110 / 6)) * deg;
            const r = 0.7 + u * 0.95;
            const zig = (j % 2 ? 1 : -1) * (p / 2 + (0.3 - p / 2) * (u / LW));
            return [r * Math.sin(phi), 0.8 + r * Math.cos(phi), zig];
          }));
        });
      },
      view: { tilt: 10, spin: 0 },
    },
    {
      id: 'tulip', name: 'تُولِيب', paper: 'square',
      build(s) {
        square(s);
        s.step({ text: 'اِطْوِ الْمُرَبَّعَ: الزَّاوِيَةُ عَلَى الزَّاوِيَةِ، فَيَصِيرُ مُثَلَّثًا', masri: 'اطوي المربع، الطرف على الطرف، يبقى مثلث' }, (s) => {
          s.fold({ to: [W(0, a), W(0, -a)] });
        });
        s.step({ text: 'اِرْفَعْ هَذِهِ الزَّاوِيَةَ إِلَى فَوْقُ', masri: 'ارفع الطرف ده لفوق' }, (s) => {
          s.fold({ line: [W(0, -a), W(0.5 * a, 0)], side: W(a, 0) });
        });
        s.step({ text: 'وَارْفَعِ الزَّاوِيَةَ الْأُخْرَى', masri: 'وارفع الطرف التاني' }, (s) => {
          s.fold({ line: [W(0, -a), W(-0.5 * a, 0)], side: W(-a, 0) });
        });
        s.step({ text: 'اِقْلِبْهَا: زَهْرَةُ تُولِيبٍ!', masri: 'اقلبها: وردة توليب!' }, (s) => { s.turn(); });
      },
      show: (s) => standUp(s),
    },
    {
      id: 'sailboat', name: 'مَرْكَبٌ شِرَاعِيٌّ', paper: 'square',
      build(s) {
        square(s);
        s.step({ text: 'اِطْوِ الْمُرَبَّعَ مِنْ تَحْتُ إِلَى فَوْقُ: الزَّاوِيَةُ عَلَى الزَّاوِيَةِ', masri: 'اطوي المربع من تحت لفوق، الطرف على الطرف' }, (s) => {
          s.fold({ to: [W(0, -a), W(0, a)] });
        });
        const h = 0.22 * a;
        s.step({ text: 'اِطْوِ شَرِيطًا مِنْ تَحْتُ: هَذَا الْمَرْكَبُ، وَفَوْقَهُ الشِّرَاعُ', masri: 'اطوي حتة من تحت: دي المركب وفوقها الشراع' }, (s) => {
          s.fold({ to: [W(0, 0), W(0, 2 * h)], dots: [[W(-a, 0), W(-a, 2 * h)], [W(a, 0), W(a, 2 * h)]] });
        });
      },
      show: (s) => standUp(s),
    },
    {
      id: 'cat', name: 'قِطَّة', paper: 'square',
      build(s) {
        square(s);
        let right, left;
        s.step({ text: 'اِطْوِ الْمُرَبَّعَ مِنْ تَحْتُ إِلَى فَوْقُ: الزَّاوِيَةُ عَلَى الزَّاوِيَةِ', masri: 'اطوي المربع من تحت لفوق، الطرف على الطرف' }, (s) => {
          s.fold({ to: [W(0, -a), W(0, a)] });
        });
        s.step({ text: 'اِرْفَعِ الزَّاوِيَتَيْنِ إِلَى الزَّاوِيَةِ الَّتِي فَوْقُ', masri: 'ارفع الطرفين لحد الطرف اللي فوق' }, (s) => {
          right = s.fold({ to: [W(a, 0), W(0, a)] });
          left = s.fold({ to: [W(-a, 0), W(0, a)] });
        });
        /* each flap's tip turned out and up: the ears */
        s.step({ text: 'اِطْوِ الطَّرَفَيْنِ إِلَى الْخَارِجِ: أُذُنَانِ', masri: 'اطوي الطرفين لبرّه: ودنين' }, (s) => {
          s.fold({ line: [W(0.02 * a, 0.25 * a), W(0.1875 * a, 0.8125 * a)], side: W(0.05 * a, 0.95 * a), sel: E.member(right) });
          s.fold({ line: [W(-0.02 * a, 0.25 * a), W(-0.1875 * a, 0.8125 * a)], side: W(-0.05 * a, 0.95 * a), sel: E.member(left) });
        });
        s.step({ text: 'اِطْوِ الرَّأْسَ إِلَى الْخَلْفِ', masri: 'اطوي الراس لورا' }, (s) => {
          const ears = (f) => E.member(right)(f) || E.member(left)(f);
          s.fold({ to: [W(0, a), W(0, 0.44 * a)], kind: 'mountain', sel: (f) => !ears(f) });
        });
        s.step({ text: 'اِقْلِبْهَا: قِطَّةٌ!', masri: 'اقلبها: قطة!' }, (s) => { s.turn(); });
      },
      show: (s) => standUp(s),
    },
    {
      id: 'cup', name: 'كُوب', paper: 'square',
      build(s) {
        square(s);
        s.step({ text: 'اِطْوِ الْمُرَبَّعَ مِنْ تَحْتُ إِلَى فَوْقُ: الزَّاوِيَةُ عَلَى الزَّاوِيَةِ', masri: 'اطوي المربع من تحت لفوق، الطرف على الطرف' }, (s) => {
          s.fold({ to: [W(0, -a), W(0, a)] });
        });
        const k = 0.17157 * a, top = 0.58579 * a;
        s.step({ text: 'اِطْوِ هَذِهِ الزَّاوِيَةَ حَتَّى تَلْمِسَ الْجَنْبَ الْآخَرَ', masri: 'اطوي الطرف ده لحد ما يلمس الجنب التاني' }, (s) => {
          s.fold({ line: [W(k, 0), W(0.41421 * a, top)], side: W(a, 0) });
        });
        s.step({ text: 'وَاطْوِ الزَّاوِيَةَ الْأُخْرَى إِلَى الْجَنْبِ الْآخَرِ', masri: 'واطوي الطرف التاني للجنب التاني' }, (s) => {
          s.fold({ line: [W(-k, 0), W(-0.41421 * a, top)], side: W(-a, 0) });
        });
        s.step({ text: 'أَنْزِلْ وَرَقَةً وَاحِدَةً مِنْ فَوْقُ إِلَى الْأَمَامِ', masri: 'نزّل ورقة واحدة من فوق لقدام' }, (s) => {
          s.fold({ to: [W(0, a), W(0, 2 * top - a)], sel: region((u, v) => u + v < S) });
        });
        s.step({ text: 'اِقْلِبْهَا، وَأَنْزِلِ الْوَرَقَةَ الْأُخْرَى', masri: 'اقلبها ونزّل الورقة التانية' }, (s) => {
          s.turn();
          s.fold({ to: [W(0, a), W(0, 2 * top - a)], sel: region((u, v) => u + v > S) });
        });
        s.step({ text: 'اِفْتَحِ الْكُوبَ مِنْ فَوْقُ', masri: 'افتح الكوباية من فوق' }, (s) => {
          standUp(s);
          const lines = [];
          for (let i = -4; i <= 4; i++) lines.push([W(i * 0.1 * a, -9), W(i * 0.1 * a, 9)]);
          s.refine(lines);
          const mid = E.bounds(s.faces).mid[2];
          const hi = E.bounds(s.faces).hi[1];
          bulge(s, { front: (f) => E.centroid(f)[2] > mid, depth: 0.7, width: 0.42 * a, from: hi * 0.15, to: hi });
        });
      },
    },
    {
      id: 'whale', name: 'حُوت', paper: 'square',
      build(s) {
        square(s);
        s.step({ text: 'اِطْوِ الْمُرَبَّعَ: الزَّاوِيَةُ عَلَى الزَّاوِيَةِ، ثُمَّ افْتَحْهُ', masri: 'اطوي المربع، الطرف على الطرف، وافتحه' }, (s) => {
          const h = s.fold({ to: [W(0, a), W(0, -a)] });
          s.unfold(h);
        });
        s.step({ text: 'اِطْوِ الْحَافَّةَ إِلَى الْخَطِّ', masri: 'اطوي الحافة لحد الخط' }, (s) => {
          s.fold({ line: [W(-a, 0), W(0.41421 * a, 0.58579 * a)], side: W(0, a) });
        });
        s.step({ text: 'وَاطْوِ الْحَافَّةَ الْأُخْرَى إِلَى الْخَطِّ', masri: 'واطوي الحافة التانية لحد الخط' }, (s) => {
          s.fold({ line: [W(-a, 0), W(0.41421 * a, -0.58579 * a)], side: W(0, -a) });
        });
        s.step({ text: 'اِطْوِ الطَّرَفَ الْعَرِيضَ قَلِيلًا: رَأْسُ الْحُوتِ', masri: 'اطوي الطرف العريض شوية: راس الحوت' }, (s) => {
          s.fold({ to: [W(a, 0), W(0.1 * a, 0)] });
        });
        s.step({ text: 'اِطْوِهَا نِصْفَيْنِ مِنْ تَحْتُ إِلَى فَوْقُ', masri: 'اطويها نصين من تحت لفوق' }, (s) => {
          s.fold({ to: [W(0.2 * a, -0.5 * a), W(0.2 * a, 0.5 * a)] });
        });
        s.step({ text: 'اِرْفَعِ الذَّيْلَ إِلَى فَوْقُ', masri: 'ارفع الديل لفوق' }, (s) => {
          const o = [-0.4 * a, 0], d = [Math.cos(150 * deg), Math.sin(150 * deg)];
          s.fold({ line: [W(o[0], o[1]), W(o[0] + d[0] * 2, o[1] + d[1] * 2)], side: W(-0.95 * a, 0.02) });
        });
      },
      show: (s) => standUp(s),
    },
    {
      id: 'envelope', name: 'ظَرْف', paper: 'square',
      build(s) {
        square(s);
        s.step({ text: 'اِطْوِ الْمُرَبَّعَ مِنْ فَوْقُ إِلَى تَحْتُ، ثُمَّ افْتَحْهُ', masri: 'اطوي المربع من فوق لتحت وافتحه' }, (s) => {
          const h = s.fold({ to: [W(0, a), W(0, -a)] });
          s.unfold(h);
        });
        s.step({ text: 'اِطْوِهِ مِنَ الْجَنْبِ إِلَى الْجَنْبِ، ثُمَّ افْتَحْهُ', masri: 'اطويه من الجنب للجنب وافتحه' }, (s) => {
          const h = s.fold({ to: [W(a, 0), W(-a, 0)] });
          s.unfold(h);
        });
        s.step({ text: 'اِطْوِ هَذِهِ الزَّاوِيَةَ إِلَى الْوَسَطِ', masri: 'اطوي الطرف ده للنص' }, (s) => {
          s.fold({ to: [W(-a, 0), W(0, 0)] });
        });
        s.step({ text: 'اِطْوِ الزَّاوِيَةَ الْأُخْرَى إِلَى الْوَسَطِ', masri: 'واطوي الطرف التاني للنص' }, (s) => {
          s.fold({ to: [W(a, 0), W(0, 0)] });
        });
        s.step({ text: 'اِرْفَعِ الزَّاوِيَةَ الَّتِي تَحْتُ إِلَى فَوْقِ الْوَسَطِ', masri: 'ارفع الطرف اللي تحت لفوق النص' }, (s) => {
          s.fold({ to: [W(0, -a), W(0, 0.12 * a)] });
        });
        s.step({ text: 'أَنْزِلِ الزَّاوِيَةَ الَّتِي فَوْقُ: صَارَ ظَرْفًا', masri: 'نزّل الطرف اللي فوق: بقى ظرف' }, (s) => {
          s.fold({ to: [W(0, a), W(0, -0.2 * a)] });
        });
      },
      show: (s) => standUp(s, 70),
    },
    {
      id: 'hat', name: 'قُبَّعَة', paper: 'letter',
      build(s) {
        s.step({ text: 'اِطْوِ الْوَرَقَةَ مِنْ فَوْقُ إِلَى تَحْتُ: الزَّاوِيَةُ عَلَى الزَّاوِيَةِ', masri: 'اطوي الورقة من فوق لتحت، الطرف على الطرف' }, (s) => {
          s.fold({ to: [P(0, LH), P(0, 0)], dots: [[P(LW, LH), P(LW, 0)]] });
        });
        s.step({ text: 'اِطْوِهَا مِنَ الْجَنْبِ إِلَى الْجَنْبِ، ثُمَّ افْتَحْهَا', masri: 'اطويها من الجنب للجنب وافتحها' }, (s) => {
          const h = s.fold({ to: [W(4.25, -5.5), W(-4.25, -5.5)], dots: [[W(4.25, 0), W(-4.25, 0)]] });
          s.unfold(h);
        });
        s.step({ text: 'أَنْزِلِ الزَّاوِيَةَ إِلَى الْخَطِّ', masri: 'نزّل الطرف لحد الخط' }, (s) => {
          s.fold({ to: [W(4.25, 0), W(0, -4.25)] });
        });
        s.step({ text: 'أَنْزِلِ الزَّاوِيَةَ الْأُخْرَى إِلَى الْخَطِّ', masri: 'ونزّل الطرف التاني لحد الخط' }, (s) => {
          s.fold({ to: [W(-4.25, 0), W(0, -4.25)] });
        });
        s.step({ text: 'اِرْفَعِ الشَّرِيطَ الَّذِي تَحْتُ، وَرَقَةً وَاحِدَةً', masri: 'ارفع الحتة اللي تحت، ورقة واحدة' }, (s) => {
          s.fold({ to: [W(0, -5.5), W(0, -3)], sel: region((u, v) => v > LH / 2), dots: [[W(-4.25, -5.5), W(-4.25, -3)], [W(4.25, -5.5), W(4.25, -3)]] });
        });
        s.step({ text: 'اِقْلِبْهَا، وَارْفَعِ الشَّرِيطَ الْآخَرَ', masri: 'اقلبها وارفع الحتة التانية' }, (s) => {
          s.turn();
          s.fold({ to: [W(0, -5.5), W(0, -3)], sel: region((u, v) => v < LH / 2), dots: [[W(-4.25, -5.5), W(-4.25, -3)], [W(4.25, -5.5), W(4.25, -3)]] });
        });
        s.step({ text: 'اِفْتَحْهَا مِنْ تَحْتُ، وَالْبَسْهَا!', masri: 'افتحها من تحت والبسها!' }, (s) => {
          standUp(s);
          const lines = [];
          for (let i = -7; i <= 7; i++) lines.push([W(i * 0.55, -9), W(i * 0.55, 9)]);
          s.refine(lines);
          const b = E.bounds(s.faces);
          bulge(s, { front: region((u, v) => v > LH / 2), depth: 1.9, width: 4.3, from: b.hi[1], to: b.lo[1] });
        });
      },
      view: { tilt: 18 },
    },
    {
      id: 'plane', name: 'طَائِرَة', paper: 'letter',
      build(s) {
        let wingA, wingB;
        s.step({ text: 'اِطْوِ الْوَرَقَةَ مِنَ الْجَنْبِ إِلَى الْجَنْبِ، ثُمَّ افْتَحْهَا', masri: 'اطوي الورقة من الجنب للجنب وافتحها' }, (s) => {
          const h = s.fold({ to: [P(LW, 0), P(0, 0)], dots: [[P(LW, LH), P(0, LH)]] });
          s.unfold(h);
        });
        s.step({ text: 'أَنْزِلِ الزَّاوِيَتَيْنِ إِلَى الْخَطِّ', masri: 'نزّل الطرفين لحد الخط' }, (s) => {
          s.fold({ to: [W(4.25, 5.5), W(0, 1.25)] });
          s.fold({ to: [W(-4.25, 5.5), W(0, 1.25)] });
        });
        const edge = 5.5 - 4.25 / Math.tan(22.5 * deg);
        s.step({ text: 'اِطْوِ الْحَافَّتَيْنِ إِلَى الْخَطِّ مَرَّةً أُخْرَى', masri: 'اطوي الحافتين لحد الخط تاني' }, (s) => {
          s.fold({ line: [W(0, 5.5), W(4.25, edge)], side: W(4.25, 0) });
          s.fold({ line: [W(0, 5.5), W(-4.25, edge)], side: W(-4.25, 0) });
        });
        s.step({ text: 'اِطْوِهَا نِصْفَيْنِ', masri: 'اطويها نصين' }, (s) => {
          s.fold({ to: [W(1, -5.5), W(-1, -5.5)] });
        });
        s.step({ text: 'اِطْوِ جَنَاحًا إِلَى تَحْتُ', masri: 'اطوي جناح لتحت' }, (s) => {
          wingA = s.fold({ to: [W(-3.2, -5.5), W(1.2, -5.5)], sel: region((u) => u > LW / 2) });
        });
        s.step({ text: 'اِقْلِبْهَا، وَاطْوِ الْجَنَاحَ الْآخَرَ', masri: 'اقلبها واطوي الجناح التاني' }, (s) => {
          s.turn();
          wingB = s.fold({ to: [W(3.2, -5.5), W(-1.2, -5.5)], sel: region((u) => u < LW / 2) });
        });
        s.step({ text: 'اِفْتَحِ الْجَنَاحَيْنِ، وَأَطْلِقْهَا!', masri: 'افتح الجناحين وطيّرها!' }, (s) => {
          s.rigid({ o: [0, 0, 0], d: [0, 0, 1], angle: 90, settle: true, move: [0, 2, 0] });
          s.unfold(wingB, 0.5);
          s.unfold(wingA, 0.5);
        });
      },
      view: { tilt: 16, spin: 62 },
    },
  ];

  /* Every craft built once: its steps, each a list of motions over faces */
  function build(craft) {
    const start = craft.paper === 'square' ? E.sheet(LW, LH) : E.sheet(LW, LH);
    const s = E.builder(start);
    const fold = s.fold;
    s.fold = (o) => (s.lastFold = fold(o));
    craft.build(s);
    const made = s.done();
    if (craft.show) {
      const t = E.builder(made.final);
      t.step({ show: true }, (t) => craft.show(t));
      const shown = t.done();
      made.show = shown.steps[0];
      made.final = shown.final;
    }
    made.steps.forEach((st, i) => { if (!st.line) st.line = `fold-${craft.id}-${i + 1 - made.steps.filter((x, j) => j < i && x.adult).length}`; });
    return made;
  }

  const api = { CRAFTS, build, sizes: { LW, LH, S, a } };
  if (typeof module !== 'undefined') module.exports = api;
  else window.foldModels = api;
})();
