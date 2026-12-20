"""Fills the Quran pages of the stories (public/stories/*.json) with the words
of their ayah, fetched from the Quran.com API (text_uthmani, word by word),
so no Quran text in a story is ever typed by hand.

    python tools/make-story-quran.py

A story page that is an ayah carries "quran": "<surah>:<ayah>" (and, typed by
hand as the site's surah titles are, "surah"); this script writes its "words"
and its "ayah" number in Arabic-Indic digits, and checks the words against the
whole verse. A page may hold a run of ayat, "quran": "<surah>:<first>-<last>"
(the Musa stories end on Ash-Shu'ara 26:61-68, on two pages): then "words"
are the ayat's words one after another, and "ayahs" says where each ayah ends
(how many words it and the ones before it hold) and its number, so the
reader sets each number after its own ayah. Everything else in the file is left exactly as it is. The reader
shows the words in the Mushaf font through mushafText() in app.js, which
changes the display only. Standard library only.
"""
import glob
import io
import json
import os
import sys
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
STORIES = os.path.join(HERE, '..', 'public', 'stories')
DIGITS = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')
STOPS = ''.join(chr(c) for c in range(0x06D6, 0x06DD))


def verse(key):
    url = 'https://api.quran.com/api/v4/verses/by_key/%s?words=true&word_fields=text_uthmani&fields=text_uthmani' % key
    request = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json'})
    data = json.load(urllib.request.urlopen(request))['verse']
    # The verse's own text, split at its spaces, and checked word by word
    # against the API's word list. The word list writes U+06ED (a small low
    # meem) after some tanween (بَرْدًۭا in 21:69), and U+06E2 (a small high
    # meem) after others (خَيْرٍۢ in 28:24), where the verse's text does not,
    # nor does the site's other Quran text (18:82 on the home page): the
    # verse's text is kept, and those two marks are the only difference allowed.
    # A stop mark (U+06D6 to U+06DC), which the verse's text sets apart by a
    # space, stays with the word it follows, as the word list has it (7:27).
    words = []
    for token in data['text_uthmani'].split(' '):
        if not token:
            continue
        if words and all(c in STOPS for c in token):
            words[-1] += ' ' + token
        else:
            words.append(token)
    listed = [w['text_uthmani'] for w in data['words'] if w['char_type_name'] == 'word']
    assert [w.replace('ۭ', '').replace('ۢ', '') for w in listed] == words, key
    return words


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    for path in sorted(glob.glob(os.path.join(STORIES, '*.json'))):
        with io.open(path, encoding='utf-8') as f:
            story = json.load(f)
        changed = False
        for page in story['pages']:
            key = page.get('quran')
            if not key:
                continue
            surah, ayat = key.split(':')
            first, _, last = ayat.partition('-')
            if last:
                words, ayahs = [], []
                for n in range(int(first), int(last) + 1):
                    words += verse('%s:%d' % (surah, n))
                    ayahs.append({'n': str(n).translate(DIGITS), 'to': len(words)})
                if page.get('words') != words or page.get('ayahs') != ayahs or 'ayah' in page:
                    page['words'] = words
                    page['ayahs'] = ayahs
                    page.pop('ayah', None)
                    changed = True
            else:
                words = verse(key)
                ayah = first.translate(DIGITS)
                if page.get('words') != words or page.get('ayah') != ayah:
                    page['words'] = words
                    page['ayah'] = ayah
                    changed = True
            print(os.path.basename(path), key, ' '.join(words))
        if changed:
            with io.open(path, 'w', encoding='utf-8', newline='\n') as f:
                json.dump(story, f, ensure_ascii=False, indent=1)
                f.write('\n')
            print('wrote', path)


if __name__ == '__main__':
    main()
