"""Gives every piece of pure Quran on the site the Madinah Mushaf's own text,
word by word, so the screen shows the Quran exactly as the Mushaf prints it.

The father, 2026-12-19: "Quranic text should be exactly like the Madina
Mushaf, not just in tanween. This applies when we are displaying Quranic text
as pure Quran not simply quoting it."

The site's Quran is stored as Quran.com's `text_uthmani`, which the word
timing reads. The Mushaf font (KFGQPC Uthmanic Script HAFS) is made by the
King Fahd Complex, which prints the Madinah Mushaf, for its own digital text of
it, the QPC Hafs text; Quran.com serves that too (`text_qpc_hafs`), word by
word beside the Uthmani. Where the two differ (the tanween, ٱلْـَٔاخِرَةِ against
ٱلۡأٓخِرَةِ, the small alif's tatweel, the iqlab, the pause marks), the font draws
the Mushaf only from QPC's. So this script adds to each piece a "mushaf" list:
the QPC words at the same places as its "words", checked word for word against
the API's Uthmani words for those places. The pages show "mushaf" and time the
recitation with "words". Nothing is typed by hand; the Uthmani words are left
exactly as they are.

The pieces: the stories' ayah pages (public/stories/*.json), Al-Fatihah
(public/quran/fatihah.json, the reciter and the prayer), 55:9 (public/quran/
rahman-9.json, the balance), the verses inside the riding du'a (public/dua/
riding.json), and on the home page 18:82 (its word أَشُدَّهُمَا in gold) and the
basmala of the Fatihah card, whose text this writes into public/index.html.
Surah titles are names, typed by hand, and stay as they are; narration that
quotes the Quran stays in everyday spelling.

    python tools/make-mushaf-text.py          write
    python tools/make-mushaf-text.py check    change nothing; fail if a piece is missing or differs

Run it after any change to the Quran on the site. Standard library only.
"""
import glob
import io
import json
import os
import re
import sys
import unicodedata
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
PUBLIC = os.path.join(HERE, '..', 'public')
CACHE = {}
# Marks the stored Uthmani words leave out where the API's word list has them (a small low or high meem after a tanween).
LOOSE = (chr(0x06ED), chr(0x06E2))
NAME = 'أَشُدَّهُمَا'
DIGITS = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')


def plain(word):
    for mark in LOOSE:
        word = word.replace(mark, '')
    return word


def verse(key):
    """The words of an ayah as (uthmani, qpc) pairs."""
    if key not in CACHE:
        url = 'https://api.quran.com/api/v4/verses/by_key/%s?words=true&word_fields=text_uthmani,text_qpc_hafs' % key
        request = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json'})
        data = json.load(urllib.request.urlopen(request))['verse']
        CACHE[key] = [(w['text_uthmani'], w['text_qpc_hafs']) for w in data['words'] if w['char_type_name'] == 'word']
    return CACHE[key]


def keys(spec):
    """'26:61-63' -> ['26:61', '26:62', '26:63']"""
    surah, ayat = spec.split(':')
    first, _, last = ayat.partition('-')
    return ['%s:%d' % (surah, n) for n in range(int(first), int(last or first) + 1)]


def mushaf(words, spec, where):
    """The QPC words at the places of `words` among the ayat of `spec`; the stored words must be a run of the API's."""
    pairs = [pair for key in keys(spec) for pair in verse(key)]
    stored = [plain(w) for w in words]
    for start in range(len(pairs) - len(words) + 1):
        if [plain(u) for u, _ in pairs[start:start + len(words)]] == stored:
            return [q for _, q in pairs[start:start + len(words)]]
    raise SystemExit('%s: its words are not the Quran.com Uthmani words of %s' % (where, spec))


def pieces():
    """(file, label, getter, setter) for every piece of pure Quran kept in a data file."""
    found = []
    for path in sorted(glob.glob(os.path.join(PUBLIC, 'stories', '*.json'))):
        story = json.load(io.open(path, encoding='utf-8'))
        for n, page in enumerate(story['pages']):
            if page.get('quran'):
                found.append((path, story, '%s page %d (%s)' % (os.path.basename(path), n + 1, page['quran']), page, page['quran']))
    path = os.path.join(PUBLIC, 'quran', 'fatihah.json')
    fatihah = json.load(io.open(path, encoding='utf-8'))
    for ayah in fatihah['ayat']:
        found.append((path, fatihah, 'fatihah.json ayah %d' % ayah['number'], ayah, '1:%d' % ayah['number']))
    path = os.path.join(PUBLIC, 'quran', 'rahman-9.json')
    rahman = json.load(io.open(path, encoding='utf-8'))
    found.append((path, rahman, 'rahman-9.json', rahman, rahman['key']))
    path = os.path.join(PUBLIC, 'dua', 'riding.json')
    riding = json.load(io.open(path, encoding='utf-8'))
    for part in riding['parts']:
        if part.get('quran'):
            found.append((path, riding, 'riding.json part %s' % part['id'], part, '43:13-14'))
    return found


def home(check):
    """18:82 and the basmala on the home page, written in the Mushaf's text."""
    path = os.path.join(PUBLIC, 'index.html')
    html = io.open(path, encoding='utf-8').read()
    ayah = verse('18:82')
    letters = lambda w: ''.join(c for c in w if not unicodedata.combining(c))
    words = [('<span class="name">%s</span>' % q) if letters(u) == letters(NAME) else q for u, q in ayah]
    if sum(letters(u) == letters(NAME) for u, _ in ayah) != 1:
        raise SystemExit('18:82: the word %s was not found' % NAME)
    ayah_html = '<p class="ayah quran mushaf">%s %s</p>' % (' '.join(words), '82'.translate(DIGITS))
    basmala_html = '<span class="word quran basmala mushaf">%s</span>' % ' '.join(q for _, q in verse('1:1'))
    new = re.sub(r'<p class="ayah quran[^"]*">.*?</p>', lambda m: ayah_html, html, count=1, flags=re.S)
    new = re.sub(r'<span class="word quran basmala[^"]*">.*?</span>', lambda m: basmala_html, new, count=1, flags=re.S)
    if new == html:
        return []
    if check:
        return ['index.html: 18:82 or the basmala is not the Mushaf text']
    io.open(path, 'w', encoding='utf-8', newline='\n').write(new)
    print('index.html: 18:82 and the basmala')
    return []


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    check = sys.argv[1:] == ['check']
    wrong = []
    changed = {}
    count = 0
    for path, data, label, piece, spec in pieces():
        words = mushaf(piece['words'], spec, label)
        count += len(words)
        if piece.get('mushaf') != words:
            wrong.append(label)
            piece['mushaf'] = words
            changed[path] = data
    if not check:
        for path, data in changed.items():
            old = io.open(path, encoding='utf-8').read()
            indent = len(old.split('\n', 2)[1]) - len(old.split('\n', 2)[1].lstrip(' '))
            text = json.dumps(data, ensure_ascii=False, indent=indent) + ('\n' if old.endswith('\n') else '')
            io.open(path, 'w', encoding='utf-8', newline='\n').write(text)
            print('wrote', os.path.relpath(path, PUBLIC))
    wrong += home(check)
    if check:
        for label in wrong:
            print('differs or missing:', label)
        print('%d words of pure Quran; %s' % (count, 'FAIL' if wrong else 'OK: all in the Mushaf text'))
        sys.exit(1 if wrong else 0)


if __name__ == '__main__':
    main()
