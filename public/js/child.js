/* The child who plays, as far as the site knows him: the one place the games ask whether سَلَمَة may call him
   by name, and with which line (the father, 2026-12-20). Only سَلَمَة calls him, and only now and then: before
   an activity where the child must act, the scene's own line, then سَلَمَة asking him for help, then what to
   do («هَيَّا نُصْلِحِ الْجِسْرَ» › «يَا مُوسَى، سَاعِدْنِي!» › «ضَعِ الْأَلْوَاحَ فِي أَمَاكِنِهَا»). سَلَمَة
   stays the hero; the child is the one he asks.

   Today there is one family and one child, and the switch is per device: the admin page turns it on or off
   on the device it is opened on (`localStorage` `child`: `{ v: 1, id, calls, turn }`), and it is off until
   it is turned on there. When child profiles come with the accounts, the profile and the switch (which the
   admin turns on or off for each family) come from there instead, and each family's lines are made for its
   child's name in سَلَمَة's voice: only this file changes, as the games ask it and nothing else.

   A line is { who: 's', text, clip }, as the game world's talk is; the two lines take turns, the turn kept
   with the switch, so the call does not wear out. `boy` says which form the call takes: سَاعِدْنِي to a boy,
   سَاعِدِينِي to a girl (no girl's lines are made yet). */
const child = (() => {
  const KEY = 'child';
  const PROFILES = {
    musa: {
      name: 'مُوسَى',
      boy: true,
      help: [
        { who: 's', text: 'يَا مُوسَى، سَاعِدْنِي!', clip: 'world-s-help-musa-1' },
        { who: 's', text: 'يَا مُوسَى، هَلْ تُسَاعِدُنِي؟', clip: 'world-s-help-musa-2' },
      ],
    },
  };
  const DEFAULT = 'musa';

  const read = () => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && s.v === 1) return s;
    } catch (e) { /* nothing readable: as if never set */ }
    return { v: 1, id: DEFAULT, calls: false, turn: 0 };
  };
  const write = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private mode: it lasts the visit */ } };
  const profile = () => PROFILES[read().id] || null;

  return {
    /* whether سَلَمَة calls the child by name on this device */
    calls: () => !!(read().calls && profile()),
    name: () => (profile() || {}).name || '',
    profiles: () => Object.keys(PROFILES).map((id) => ({ id, name: PROFILES[id].name })),
    state: () => read(),
    /* the admin page's switch: set({ calls: true }), set({ id: 'musa' }) */
    set(change) { write({ ...read(), ...change, v: 1 }); },
    /* this child's lines, for the admin page to play */
    lines: () => ((profile() || { help: [] }).help).map((l) => ({ ...l })),
    /* every line a game may play, for the offline copy and for a page that fetches ahead */
    clips: () => Object.values(PROFILES).flatMap((p) => p.help.map((l) => l.clip)),
    /* the next call for help, or null when the switch is off; each call takes the next of the lines */
    help() {
      const s = read(), p = PROFILES[s.id];
      if (!s.calls || !p || !p.help.length) return null;
      const line = p.help[(s.turn || 0) % p.help.length];
      write({ ...s, turn: (s.turn || 0) + 1 });
      return line;
    },
  };
})();
