/* The reading game's build step, رَكِّبِ الْكَلِمَةَ: the child hears a word
   and puts it together from its pieces, each letter with its marks in the
   shape it has in that word (أَ · سَـ · ـد), filling the slots in reading
   order, from the right. The slot to fill next glows; only the piece that
   belongs there stays in it, dragged or tapped, and every piece says its
   sound as it lands (word-pieces.js names the clips), so putting the word
   together is also sounding it out. When the last piece is in, each piece
   lights and sounds again in turn, the pieces close up into the word as it
   is written, and the word is said. From the fourth word on, the tray also
   holds one piece too many: a letter of the word in another of its shapes
   (ـسَ beside سَـ), which buzzes and goes back. Nothing is lost.

   One voice at a time (the father, 2026-12-06): the line, the word, a
   piece's sound and the word sounded out at the end each hold the voice;
   meanwhile the pieces in the tray fade to grey, a speaker pulses beside
   what is said, and a piece touched makes it bounce (sound.speak,
   sound.lock). */
const readingBuild = (() => {
  const $ = (id) => document.getElementById(id);
  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  /* The word (0-based) from which a decoy joins the tray. */
  const DECOY_FROM = 3;
  /* A shape that looks clearly different from each shape. */
  const OTHER = { init: 'fina', fina: 'init', medi: 'isol', isol: 'medi' };
  const TATWEEL = 'ـ';
  /* The pace, the reading path's (path.js): a piece lit only while its
     sound plays, a gap between two sounds, the chime before the word, the
     word seen a while before the next (ms). */
  const PACE = { SETTLE: 700, GAP: 500, AFTER_CHIME: 500, HOLD: 1500 };

  let words = [];
  let at = 0;
  let pieces = [];
  let filled = 0;
  let busy = false;
  let finished = null;
  let run = 0;

  function shuffle(list) {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  /* A piece of the word in another shape, or null when no letter of the
     word has one that looks different (د ر و ا ة have two shapes only). */
  function decoy(list) {
    const able = list.filter((p) => wordPieces.BOTH.has(p.letter));
    if (!able.length) return null;
    const p = able[Math.floor(Math.random() * able.length)];
    const form = OTHER[p.form];
    const right = form === 'fina' || form === 'medi';
    const left = form === 'init' || form === 'medi';
    return { ...p, form, decoy: true, text: (right ? TATWEEL : '') + p.letter + p.marks + (left ? TATWEEL : '') };
  }

  /* A piece with another short vowel (كُـ beside كَـ), for the reading
     path, whose stages are about the marks: one of `vowels`, the marks he
     knows. */
  function markDecoy(list, vowels) {
    const able = list.filter((p) => /^[َ-ِ]$/.test(p.marks));
    if (!able.length || vowels.length < 2) return null;
    const p = able[Math.floor(Math.random() * able.length)];
    const other = vowels.filter((v) => v !== p.marks);
    const mark = other[Math.floor(Math.random() * other.length)];
    const text = (p.right ? TATWEEL : '') + p.letter + mark + (p.left ? TATWEEL : '');
    return list.some((q) => q.text === text) ? null : { ...p, marks: mark, decoy: true, text };
  }

  /* `list`: words as { id, word } (the picture images/reading/<id>.webp and
     the recording <id>), or with `clip` and `pic` of their own (a `pic`
     with a folder, 'path/w-bab', is images/<pic>.webp; `pic` null: no
     picture, a button to hear the word instead). `opts`: `prompt` (say
     the line with the first word; true), `decoy` ('form' from the fourth
     word, the default; 'mark' with `vowels`; or none). */
  let options = {};
  function start(list, done, opts = {}) {
    sound.hush();
    words = list;
    finished = done;
    options = { prompt: true, decoy: 'form', vowels: [], ...opts };
    at = 0;
    run += 1;
    show(options.prompt);
  }

  const clipOf = (entry) => entry.clip || entry.id;
  const picOf = (entry) => ('pic' in entry ? entry.pic : entry.id);

  function stop() {
    run += 1;
    sound.hush();
    document.querySelector('.ghost')?.remove();
  }

  /* The word, said again when its picture (or the listen button) is tapped,
     and the line when it is tapped: each waits for what is being said. */
  const sayWord = (entry) => sound.speak(clipOf(entry), $('build-pic').hidden
    ? { el: $('build-listen'), self: true, least: 900 }
    : { el: $('build-pic'), near: true, least: 900 });
  $('build-prompt').onclick = (event) => {
    if (!sound.listenFirst(event)) sound.speak('build-word', { el: $('build-prompt'), least: 1200 });
  };

  async function show(first) {
    const mine = run;
    const entry = words[at];
    pieces = wordPieces.pieces(entry.word);
    filled = 0;
    busy = false;
    $('build-dots').innerHTML = words.map((_, i) => `<i class="${i <= at ? 'on' : ''}"></i>`).join('');
    $('build-dots').hidden = words.length < 2;
    const pic = picOf(entry);
    $('build-pic').hidden = !pic;
    $('build-listen').hidden = Boolean(pic);
    if (pic) $('build-pic').src = `images/${pic.includes('/') ? pic : `reading/${pic}`}.webp`;
    $('build-pic').onclick = $('build-listen').onclick = (event) => {
      if (!sound.listenFirst(event)) sayWord(entry);
    };

    const slots = $('slots');
    slots.className = 'letter-slots';
    slots.innerHTML = pieces.map((_, i) => `<div class="letter-slot${i === 0 ? ' next' : ''}" data-i="${i}"></div>`).join('');
    const extra = options.decoy === 'mark' ? markDecoy(pieces, options.vowels)
      : options.decoy === 'form' && at >= DECOY_FROM ? decoy(pieces) : null;
    const tray = $('tray');
    tray.innerHTML = '';
    for (const p of shuffle(extra ? [...pieces, extra] : pieces)) {
      const tile = document.createElement('div');
      tile.className = 'letter-piece voice-wait';
      tile.textContent = p.text;
      tile.dataset.text = p.text;
      tile.addEventListener('pointerdown', (event) => grab(event, tile));
      tray.append(tile);
    }
    fitSlots();
    /* The line and the word hold the voice from the screen's start: the
       pieces wait until the word has been said. */
    const free = sound.lock(first ? $('build-prompt') : null);
    try {
      await delay(PACE.SETTLE);
      if (mine !== run) return;
      if (first) {
        await sound.speak('build-word', { el: $('build-prompt'), least: 1200, gap: 0 });
        await delay(PACE.GAP);
      }
      if (mine === run) await sayWord(entry);
    } finally {
      free();
    }
  }

  /* Every slot as wide as the widest piece, so a slot's shape gives nothing away. */
  function fitSlots() {
    const tiles = [...$('tray').children];
    const w = Math.max(...tiles.map((t) => t.offsetWidth));
    const h = Math.max(...tiles.map((t) => t.offsetHeight));
    $('slots').style.setProperty('--slot-w', `${w}px`);
    $('slots').style.setProperty('--slot-h', `${h}px`);
  }

  function overSlots(x, y) {
    const r = $('slots').getBoundingClientRect();
    const pad = 28;
    return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
  }

  function grab(event, tile) {
    if (busy || tile.classList.contains('placed') || document.querySelector('.ghost')) return;
    if (sound.listenFirst(event)) return;
    event.preventDefault();
    sound.unlock();
    const rect = tile.getBoundingClientRect();
    const fromX = event.clientX, fromY = event.clientY;
    /* On glass the piece rides above the finger, so the finger does not hide it. */
    const lift = event.pointerType === 'touch' ? rect.height * 0.6 : 0;
    const offsetX = event.clientX - rect.left;
    const offsetY = event.clientY - rect.top;
    let ghost = null;
    let moved = false;
    try { tile.setPointerCapture(event.pointerId); } catch { /* a pointer the page did not see begin */ }

    const place = (x, y) => {
      ghost.style.transform = `translate(${x - offsetX}px, ${y - offsetY - lift}px)`;
    };
    const onMove = (e) => {
      if (!moved && Math.hypot(e.clientX - fromX, e.clientY - fromY) < 8) return;
      if (!moved) {
        moved = true;
        ghost = tile.cloneNode(true);
        ghost.classList.add('ghost');
        ghost.style.cssText = `left:0;top:0;width:${rect.width}px;height:${rect.height}px`;
        document.body.append(ghost);
        tile.classList.add('lifted');
      }
      place(e.clientX, e.clientY);
      $('slots').classList.toggle('over', overSlots(e.clientX, e.clientY - lift));
    };
    const onEnd = async (e) => {
      tile.removeEventListener('pointermove', onMove);
      tile.removeEventListener('pointerup', onEnd);
      tile.removeEventListener('pointercancel', onEnd);
      $('slots').classList.remove('over');
      if (!moved) {
        if (e.type === 'pointerup') attempt(tile, rect);
        return;
      }
      const dropped = e.type === 'pointerup' && overSlots(e.clientX, e.clientY - lift);
      const from = ghost.getBoundingClientRect();
      ghost.remove();
      tile.classList.remove('lifted');
      if (dropped) attempt(tile, from);
      else flyBack(tile, from);
    };
    tile.addEventListener('pointermove', onMove);
    tile.addEventListener('pointerup', onEnd);
    tile.addEventListener('pointercancel', onEnd);
  }

  /* The piece is offered for the next slot, from where it is seen now. */
  async function attempt(tile, from) {
    const want = pieces[filled];
    if (!want || tile.dataset.text !== want.text) {
      sound.wrong();
      flyBack(tile, from);
      wobble(tile);
      return;
    }
    const slot = $('slots').children[filled];
    const piece = want;
    filled += 1;
    tile.classList.add('placed');
    slot.classList.remove('next');
    const landed = tile.cloneNode(true);
    landed.className = 'letter-piece in-slot';
    slot.append(landed);
    const to = landed.getBoundingClientRect();
    landed.animate(
      [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: 'none' }],
      { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' },
    );
    tile.style.visibility = 'hidden';
    slot.classList.add('full');
    if (filled < pieces.length) $('slots').children[filled].classList.add('next');
    sound.tick();
    /* the voice is held from the landing: the piece's sound follows */
    const free = sound.lock(landed, { corner: true });
    await delay(240);
    const said = sound.speak(piece.clip, { el: landed, corner: true, least: 500 });
    free();
    if (filled < pieces.length) return;
    await said;
    complete();
  }

  function flyBack(tile, from) {
    const to = tile.getBoundingClientRect();
    tile.animate(
      [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: 'none' }],
      { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' },
    );
  }

  function wobble(tile) {
    tile.animate(
      [0, -7, 7, -5, 5, 0].map((x) => ({ translate: `${x}px 0` })),
      { duration: 360, easing: 'ease-in-out' },
    );
  }

  /* The word is whole: each piece sounds once more, slowly, then the pieces
     close up into the word as it is written, and the word is said. */
  async function complete() {
    const mine = run;
    busy = true;
    /* the pieces sounded again, then the word: the voice is held throughout */
    const free = sound.lock($('slots'), { near: true });
    try {
      await delay(PACE.GAP);
      const slots = [...$('slots').children];
      for (let i = 0; i < slots.length; i++) {
        if (mine !== run) return;
        slots[i].classList.add('lit');
        await sound.play(pieces[i].clip);
        slots[i].classList.remove('lit');
        await delay(PACE.GAP);
      }
      if (mine !== run) return;
      const entry = words[at];
      const row = $('slots');
      row.classList.add('joined');
      row.innerHTML = `<span class="built">${entry.word}</span>`;
      sound.chime();
      await delay(PACE.AFTER_CHIME);
      if (mine !== run) return;
      await sound.speak(clipOf(entry), { el: row.firstChild, least: 900 });
    } finally {
      free();
    }
    await delay(PACE.HOLD);
    if (mine !== run) return;
    at += 1;
    if (at < words.length) show(false);
    else finished?.();
  }

  return { start, stop };
})();
