/* The story reader. A story is a data file, stories/<id>.json: a title page
   and pages, each with its text, its picture and the name of its recording.
   story.html?s=<id> opens it at the title page.

   Following the words: every word of a page is on screen from the start and
   none of them moves. While a page is read aloud, the words wait in a soft
   grey and each one turns to full ink as it is spoken, and stays inked: the
   parents' choice ("ink filling in"). The times come from the recording
   itself (timing.autoWords), as the du'a of riding does in drive.js. A page
   with no recording yet shows all its words inked and plays nothing.

   Browsers play sound only after a tap, so the title page waits with its
   play button breathing; from then on each page reads itself when it opens.
   Nothing turns a page by itself: the arrows, a swipe or the arrow keys do.

   The middle button listens to the page again; while the page is read it
   pauses, and then plays on from the same word. The button at the top left
   turns the story's sound off for a child who reads alone or a parent who
   reads aloud (the father's request): every page then shows its words inked
   and stays silent, until the sound is turned on again. It lasts for this
   reading of the story.

   A page may be an ayah ("quran": "21:69"): its words, written into the file
   by tools/make-story-quran.py from the Quran.com API, are shown in the
   Mushaf font with the ayah's number and the surah's name under it, and are
   timed as the reciter times an ayah (recite.js). Its clip is a reciter's,
   not the parents'. A page may hold a run of ayat ("quran": "26:61-63"),
   each number after its own ayah ("ayahs").

   Opened from the journey's shelf (story.html?s=<id>&from=journey), the
   story's end, its logo and its ✕ lead back to the journey. */
const story = (() => {
  const SWIPE = 60; // px a finger must travel across the page to turn it
  const HINT_AFTER = 700; // ms after a page ends before the next arrow breathes
  const $ = (id) => document.getElementById(id);
  const root = $('story');
  const el = {picture: $('picture'), text: $('text'), prev: $('prev'), next: $('next'), again: $('again'), dots: $('dots'), book: $('book'), sound: $('sound')};
  const LABELS = {listen: 'اِسْتَمِعْ', pause: 'تَوَقَّفْ', play: 'تَابِعْ'};
  /* where the story's end leads: the shelf of stories, or the journey it was opened from */
  const shelf = new URLSearchParams(location.search).get('from') === 'journey' ? 'journey.html' : 'stories.html';
  if (shelf !== 'stories.html') for (const link of [document.querySelector('a[href="stories.html"]'), $('exit')]) if (link) link.href = shelf;

  let book = null;
  let at = 0; // 0 is the title page; 1 … n are the pages
  let run = 0; // counts page shows, so an old page's narration stops lighting words
  let heard = false; // the family has tapped once, so sound may play
  let voice = true; // the story's sound is on
  let speaking = false; // the page is being read (or is paused) now
  let words = [];
  let hintTimer = 0;
  const known = {}; // clip name: true when a recording exists, false when it does not

  const page = (i) => (i === 0 ? {text: book.title, picture: book.picture, clip: book.clip, title: true, times: book.titleTimes} : book.pages[i - 1]);
  const last = () => book.pages.length;

  /* The words as the timing reads them: the marks and letters only, and the
     bare alif that opens a word (always a hamzat wasl in this spelling)
     written as a wasla, which is silent, as drive.js does for the du'a. */
  const forTiming = (word) => word.replace(/[^ء-ْٰٱ]/g, '').replace(/^([فوبلك][َِ])?ا/, '$1ٱ');

  const draw = (p) => {
    el.text.textContent = '';
    el.text.classList.toggle('title', !!p.title);
    el.text.classList.toggle('ayah-page', !!p.quran);
    /* A long ayah is set smaller (style.css), so its page keeps a picture. */
    el.text.classList.toggle('long', !!p.quran && p.words.length > 14);
    if (p.quran) {
      /* The words keep the API's characters for the timing; only what is
         shown goes through mushafText(). */
      const line = document.createElement('span');
      line.className = 'ayah-line quran';
      /* A page may hold a run of ayat ("ayahs": where each ends and its
         number): each number stands after its own ayah. */
      const ends = p.ayahs || [{n: p.ayah, to: p.words.length}];
      const number = (n) => {
        const no = document.createElement('span');
        no.className = 'ayah-no';
        no.textContent = mushafText(n);
        return no;
      };
      const shown = mushafWords(p);
      words = p.words.map((w, i) => {
        const span = document.createElement('span');
        span.className = 'w';
        span.textContent = shown[i];
        span.dataset.word = w;
        /* A number keeps to its ayah's last word: a space that does not break. */
        const end = ends.find((e) => e.to === i + 1);
        line.append(span, end ? '\u00a0' : ' ');
        if (end) line.append(number(end.n), i + 1 < p.words.length ? ' ' : '');
        return span;
      });
      const surah = document.createElement('span');
      surah.className = 'ayah-surah quran';
      surah.textContent = mushafText(p.surah || '');
      el.text.append(line, surah);
      return;
    }
    words = p.text.split(/\s+/).filter(Boolean).map((w, i, all) => {
      const span = document.createElement('span');
      span.className = 'w';
      span.textContent = w;
      el.text.append(span, i < all.length - 1 ? ' ' : '');
      return span;
    });
  };
  const breaks = () => {
    const at = new Set();
    words.forEach((w, i) => { if (/[،,.:؛!؟?»…]$/.test(w.textContent)) at.add(i + 1); });
    return at;
  };
  const inkAll = () => {
    el.text.classList.add('still');
    words.forEach((w) => w.classList.add('ink'));
  };
  const dots = () => {
    el.dots.textContent = '';
    for (let i = 0; i <= last(); i++) {
      const dot = document.createElement('i');
      dot.classList.toggle('on', i === at);
      el.dots.append(dot);
    }
  };
  const hint = (on) => {
    clearTimeout(hintTimer);
    el.next.classList.remove('hint');
    el.again.classList.remove('hint');
    if (!on) return;
    hintTimer = setTimeout(() => (heard ? el.next : el.again).classList.add('hint'), heard ? HINT_AFTER : 0);
  };

  const middle = (state) => {
    el.again.dataset.state = state;
    el.again.setAttribute('aria-label', LABELS[state]);
  };

  /* The words' times worked out from the recording (timing.autoWords). A page's own `times` come first: the
     ayah pages carry Quran.com's, and every other page carries these, worked out once from its master
     recording by tools/pin-story-times.js, because the site plays a compressed copy, and the estimate, which
     sits close to a threshold on some pages, can come out otherwise from it (2026-12-19). */
  const auto = (p, decoded) => (p.quran
    ? timing.autoWords(words.map((w) => w.dataset.word), timing.envelope(decoded), {waqf: true, nameMadd: true})
    : timing.autoWords(words.map((w) => forTiming(w.textContent)), timing.envelope(decoded), {waqf: true, breaks: breaks()}));

  /* Reads the page aloud, inking each word as it is spoken. */
  const read = () => {
    const mine = run;
    const p = page(at);
    hint(false);
    speaking = false;
    middle('listen');
    if (!voice) {
      inkAll();
      return;
    }
    if (!heard || known[p.clip] === false) {
      inkAll();
      hint(true);
      return;
    }
    /* With a recording known to exist, the words wait in grey at once; while
       it is still being looked for, they stay inked. */
    if (known[p.clip]) {
      el.text.classList.remove('still');
      words.forEach((w) => w.classList.remove('ink'));
    } else inkAll();
    sound.buffer(p.clip).then((decoded) => {
      if (mine !== run) return;
      known[p.clip] = !!decoded;
      if (!decoded) {
        inkAll();
        hint(true);
        return;
      }
      el.text.classList.remove('still');
      words.forEach((w) => w.classList.remove('ink'));
      /* A reader pauses at the punctuation, so a pause the timing hears is
         matched to a comma or a full stop before anywhere else. An ayah is
         timed as the reciter page times one: its own words, and the lam of
         the name of Allah held as the reciter holds it. */
      const times = p.times && p.times.length === words.length + 1 ? p.times : auto(p, decoded);
      let ended = false;
      speaking = true;
      middle('pause');
      sound.play(p.clip).then(() => {
        if (mine !== run) return;
        ended = true;
        speaking = false;
        middle('listen');
        inkAll();
        hint(true);
      });
      const tick = () => {
        if (mine !== run || ended) return;
        const playing = sound.current();
        if (playing && playing.name === p.clip && times.length === words.length + 1) {
          const t = playing.position();
          words.forEach((w, i) => { if (t >= times[i]) w.classList.add('ink'); });
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  };

  const show = (i) => {
    at = Math.max(0, Math.min(last(), i));
    run += 1;
    sound.stop();
    const p = page(at);
    root.dataset.page = at === 0 ? 'title' : at === last() ? 'last' : 'page';
    el.picture.src = p.picture;
    draw(p);
    dots();
    el.prev.disabled = at === 0;
    read();
  };

  /* The first tap anywhere opens the sound; a tap on a button does its own work too. */
  const wake = () => {
    if (heard) return;
    heard = true;
    if (sound.unlock) sound.unlock();
  };
  const turn = (step) => {
    wake();
    if (step > 0 && at === last()) {
      location.href = shelf;
      return;
    }
    show(at + step);
  };

  el.next.addEventListener('click', () => turn(1));
  el.prev.addEventListener('click', () => turn(-1));
  el.again.addEventListener('click', () => {
    wake();
    if (speaking) {
      if (sound.paused()) {
        sound.resume();
        middle('pause');
      } else if (sound.pause()) middle('play');
      return;
    }
    run += 1;
    read();
  });
  el.sound.addEventListener('click', () => {
    wake();
    voice = !voice;
    root.classList.toggle('quiet', !voice);
    el.sound.setAttribute('aria-pressed', String(voice));
    run += 1;
    sound.stop();
    read();
  });
  /* A swipe across the page turns it as a hand turns an Arabic book's page:
     from left to right goes forward. */
  let from = null;
  el.book.addEventListener('pointerdown', (e) => { from = {x: e.clientX, y: e.clientY}; });
  el.book.addEventListener('pointerup', (e) => {
    if (!from) return;
    const dx = e.clientX - from.x;
    const dy = e.clientY - from.y;
    from = null;
    if (Math.abs(dx) < SWIPE || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
    turn(dx > 0 ? 1 : -1);
  });
  el.book.addEventListener('pointercancel', () => { from = null; });
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (e.key === 'ArrowLeft') turn(1);
    else if (e.key === 'ArrowRight') turn(-1);
    else if (e.key === ' ' || e.key === 'Enter') {
      if (document.activeElement && document.activeElement.tagName === 'BUTTON') return;
      e.preventDefault();
      el.again.click();
    }
  });

  const id = new URLSearchParams(location.search).get('s') || 'zamzam';
  fetch(`stories/${encodeURIComponent(id)}.json`).then((r) => r.json()).then((data) => {
    book = data;
    document.title = book.title;
    /* Every recording is fetched ahead, and whether it exists is noted. */
    [book.clip].concat(book.pages.map((p) => p.clip)).forEach((clip) => sound.buffer(clip).then((b) => { known[clip] = !!b; }));
    /* The next pictures are fetched ahead, so a page turns without a wait. */
    book.pages.forEach((p) => { const img = new Image(); img.src = p.picture; });
    show(0);
  }).catch(() => { location.href = shelf; });

  /* For testing by hand on the family's own computer. */
  const hook = {show: show, at: () => at, words: () => words.map((w) => w.classList.contains('ink')), heard: () => heard,
    /* the open page's automatic times, from its recording as this computer plays it (the master, on localhost) */
    autoTimes: () => { const p = page(at); return sound.buffer(p.clip).then((d) => (d ? {clip: p.clip, quran: !!p.quran, times: auto(p, d), words: words.length} : null)); }};
  if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') window.storyBook = hook;
  return hook;
})();
