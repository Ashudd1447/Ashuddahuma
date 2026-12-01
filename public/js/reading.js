/* The words are in reading-words.js. */
const WORDS = READING_WORDS;

const $ = (id) => document.getElementById(id);
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function show(viewId) {
  for (const view of document.querySelectorAll('.view')) view.hidden = view.id !== viewId;
  scrollTo(0, 0);
}

/* Sound lives in sound.js. The recordings are decoded now so the first tap
   plays at once. */
const play = (name) => sound.play(name);
sound.preload([
  ...WORDS.map((entry) => entry.id), 'read', 'match', 'well-done', 'build-word', 'trace-word',
  ...wordPieces.sounds(WORDS.map((entry) => entry.word)).map((s) => s.clip),
]);

/* The steps, in order: read, match, build, trace. The buttons under the
   pictures open any one of them; each leads on to the next, and the last
   ends with the praise. */
function goStep(step) {
  readingBuild.stop();
  readingTrace.stop();
  shrinkCard();
  if (step === 'practice') {
    practiceIndex = 0;
    show('view-practice');
    showPicture();
  }
  else if (step === 'match') startMatching();
  else if (step === 'build') {
    show('view-build');
    readingBuild.start(WORDS, () => goStep('trace'));
  }
  else if (step === 'trace') {
    show('view-trace');
    readingTrace.start(WORDS, () => goStep('done'));
  }
  else {
    show('view-done');
    sound.chime();
    play('well-done');
  }
}

for (const button of document.querySelectorAll('.step')) {
  button.addEventListener('click', () => {
    sound.unlock();
    goStep(button.dataset.step);
  });
}
$('build-prompt').addEventListener('click', () => play('build-word'));
$('trace-prompt').addEventListener('click', () => play('trace-word'));

/* Step 1: picture grid */
let bigCard = null;

function shrinkCard() {
  if (!bigCard) return;
  bigCard.classList.remove('big');
  bigCard.style.transform = '';
  bigCard = null;
  $('scrim').classList.remove('on');
}

async function growCard(card, entry) {
  shrinkCard();
  const rect = card.getBoundingClientRect();
  const scale = Math.max(1.15, Math.min((innerWidth - 32) / rect.width, (innerHeight - 32) / rect.height, 2.2));
  const moveX = innerWidth / 2 - (rect.left + rect.width / 2);
  const moveY = innerHeight / 2 - (rect.top + rect.height / 2);
  card.style.transform = `translate(${moveX}px, ${moveY}px) scale(${scale})`;
  card.classList.add('big');
  $('scrim').classList.add('on');
  bigCard = card;
  await Promise.all([play(entry.id), delay(1500)]);
  if (bigCard === card) shrinkCard();
}

for (const entry of WORDS) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'card';
  card.innerHTML = `<img src="images/reading/${entry.id}.webp" alt=""><span class="word">${entry.word}</span>`;
  card.addEventListener('click', () => growCard(card, entry));
  $('grid').append(card);
}

/* Step 2: reading practice */
let practiceIndex = 0;
let reading = false;

function showPicture() {
  const entry = WORDS[practiceIndex];
  reading = false;
  $('solo').classList.remove('reading');
  $('read-prompt').hidden = true;
  $('solo-img').src = `images/reading/${entry.id}.webp`;
  $('solo-word').textContent = entry.word;
  $('dots').innerHTML = WORDS.map((_, i) => `<i class="${i <= practiceIndex ? 'on' : ''}"></i>`).join('');
  play(entry.id);
}

$('practice').addEventListener('click', () => goStep('practice'));

$('next').addEventListener('click', () => {
  if (!reading) {
    reading = true;
    $('solo').classList.add('reading');
    $('read-prompt').hidden = false;
    play('read');
    return;
  }
  practiceIndex += 1;
  if (practiceIndex < WORDS.length) showPicture();
  else goStep('match');
});

/* Step 3: drag each name to its picture, or each picture to its name */
let matched = 0;

function startMatching() {
  const board = $('board');
  board.innerHTML = '';
  matched = 0;
  const pictures = shuffle(WORDS);
  let names;
  do {
    names = shuffle(WORDS);
  } while (names.some((entry, row) => entry === pictures[row]));

  names.forEach((entry, row) => {
    board.append(makeItem(entry, 'name', 1, row + 1, `<span class="word">${entry.word}</span>`));
  });
  pictures.forEach((entry, row) => {
    board.append(makeItem(entry, 'picture', 2, row + 1, `<img src="images/reading/${entry.id}.webp" alt="" draggable="false">`));
  });
  show('view-match');
  play('match');
}

function makeItem(entry, kind, column, row, content) {
  const item = document.createElement('div');
  item.className = 'item';
  item.dataset.id = entry.id;
  item.dataset.kind = kind;
  item.style.gridColumn = column;
  item.style.gridRow = row;
  item.innerHTML = content;
  item.addEventListener('pointerdown', (event) => startDrag(event, item));
  return item;
}

function targetAt(x, y, source) {
  for (const item of $('board').children) {
    if (item.dataset.kind === source.dataset.kind || item.classList.contains('done')) continue;
    const rect = item.getBoundingClientRect();
    if (x >= rect.left - 8 && x <= rect.right + 8 && y >= rect.top - 4 && y <= rect.bottom + 4) return item;
  }
  return null;
}

function startDrag(event, item) {
  if (item.classList.contains('done') || document.querySelector('.ghost')) return;
  event.preventDefault();
  sound.unlock();
  const rect = item.getBoundingClientRect();
  const offsetX = event.clientX - rect.left;
  const offsetY = event.clientY - rect.top;
  const ghost = item.cloneNode(true);
  ghost.classList.add('ghost');
  ghost.style.cssText = `left:0;top:0;width:${rect.width}px;height:${rect.height}px`;
  const place = (x, y) => {
    ghost.style.transform = `translate(${x - offsetX}px, ${y - offsetY}px)`;
  };
  place(event.clientX, event.clientY);
  document.body.append(ghost);
  item.classList.add('lifted');
  item.setPointerCapture(event.pointerId);
  let hovered = null;

  const onMove = (moveEvent) => {
    place(moveEvent.clientX, moveEvent.clientY);
    const target = targetAt(moveEvent.clientX, moveEvent.clientY, item);
    if (target === hovered) return;
    if (hovered) hovered.classList.remove('over');
    if (target) target.classList.add('over');
    hovered = target;
  };

  const onEnd = async (endEvent) => {
    item.removeEventListener('pointermove', onMove);
    item.removeEventListener('pointerup', onEnd);
    item.removeEventListener('pointercancel', onEnd);
    if (hovered) hovered.classList.remove('over');
    const target = endEvent.type === 'pointerup' ? targetAt(endEvent.clientX, endEvent.clientY, item) : null;

    if (target && target.dataset.id === item.dataset.id) {
      ghost.remove();
      item.classList.remove('lifted');
      lockPair(item, target);
      return;
    }
    if (target) {
      sound.wrong();
      shake(item);
      shake(target);
    }
    const back = ghost.animate(
      [{ transform: ghost.style.transform }, { transform: `translate(${rect.left}px, ${rect.top}px)` }],
      { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' },
    );
    await Promise.race([back.finished.catch(() => {}), delay(320)]);
    ghost.remove();
    item.classList.remove('lifted');
  };

  item.addEventListener('pointermove', onMove);
  item.addEventListener('pointerup', onEnd);
  item.addEventListener('pointercancel', onEnd);
}

function shake(item) {
  item.animate(
    [0, -7, 7, -5, 5, 0].map((x) => ({ transform: `translateX(${x}px)` })),
    { duration: 360, easing: 'ease-in-out' },
  );
}

async function lockPair(first, second) {
  const name = first.dataset.kind === 'name' ? first : second;
  const picture = name === first ? second : first;
  moveNameBeside(name, picture);
  name.classList.add('done');
  picture.classList.add('done');
  matched += 1;
  sound.chime();
  const finished = matched === WORDS.length;
  await delay(220);
  await Promise.all([play(name.dataset.id), delay(finished ? 1000 : 0)]);
  if (finished) {
    sound.chime();
    await delay(600);
    goStep('build');
  }
}

function moveNameBeside(name, picture) {
  const row = picture.style.gridRow;
  const other = [...$('board').children].find((item) => item.dataset.kind === 'name' && item.style.gridRow === row);
  if (other === name) return;
  const moved = [name, other].map((item) => [item, item.getBoundingClientRect()]);
  other.style.gridRow = name.style.gridRow;
  name.style.gridRow = row;
  for (const [item, before] of moved) {
    const after = item.getBoundingClientRect();
    item.animate(
      [{ transform: `translate(${before.left - after.left}px, ${before.top - after.top}px)` }, { transform: 'none' }],
      { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' },
    );
  }
}
