/* رِحْلَةُ سَلَمَةَ: the letter card and the letter games (plan, sections 5 and 6).
   Each is drawn into a piece of the page it is given and tells its page
   when it is done; the page (journey.js) says the line of instruction,
   moves between them and keeps what is saved.

   - card: one letter's card, the father's script. The letter very large;
     his opening line, and the letter glows; then three panels, lit one
     after another as his lines reach them: the letter with its fatha, its
     damma, its kasra, each beside that line's word and its picture. Nothing
     is asked and nothing is praised. Then «دَوْرُكَ الْآنَ», and a tap on a
     panel says its line again. Until a line is recorded (card-<id>-0, -a,
     -u, -i) the card shows his words and plays what the site has: the
     letter's name, and the letter spoken with that vowel, then the word.
   - stretch: a letter that stretches a vowel, met with its name: بَ then
     بَا, each lit while it is said, and time to say it back.
   - quiz: a run of questions, one at a time: something is heard (a name, a
     sound, a word) and he touches it among three. A wrong one fades with
     the soft buzzer and he tries again at once; the right one turns gold,
     with the soft note. With a picture (which letter does this word begin
     with?) the word shows under it once he has answered.
   - slide: a word in pale ink and a circle on a track under it; drawn from
     right to left, each piece of the word lights as its own sound is said,
     then the whole word (the reading path's step, written again here).
   - aloud: a word he reads to the grown-up beside him, who taps one of two
     buttons: read alone, or with help.
   - song: a line of the names song, each letter lit from the song's own
     times while his father's voice sings it.

   The pace is the reading path's (the father, 2026-12-02): a thing is lit
   exactly while its own sound plays, no sound starts before the one before
   it has ended and a gap has passed, and an answer is held before the next
   screen.

   journeyLetters.questions makes each game's questions from the letters met
   (no page in it: tools/test-journey.js runs it in node too). */
'use strict';
(() => {
  const PACE = { SETTLE: 700, GAP: 500, REPEAT: 1300, AFTER: 500, HOLD: 1300, HOLD_WORD: 2000 };
  const SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const COLORS = ['#1c6dd0', '#e8590c', '#2f9e44', '#9c36b5', '#d6336c', '#0b7285', '#a61e4d'];
  const D = typeof JOURNEY_LETTERS !== 'undefined' ? { JOURNEY_LETTERS, JOURNEY_WORDS, journeyCard, journeySounds, journeyPiece } : require('./journey-data.js');
  const pieces = typeof wordPieces !== 'undefined' ? wordPieces : require('./word-pieces.js');
  const families = [...new Set(Object.values(D.JOURNEY_LETTERS).map((l) => l.family))];
  const colorOf = (letter) => COLORS[Math.max(0, families.indexOf((D.JOURNEY_LETTERS[letter] || {}).family)) % COLORS.length];
  const nameClip = (letter) => `name-${D.JOURNEY_LETTERS[letter].id}`;
  const familyOf = (letter) => D.JOURNEY_LETTERS[letter].family;
  const picOf = (pic) => `images/${pic}.webp`;

  /* ---------- the questions of each game ---------- */

  /* a small generator of numbers, the same for the same seed, so a stop asks in the same order every time it is
     opened the same number of times (and a test can know what it will ask) */
  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  const shuffle = (list, random) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const letterTile = (letter) => ({ text: letter, letter, kind: 'letter' });
  /* two letters unlike this one and unlike each other, of those he has met when there are enough, then of the place's */
  function unlike(letter, met, around, random) {
    const out = [];
    for (const pool of [shuffle(met, random), shuffle(around, random)]) for (const l of pool) {
      if (out.length < 2 && l !== letter && l !== 'ا' && familyOf(l) !== familyOf(letter) && !out.some((o) => familyOf(o) === familyOf(l))) out.push(l);
    }
    return out;
  }
  const question = (hear, tiles, right, key, random, more) => {
    const choices = shuffle(tiles, random);
    return Object.assign({ hear: [].concat(hear), choices, right: choices.findIndex((t) => t.text === right), key }, more);
  };

  const questions = {
    /* name it: hear a name, touch the letter among three unlike it */
    names({ fresh, met, around, random }) {
      const asks = fresh.length >= 3 ? shuffle(fresh, random) : fresh.length === 2 ? [...shuffle(fresh, random), ...shuffle(fresh, random)].slice(0, 3) : [fresh[0], fresh[0], fresh[0]];
      const old = met.filter((l) => !fresh.includes(l) && l !== 'ا');
      if (old.length) asks.push(old[Math.floor(random() * old.length)]);
      let last = '';
      return asks.map((letter) => {
        let others = unlike(letter, met, around, random);
        if (others.join('') === last) others = unlike(letter, met, around, random);      // the same letter asked again stands among other letters
        last = others.join('');
        return question(nameClip(letter), [letter, ...others].map(letterTile), letter, `n:${letter}`, random);
      });
    },
    /* look-alike: the same, among its dot-neighbors (ب ت ث); a pair takes a third letter unlike it. Only for
       letters that are neighbors: a group whose letters do not look alike (ك ل، م ن، ه و ي) has no such game. */
    look({ group, met, around, random }) {
      if (group.length < 2 || new Set(group.map(familyOf)).size > 1) return [];
      const asks = group.length >= 3 ? shuffle(group, random) : [...shuffle(group, random), group[Math.floor(random() * 2)]];
      return asks.map((letter) => {
        const tiles = group.length >= 3 ? group : [...group, unlike(letter, met, around, random)[0]];
        return question(nameClip(letter), tiles.map(letterTile), letter, `n:${letter}`, random);
      });
    },
    /* which sound: hear بُ, touch it among بَ بُ بِ */
    sounds({ fresh, random }) {
      const each = fresh.length === 1 ? 3 : fresh.length === 2 ? 2 : 1, asks = [];
      for (const letter of fresh) for (const s of shuffle(D.journeySounds(letter), random).slice(0, each)) asks.push(s);
      if (fresh.length >= 3) { const l = fresh[Math.floor(random() * fresh.length)], have = asks.filter((a) => a.letter === l).map((a) => a.vowel); asks.push(D.journeySounds(l).find((s) => !have.includes(s.vowel))); }
      return asks.map((s) => question(s.clip, D.journeySounds(s.letter).map((t) => ({ text: t.text, letter: t.letter, kind: 'sound' })), s.text, `s:${s.letter}:${s.vowel}`, random));
    },
    /* which letter does this word begin with? The words are his cards' own; `recorded` says which can be said */
    first({ fresh, group, met, around, random, recorded }) {
      const out = [];
      for (const letter of fresh) {
        const words = D.journeyCard(letter).parts.filter((p) => p.wordClip && p.pic && recorded(p.wordClip));
        for (const p of shuffle(words, random).slice(0, fresh.length === 1 ? 3 : 1)) {
          /* (a pair's third letter is one outside the pair: two letters of a pair may be unlike each other, as م and ن are) */
          const tiles = group.length >= 3 ? group : [letter, ...(group.length === 2 ? [group.find((l) => l !== letter), unlike(letter, met, around, random).find((l) => !group.includes(l))] : unlike(letter, met, around, random))];
          out.push(question(p.wordClip, tiles.map(letterTile), letter, `f:${letter}`, random, { pic: picOf(p.pic), word: p.alone, after: nameClip(letter) }));
        }
      }
      return out;
    },
    /* the warm-up: four quick questions on what he missed before and on what was asked longest ago, the letters
       that carry the place's reading more often. state: { miss, asked }; words: the words he has read so far. */
    warm({ met, heavy, words: every, state, random, around = [], count = 4, can = () => true }) {
      /* (a word is asked by voice, so only a word that can be said: can(word) says so) */
      const items = [], words = every.filter((w) => can(w));
      for (const letter of met) {
        if (letter === 'ا') continue;
        items.push({ key: `n:${letter}`, letter, type: 'name' });
        for (const s of D.journeySounds(letter)) items.push({ key: `s:${letter}:${s.vowel}`, letter, type: 'sound', s });
      }
      for (const word of words) items.push({ key: `w:${word}`, word, type: 'word' });
      const miss = state.miss || {}, asked = state.asked || {};
      const score = (it) => (miss[it.key] || 0) * 100 + (it.type === 'word' ? 6 : heavy.has(it.letter) ? 4 : 0) - (asked[it.key] || 0) * 0.01 + random();
      const ranked = items.map((it) => ({ it, v: score(it) })).sort((a, b) => b.v - a.v).map((x) => x.it);
      const picked = [];
      for (const it of ranked) {                                    // no letter twice, at most two words, while there is a choice
        if (picked.length >= count) break;
        if (it.type === 'word' ? picked.filter((p) => p.type === 'word').length >= 2 : picked.some((p) => p.letter === it.letter)) continue;
        picked.push(it);
      }
      for (const it of ranked) if (picked.length < count && !picked.includes(it)) picked.push(it);
      const lettersMet = met.filter((l) => l !== 'ا');
      return shuffle(picked, random).map((it) => {
        if (it.type === 'name') return question(nameClip(it.letter), [it.letter, ...unlike(it.letter, lettersMet, around, random)].map(letterTile), it.letter, it.key, random);
        if (it.type === 'sound') return question(it.s.clip, D.journeySounds(it.letter).map((t) => ({ text: t.text, letter: t.letter, kind: 'sound' })), it.s.text, it.key, random);
        const others = shuffle(words.filter((w) => w !== it.word), random).slice(0, 2);
        return question(D.JOURNEY_WORDS[it.word].clip, [it.word, ...others].map((w) => ({ text: w, kind: 'word' })), it.word, it.key, random);
      }).filter((q) => q.choices.length >= 2);
    },
    /* the car's gates of a card stop: five rows of three signs, names first and then sounds */
    gates({ fresh, group, met, around, random }) {
      const rows = [], names = fresh.length >= 2 ? shuffle(fresh, random).slice(0, 2) : [fresh[0], fresh[0]];
      names.forEach((letter, n) => {
        const tiles = group.length >= 3 && n > 0 ? group : [letter, ...unlike(letter, met, around, random)];
        rows.push(question(nameClip(letter), tiles.map(letterTile), letter, `n:${letter}`, random));
      });
      const said = [];
      for (let n = 0; n < 3; n++) {
        const letter = fresh[n % fresh.length], left = D.journeySounds(letter).filter((s) => !said.includes(s.clip));
        const s = left[Math.floor(random() * left.length)];
        said.push(s.clip);
        rows.push(question(s.clip, D.journeySounds(letter).map((t) => ({ text: t.text, letter: t.letter, kind: 'sound' })), s.text, `s:${letter}:${s.vowel}`, random));
      }
      return rows.map((q) => ({ ask: q.hear[0], signs: q.choices.map((c) => c.text), right: q.right, key: q.key }));
    },
    /* the gates of a reading stop, as its data gives them: a word or a syllable on each sign */
    wordGates(stop, random) {
      const clipOf = (text) => (D.JOURNEY_WORDS[text] ? D.JOURNEY_WORDS[text].clip : pieces.pieces(text).slice(-1)[0].clip);
      return stop.gates.map((row) => {
        const signs = shuffle(row.signs, random);
        return { ask: clipOf(row.ask), signs, right: signs.indexOf(row.ask), key: D.JOURNEY_WORDS[row.ask] ? `w:${row.ask}` : `y:${row.ask}` };
      });
    },
  };

  /* ---------- on the page ---------- */

  function create(env) {
    const { say, soft, buzz, pause, has } = env;
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
    /* a line of a card: his recording, or until it is made, what the site has, one after another. One voice at
       a time: a newer line (another panel tapped meanwhile) ends an older one where it stands, so the rest of
       the older one never cuts in. Answers whether it was said to its end. */
    let lineNo = 0;
    async function sayLine(clip, instead, alive) {
      const mine = ++lineNo;
      if (await has(clip)) {
        if (mine === lineNo && alive()) await say(clip);
        return mine === lineNo;
      }
      for (let i = 0; i < instead.length; i++) {
        if (!alive() || mine !== lineNo || !instead[i]) continue;
        if (i) await pause(280);
        if (alive() && mine === lineNo) await say(instead[i]);
      }
      return mine === lineNo;
    }
    const picture = (src, cls) => { const img = el('img', cls); img.src = src; img.alt = ''; img.draggable = false; return img; };

    /* ----- a letter's card ----- */
    function card(host, c, alive) {
      host.innerHTML = '';
      const root = el('div', 'jr-card');
      const big = el('button', 'jr-big', c.letter); big.type = 'button'; big.style.color = colorOf(c.letter);
      const caption = el('p', 'jr-caption');
      const panels = el('div', 'jr-panels');
      const turn = el('p', 'jr-turn', JOURNEY_LINES.turn.text); turn.hidden = true;
      const made = c.parts.map((p) => {
        const b = el('button', 'jr-panel'); b.type = 'button'; b.disabled = true;
        const snd = el('span', 'jr-sound', p.sound); snd.style.color = colorOf(c.letter);
        b.append(snd);
        if (p.pic) b.append(picture(picOf(p.pic), 'jr-pic'));
        b.append(el('span', 'jr-word', p.word));
        panels.append(b);
        return b;
      });
      root.append(big, caption, panels, turn);
      host.append(root);
      const instead = (p) => [p.said, p.wordClip];
      const light = async (i) => {
        made.forEach((b, k) => b.classList.toggle('jr-lit', k === i));
        made[i].classList.add('jr-open');
        caption.textContent = c.parts[i].line;
        const whole = await sayLine(c.parts[i].clip, instead(c.parts[i]), alive);
        if (alive() && whole) made[i].classList.remove('jr-lit');      // a newer line keeps its own panel lit
      };
      const done = (async () => {
        await pause(PACE.SETTLE);
        if (!alive()) return;
        caption.textContent = c.open.line;
        big.classList.add('jr-lit');
        await sayLine(c.open.clip, [c.name], alive);
        if (!alive()) return;
        big.classList.remove('jr-lit');
        for (let i = 0; i < c.parts.length; i++) {
          await pause(PACE.GAP);
          if (!alive()) return;
          await light(i);
          if (!alive()) return;
        }
        await pause(PACE.GAP);
        if (!alive()) return;
        /* his turn: the three sounds stand open, and a tap on one says its line again */
        caption.textContent = '';
        turn.hidden = false;
        made.forEach((b, i) => { b.disabled = false; b.onclick = () => { if (alive()) light(i); }; });
        big.onclick = () => { if (alive()) { lineNo += 1; made.forEach((b) => b.classList.remove('jr-lit')); say(c.name); } };      // the letter's name ends a panel's line
        await say(JOURNEY_LINES.turn.clip);
        if (!alive()) return;
        await pause(PACE.REPEAT * 2);
      })();
      return { done, again: null };
    }

    /* ----- a letter that stretches a vowel ----- */
    function stretch(host, data, alive) {
      host.innerHTML = '';
      const root = el('div', 'jr-stretch');
      const big = el('button', 'jr-big', data.letter); big.type = 'button'; big.style.color = colorOf(data.letter);
      const rows = el('div', 'jr-pairs');
      const tiles = [];
      for (const pair of data.pairs) {
        const row = el('div', 'jr-pair');
        pair.forEach((text, k) => {
          const b = el('button', 'jr-tile jr-soundtile', text); b.type = 'button'; b.disabled = true;
          const clip = pieces.pieces(text).slice(-1)[0].clip;
          tiles.push({ b, clip });
          row.append(b);
          if (!k) { const arrow = el('span', 'jr-then'); arrow.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H6M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'; row.append(arrow); }
        });
        rows.append(row);
      }
      root.append(big, rows);
      host.append(root);
      const hear = async (t) => { tiles.forEach((o) => o.b.classList.toggle('jr-lit', o === t)); const t0 = performance.now(); await say(t.clip); if (alive()) t.b.classList.remove('jr-lit'); return performance.now() - t0; };
      const done = (async () => {
        await pause(PACE.SETTLE);
        if (!alive()) return;
        big.classList.add('jr-lit');
        await say(nameClip(data.letter));
        if (!alive()) return;
        big.classList.remove('jr-lit');
        for (const t of tiles) {
          await pause(PACE.GAP);
          if (!alive()) return;
          t.b.classList.add('jr-open');
          const took = await hear(t);
          if (!alive()) return;
          await pause(PACE.REPEAT + Math.max(300, Math.min(took, 1500)));       // his turn to say it back
          if (!alive()) return;
        }
        tiles.forEach((t) => { t.b.disabled = false; t.b.onclick = () => { if (alive()) hear(t); }; });
        big.onclick = () => { if (alive()) say(nameClip(data.letter)); };
      })();
      return { done, again: null };
    }

    /* ----- questions, one at a time ----- */
    function quiz(host, list, alive, how = {}) {
      host.innerHTML = '';
      const root = el('div', 'jr-quiz');
      const top = el('div', 'jr-qtop');
      const shown = el('div', 'jr-shown'); shown.hidden = true;
      const hearB = el('button', 'jr-hear'); hearB.type = 'button'; hearB.innerHTML = SPEAKER; hearB.setAttribute('aria-label', 'اِسْتَمِعْ');
      top.append(shown, hearB);
      const box = el('div', 'jr-choices');
      const dots = el('div', 'jr-qdots');
      list.forEach(() => dots.append(el('i')));
      root.append(top, box, dots);
      host.append(root);
      const results = [];
      let at = -1, current = null;
      /* again: the question once more. hold: a question about to be said again is dropped (the line of
         instruction is being said first, and the question follows it). */
      const api = { done: null, again: () => { if (current) current.ask(); }, hold: () => { if (current) current.hold(); }, answer: () => (current ? current.right : null), at: () => at, count: list.length };
      api.done = (async () => {
        for (at = 0; at < list.length; at++) {
          const q = list[at];
          if (!alive()) return results;
          [...dots.children].forEach((d, k) => d.classList.toggle('jr-on', k === at));
          box.innerHTML = '';
          shown.hidden = !q.pic; shown.innerHTML = '';
          if (q.pic) { shown.append(picture(q.pic, 'jr-pic')); shown.append(el('span', 'jr-word jr-wait', q.word)); }
          let asking = Promise.resolve(), turn = 0, first = true, settled = null;
          const answered = new Promise((r) => { settled = r; });
          const ask = () => {
            const mine = ++turn;
            asking = (async () => { for (let i = 0; i < q.hear.length; i++) { if (mine !== turn || !alive()) return; if (i) await pause(250); await say(q.hear[i]); } })();
            return asking;
          };
          const tiles = q.choices.map((c, k) => {
            const b = el('button', `jr-tile jr-${c.kind}tile`, c.text); b.type = 'button';
            if (c.kind !== 'word') b.style.color = colorOf(c.letter);
            b.onclick = () => {
              if (!alive() || b.disabled || !current || current.q !== q) return;
              if (k !== q.right) {
                b.disabled = true; b.classList.add('jr-wrong');
                first = false;
                buzz();
                const mine = turn;
                pause(900).then(() => { if (alive() && mine === turn && current && current.q === q) ask(); });      // the question again, unless he has gone on
                return;
              }
              current = null;
              tiles.forEach((t) => { t.disabled = true; });
              b.classList.add('jr-right');
              settled();
            };
            box.append(b);
            return b;
          });
          await pause(at ? 350 : PACE.SETTLE);
          if (!alive()) return results;
          if (how.before) await how.before(at);
          if (!alive()) return results;
          current = { q, ask, hold: () => { turn += 1; }, right: tiles[q.right] };      // nothing counts before the question is asked
          ask();
          await answered;
          if (!alive()) return results;
          results.push({ key: q.key, first });
          if (env.answered) env.answered(q.key, first);
          await asking;                                   // a quick tap lets the question finish
          if (!alive()) return results;
          soft();
          dots.children[at].classList.add('jr-done');
          if (q.pic) {
            /* the word under its picture, its first letter in the letter's color, and the letter's name */
            const w = shown.querySelector('.jr-word');
            w.classList.remove('jr-wait');
            w.innerHTML = '';
            const units = pieces.letters(q.word);
            units.forEach((u, i) => { const s = el('span', '', (i && pieces.BOTH.has(units[i - 1].letter) ? '‍' : '') + u.letter + u.marks + (i < units.length - 1 && pieces.BOTH.has(u.letter) ? '‍' : '')); if (!i) s.style.color = colorOf(q.choices[q.right].letter); w.append(s); });
            await pause(PACE.AFTER);
            if (!alive()) return results;
            if (q.after) await say(q.after);
            if (!alive()) return results;
            await pause(PACE.HOLD_WORD);
          } else await pause(PACE.HOLD);
        }
        return results;
      })();
      hearB.onclick = () => api.again();
      return api;
    }

    /* ----- a word slid and sounded out ----- */
    function slide(host, w, alive) {
      host.innerHTML = '';
      const root = el('div', 'jr-slide');
      const pic = w.pic ? picture(picOf(w.pic), 'jr-pic jr-slidepic') : null;
      const canvas = el('canvas', 'jr-slideword');
      const track = el('div', 'jr-track'), knob = el('div', 'jr-knob');
      track.append(knob);
      if (pic) root.append(pic);
      root.append(canvas, track);
      host.append(root);
      const parts = pieces.pieces(w.word), FONT = 'Noto Naskh Arabic';
      const width = Math.max(200, root.clientWidth), tall = Math.min(300, Math.max(120, Math.min(width * 0.5, root.clientHeight * (pic ? 0.34 : 0.5))));
      const scale = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * scale); canvas.height = Math.round(tall * scale);
      canvas.style.width = `${width}px`; canvas.style.height = `${tall}px`;
      const g = canvas.getContext('2d');
      let px = tall * 0.6;
      g.setTransform(scale, 0, 0, scale, 0, 0);
      g.direction = 'rtl'; g.textAlign = 'right'; g.textBaseline = 'alphabetic';
      g.font = `700 ${px}px "${FONT}"`;
      let full = g.measureText(w.word).width;
      if (full > width * 0.88) { px *= (width * 0.88) / full; g.font = `700 ${px}px "${FONT}"`; full = g.measureText(w.word).width; }
      const right = (width + full) / 2, base = tall * 0.68;
      /* each piece's span, from the widths of the word up to it */
      const edges = [right];
      for (let k = 0; k < parts.length; k++) edges.push(right - g.measureText(parts.slice(0, k + 1).map((p) => p.letter + p.marks).join('') + (parts[k].left ? '‍' : '')).width);
      let lit = -1;
      const paint = () => {
        g.setTransform(scale, 0, 0, scale, 0, 0);
        g.clearRect(0, 0, width, tall);
        g.font = `700 ${px}px "${FONT}"`; g.direction = 'rtl'; g.textAlign = 'right'; g.textBaseline = 'alphabetic';
        g.fillStyle = '#cdbfae';
        g.fillText(w.word, right, base);
        if (lit < 0) return;
        const last = lit === parts.length - 1;
        g.save();
        g.beginPath();
        g.rect(edges[lit + 1] - (last ? px : 0), 0, right - edges[lit + 1] + (last ? px : 0) + px * 0.2, tall);
        g.clip();
        g.fillStyle = '#A9603A';
        g.fillText(w.word, right, base);
        g.restore();
      };
      document.fonts.load(`700 ${Math.round(px)}px "${FONT}"`, w.word).then(paint);
      paint();
      track.style.width = `${Math.min(width, Math.max(full + px * 0.8, width * 0.7))}px`;
      let pos = 0, ended = false, reached = -1, queue = [], speaking = false, worded = false, turn = 0, finish = null;
      const done = new Promise((r) => { finish = r; });
      const place = () => { knob.style.insetInlineStart = `calc(${pos * 100}% - ${pos * knob.offsetWidth}px)`; };
      place();
      const sayWord = async (mine) => {
        await pause(PACE.GAP);
        if (!alive() || mine !== turn) return;
        soft();
        await pause(PACE.AFTER);
        if (!alive() || mine !== turn) return;
        await say(w.clip);
        if (!alive() || mine !== turn) return;
        finish();
      };
      /* the circle may run ahead of the voice, but the word follows the voice: each piece lights only as its own
         sound starts, after the one before has ended and a short gap */
      const speak = async () => {
        if (speaking) return;
        speaking = true;
        const mine = turn;
        while (queue.length && alive() && mine === turn) {
          lit = queue.shift();
          paint();
          await say(D.journeyPiece(parts[lit].clip));
          if (queue.length) await pause(PACE.GAP / 2);
        }
        if (mine !== turn) return;
        speaking = false;
        if (alive() && ended && !worded && lit === parts.length - 1) { worded = true; sayWord(mine); }
      };
      const reach = (x) => {
        const tr = track.getBoundingClientRect();
        pos = Math.max(0, Math.min(1, (tr.right - x) / tr.width));
        place();
        const cr = canvas.getBoundingClientRect(), at = cr.left + (right - pos * (right - edges[edges.length - 1]));
        let k = -1;
        for (let i = 0; i < parts.length; i++) if (at <= cr.left + edges[i] + 1) k = i;
        if (pos >= 0.98) k = parts.length - 1;
        for (let i = reached + 1; i <= k; i++) queue.push(i);
        if (k > reached) reached = k;
        if (pos >= 0.98) ended = true;
        speak();
      };
      const reset = () => { turn += 1; sound.stop(); ended = false; speaking = false; worded = false; queue = []; reached = -1; lit = -1; pos = 0; paint(); place(); };
      knob.onpointerdown = (e) => {
        e.preventDefault();
        if (!alive()) return;
        sound.unlock();
        try { knob.setPointerCapture(e.pointerId); } catch (err) { /* a pointer the browser no longer holds */ }
        if (ended) reset();
        knob.classList.add('jr-held');
      };
      knob.onpointermove = (e) => { if (knob.classList.contains('jr-held') && alive()) reach(e.clientX); };
      knob.onpointerup = knob.onpointercancel = () => knob.classList.remove('jr-held');
      canvas.onclick = () => { if (alive() && !speaking) say(w.clip); };
      if (pic) pic.onclick = () => { if (alive() && !speaking) say(w.clip); };
      return { done, again: () => { if (alive()) reset(); }, drag: (share) => { const tr = track.getBoundingClientRect(); knob.classList.add('jr-held'); reach(tr.right - tr.width * share); knob.classList.remove('jr-held'); } };
    }

    /* ----- a word read aloud to the grown-up, who taps ----- */
    function aloud(host, w, alive) {
      host.innerHTML = '';
      const root = el('div', 'jr-aloud');
      const shown = el('div', 'jr-shown'); shown.hidden = true;
      const word = el('p', 'jr-readword', w.word);
      const row = el('div', 'jr-marks');
      const mark = (cls, label, svg) => { const b = el('button', `jr-mark ${cls}`); b.type = 'button'; b.innerHTML = `${svg}<span>${label}</span>`; row.append(b); return b; };
      const alone = mark('jr-alone', 'قَرَأَهَا وَحْدَهُ', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>');
      const helped = mark('jr-helped', 'بِمُسَاعَدَةٍ', '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="8" r="3" fill="currentColor"/><circle cx="17" cy="9.5" r="2.4" fill="currentColor"/><path d="M2.5 20c0-4 2.4-6.2 5.5-6.2s5.5 2.2 5.5 6.2z" fill="currentColor"/><path d="M15 20c0-2.2-.5-4-1.4-5.300a4.800 4.800 0 0 1 3.400-1.300c2.700 0 4.500 2 4.500 6.600z" fill="currentColor"/></svg>');
      root.append(shown, word, row);
      host.append(root);
      let finish = null;
      const done = new Promise((r) => { finish = r; });
      const tap = async (first) => {
        if (!alive() || alone.disabled) return;
        alone.disabled = helped.disabled = true;
        (first ? alone : helped).classList.add('jr-chosen');
        if (env.answered) env.answered(`w:${w.word}`, first);
        if (first) soft();
        /* then its picture, and the word said, for both of them to hear */
        if (w.pic) { shown.append(picture(picOf(w.pic), 'jr-pic')); shown.hidden = false; }
        await pause(PACE.AFTER);
        if (!alive()) return;
        await say(w.clip);
        if (!alive()) return;
        await pause(PACE.HOLD);
        finish(first);
      };
      alone.onclick = () => tap(true);
      helped.onclick = () => tap(false);
      return { done, again: null, marks: { alone, helped } };
    }

    /* ----- the names song: a line of it (data.rows holds one row of letters), or all of it (its four) ----- */
    function song(host, data, alive) {
      host.innerHTML = '';
      const root = el('div', 'jr-song' + (data.rows.length > 1 ? ' jr-songall' : ''));
      const tiles = [];
      for (const letters of data.rows) {
        const row = el('div', 'jr-songrow');
        for (const letter of letters) { const t = el('span', 'jr-songletter', letter); t.style.color = colorOf(letter); row.append(t); tiles.push(t); }
        root.append(row);
      }
      host.append(root);
      const light = (i) => tiles.forEach((t, k) => t.classList.toggle('jr-lit', k === i));
      let playing = 0;
      const sing = async () => {
        const mine = ++playing;
        light(-1);
        if (env.fast()) return null;                     // a script does not sit through the singing
        const starts = data.times;                       // the second each letter begins, and the second the singing ends
        const ended = sound.play(data.clip, { from: Math.max(0, starts[0] - 0.12), to: data.end }).then(() => { if (mine === playing) light(-1); });
        const tick = () => {
          if (mine !== playing || !alive()) return;
          const now = sound.current();
          if (now && now.name === data.clip) {
            const t = now.position();
            let i = -1;
            while (i < tiles.length - 1 && t >= starts[i + 1]) i += 1;
            light(t >= data.end ? -1 : i);
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        return ended;
      };
      const done = (async () => {
        await pause(PACE.SETTLE);
        if (!alive()) return;
        await sing();
      })();
      return { done, again: () => { if (alive()) sing(); } };
    }

    /* ----- the sounds song: every letter with its fatha, its damma and its kasra, a letter at a time.
       The letter being sung stands large with its three sounds, each lit as his voice reaches it; under
       them the 28 letters in a strip, the one being sung marked, those already sung in their colors. ----- */
    function soundsSong(host, data, alive) {
      host.innerHTML = '';
      const root = el('div', 'jr-song jr-sounds');
      const three = el('div', 'jr-soundrow'), strip = el('div', 'jr-soundstrip');
      const small = data.letters.map((letter) => { const t = el('span', '', letter); strip.append(t); return t; });
      root.append(three, strip);
      host.append(root);
      let shown = -1, big = [];
      const show = (k, lit) => {
        if (k !== shown) {
          shown = k;
          three.innerHTML = '';
          big = k < 0 ? [] : D.journeySounds(data.letters[k]).map((snd) => { const t = el('span', 'jr-songletter', snd.text); t.style.color = colorOf(data.letters[k]); three.append(t); return t; });
          small.forEach((t, n) => { t.classList.toggle('jr-on', n === k); t.style.color = n <= k ? colorOf(data.letters[n]) : ''; });
        }
        big.forEach((t, n) => t.classList.toggle('jr-lit', n === lit));
      };
      let playing = 0;
      const sing = async () => {
        const mine = ++playing;
        show(0, -1);
        if (env.fast()) { show(data.letters.length - 1, -1); return null; }      // a script does not sit through the singing
        const starts = data.times;                       // the second each sound begins, and the second the singing ends
        const ended = sound.play(data.clip).then(() => { if (mine === playing) show(data.letters.length - 1, -1); });
        const tick = () => {
          if (mine !== playing || !alive()) return;
          const now = sound.current();
          if (now && now.name === data.clip) {
            const t = now.position();
            let i = -1;
            while (i < starts.length - 2 && t >= starts[i + 1]) i += 1;
            if (i >= 0) show(Math.floor(i / 3), t >= data.end ? -1 : i % 3);
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        return ended;
      };
      const done = (async () => {
        await pause(PACE.SETTLE);
        if (!alive()) return;
        await sing();
      })();
      return { done, again: () => { if (alive()) sing(); } };
    }

    return { card, stretch, quiz, slide, aloud, song, soundsSong };
  }

  const api = { create, questions, rng, shuffle, colorOf, nameClip, PACE, SPEAKER };
  if (typeof window !== 'undefined') window.journeyLetters = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
