/* The admin page's "Choose the sounds": the parents listen to the candidate
   recordings of each sound of the sounds door (sounds/candidates.json,
   gathered from Freesound and Wikimedia Commons) and keep one, or none. The
   choices are kept in this browser under `sound-picks`, and saved as
   sounds/picks.json, which tools/make-sounds.js turns into the game's own
   files (audio/sounds/<id>.mp3 and sounds/sounds.json). English, like the
   other admin pages. */
(() => {
  const list = document.getElementById('sound-pick-list');
  if (!list) return;
  const KEY = 'sound-picks';
  const count = document.getElementById('sound-pick-count');

  /* The adhan and the Quran are not searched for: the adhan is the KLCC
     recording already on the site, and the Quran the father's own Al-Fatihah
     (or, offered in candidates.json, a free recitation by one of the reciters
     he named). */
  const OWN = {
    adhan: [{ file: 'audio/adhan-1.mp3', title: 'The opening of the KLCC adhan', author: 'KLCC masjid, Kuala Lumpur', source: 'Wikimedia Commons', license: 'CC0', note: 'Already on the site: the driving and building games play it.' }],
    quran: [
      { file: 'audio/fatihah-1', title: 'Your Al-Fatihah, ayah 1 (the basmala)', author: 'Kareem', source: 'Recorded for the site', license: 'own', note: 'Your own recording, already on the site.' },
      { file: 'audio/fatihah-2', title: 'Your Al-Fatihah, ayah 2', author: 'Kareem', source: 'Recorded for the site', license: 'own', note: 'Your own recording, already on the site.' },
    ],
  };

  let picks = {};
  try { picks = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { picks = {}; }
  const keep = () => {
    try { localStorage.setItem(KEY, JSON.stringify(picks)); } catch { /* private browsing */ }
    count.textContent = `${SOUNDS.filter((s) => picks[s.id]).length} of ${SOUNDS.length} chosen.`;
  };

  const playName = (file) => (file.startsWith('audio/') ? file.slice(6) : `../${file}`);

  function render(offered) {
    list.textContent = '';
    SOUND_LEVELS.forEach((sounds, i) => {
      const head = document.createElement('h3');
      head.textContent = `Level ${i + 1}`;
      list.append(head);
      for (const s of sounds) {
        const choices = [...((offered && offered.sounds && offered.sounds[s.id]) || []), ...(OWN[s.id] || [])];
        const row = document.createElement('div');
        row.className = 'pick-sound';
        row.innerHTML = `<img src="images/${s.picture}.webp" alt=""><div><p class="pick-name" lang="ar" dir="rtl">${s.name}</p><p class="note">${s.id}</p></div>`;
        const options = document.createElement('div');
        options.className = 'pick-options';
        if (!choices.length) options.innerHTML = '<p class="note">No candidates yet.</p>';
        choices.forEach((c, n) => {
          const option = document.createElement('label');
          option.className = 'pick-option';
          const link = c.url ? ` <a href="${c.url}" target="_blank" rel="noopener">source</a>` : '';
          const secs = c.seconds ? `, ${Number(c.seconds).toFixed(1)} s` : '';
          option.innerHTML = `<input type="radio" name="pick-${s.id}" value="${c.file}"><button type="button" class="play">▶</button><span><b>${n + 1}.</b> ${c.title || ''} <span class="note">(${c.author || '?'}, ${c.source || ''}, ${c.license || '?'}${secs})${link}</span><br><span class="note">${c.note || ''}</span></span>`;
          option.querySelector('input').checked = picks[s.id] === c.file;
          option.querySelector('input').addEventListener('change', () => { picks[s.id] = c.file; keep(); });
          option.querySelector('.play').addEventListener('click', (event) => {
            event.preventDefault();
            sound.play(playName(c.file), { shaped: true, max: s.max || 5 });
          });
          options.append(option);
        });
        const none = document.createElement('label');
        none.className = 'pick-option';
        none.innerHTML = `<input type="radio" name="pick-${s.id}" value="none"><span></span><span>None of these: find others</span>`;
        none.querySelector('input').checked = picks[s.id] === 'none';
        none.querySelector('input').addEventListener('change', () => { picks[s.id] = 'none'; keep(); });
        options.append(none);
        row.append(options);
        list.append(row);
      }
    });
    keep();
  }

  fetch('sounds/candidates.json').then((r) => (r.ok ? r.json() : null)).catch(() => null).then(render);

  const text = () => `${JSON.stringify({ v: 1, saved: new Date().toISOString(), picks }, null, 2)}\n`;
  document.getElementById('sound-pick-download').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text()], { type: 'application/json' }));
    a.download = 'picks.json';
    a.click();
  });
  /* Said on the page itself, not in a dialog: the app's browser pane shows no
     alert and has no folder picker, so the father saw nothing happen there
     (2026-12-01) while every choice was already kept. */
  const status = document.getElementById('sound-pick-status');
  const tell = (message) => { status.textContent = message; };
  document.getElementById('sound-pick-save').addEventListener('click', async () => {
    const kept = SOUNDS.filter((s) => picks[s.id]).length;
    if (typeof window.showDirectoryPicker !== 'function') {
      tell(`Your ${kept} choices are kept in this browser. This browser cannot write into a folder: just tell Claude, who reads them here.`);
      return;
    }
    try {
      const dir = await window.showDirectoryPicker({ id: 'ashudd-sounds', mode: 'readwrite' });
      const file = await dir.getFileHandle('picks.json', { create: true });
      const stream = await file.createWritable();
      await stream.write(text());
      await stream.close();
      tell(`Saved ${kept} choices as picks.json in the folder "${dir.name}"${dir.name === 'sounds' ? '' : " (the project's is public/sounds)"}. Tell Claude.`);
    } catch (error) {
      tell(error && error.name === 'AbortError'
        ? `Not saved to a folder. Your ${kept} choices are still kept in this browser: tell Claude.`
        : `Could not save (${error && error.message}). Your ${kept} choices are still kept in this browser: tell Claude.`);
    }
  });
})();
