"""Every recording reaches the site compressed (the father, 2026-12-19: "make a rule ... so ALL future audio
gets compressed").

    python tools/compress-audio.py            compress what is new or changed, then point FILES at it
    python tools/compress-audio.py --check    exit 1 if a recording has no up-to-date compressed copy

A recording is kept as its master, the WAV the Record page writes (public/audio/<name>.wav), and the site
plays a compressed copy beside it, public/audio/<name>.m4a: AAC at 64 kbps, mono as recorded, its sample
rate kept. That is about a sixth of the WAV and sounds the same for a voice. The masters stay in git and on
this computer; firebase.json leaves them out of the deploy, and FILES in sw.js lists the .m4a copies.

What is up to date is known by content, not by date: public/audio/.compressed.json keeps, for each master,
the SHA-1 of the WAV its copy was made from (a fresh clone dates every file alike). A master whose bytes
changed (a take recorded again, a clip cut again) is compressed again.

FFmpeg does the work: found on the PATH, in FFMPEG, or where winget puts Gyan.FFmpeg. tools/prepare-deploy.py
runs this first, so nothing is deployed without its compressed copies.

It also fails while a story page's word times are not pinned to its master (tools/pin-story-times.js): the
automatic timing can come out otherwise from a compressed copy, so each page carries the times its master gives,
with the master's SHA-1 (`timesOf`, `titleTimesOf`). Standard library only."""
import glob
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
PUBLIC = os.path.normpath(os.path.join(HERE, '..', 'public'))
AUDIO = os.path.join(PUBLIC, 'audio')
SW = os.path.join(PUBLIC, 'sw.js')
MANIFEST = os.path.join(AUDIO, '.compressed.json')
BITRATE = '64k'


def ffmpeg():
    """The FFmpeg program: FFMPEG, the PATH, or winget's own folder for Gyan.FFmpeg."""
    found = os.environ.get('FFMPEG') or shutil.which('ffmpeg')
    if found:
        return found
    root = os.path.join(os.environ.get('LOCALAPPDATA', ''), 'Microsoft', 'WinGet', 'Packages')
    hits = sorted(glob.glob(os.path.join(root, 'Gyan.FFmpeg*', '*', 'bin', 'ffmpeg.exe')))
    return hits[-1] if hits else None


def sha1(path):
    h = hashlib.sha1()
    with open(path, 'rb') as f:
        for block in iter(lambda: f.read(1 << 20), b''):
            h.update(block)
    return h.hexdigest()


def masters():
    """Every WAV under public/audio, as its path relative to public/audio with forward slashes."""
    out = []
    for root, _, files in os.walk(AUDIO):
        for name in files:
            if name.lower().endswith('.wav'):
                out.append(os.path.relpath(os.path.join(root, name), AUDIO).replace(os.sep, '/'))
    return sorted(out)


def load_manifest():
    try:
        with open(MANIFEST, encoding='utf-8') as f:
            return json.load(f)
    except (OSError, ValueError):
        return {}


def stale(manifest):
    """The masters whose compressed copy is missing or was made from other bytes, with their hashes."""
    todo, hashes = [], {}
    for rel in masters():
        digest = sha1(os.path.join(AUDIO, rel))
        hashes[rel] = digest
        copy = os.path.join(AUDIO, rel[:-4] + '.m4a')
        if manifest.get(rel) != digest or not os.path.exists(copy):
            todo.append(rel)
    return todo, hashes


def encode(program, rel):
    src = os.path.join(AUDIO, rel)
    dst = os.path.join(AUDIO, rel[:-4] + '.m4a')
    tmp = dst + '.part.m4a'
    run = subprocess.run([program, '-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-map_metadata', '-1',
                          '-c:a', 'aac', '-b:a', BITRATE, '-movflags', '+faststart', tmp], capture_output=True, text=True)
    if run.returncode != 0 or not os.path.exists(tmp):
        return rel, (run.stderr or 'no output').strip()[:300]
    os.replace(tmp, dst)
    return rel, None


def point_files():
    """FILES in sw.js lists the compressed copy of every recording that has one."""
    with open(SW, encoding='utf-8') as f:
        text = f.read()

    def swap(match):
        name = match.group(1)
        return f"'/audio/{name}.m4a'" if os.path.exists(os.path.join(AUDIO, name + '.m4a')) else match.group(0)

    new, count = re.subn(r"'/audio/([^']+)\.wav'", swap, text)
    changed = sum(1 for a, b in zip(re.findall(r"'/audio/[^']+'", text), re.findall(r"'/audio/[^']+'", new)) if a != b)
    if new != text:
        with open(SW, 'w', encoding='utf-8', newline='\n') as f:
            f.write(new)
    return changed


def unpinned():
    """Story pages (not the ayah pages) whose word times are missing or were worked out from another master."""
    out = []
    folder = os.path.join(PUBLIC, 'stories')
    for name in sorted(os.listdir(folder)) if os.path.isdir(folder) else []:
        if not name.endswith('.json'):
            continue
        with open(os.path.join(folder, name), encoding='utf-8') as f:
            book = json.load(f)
        pages = [(book.get('clip'), book.get('titleTimesOf'), False, 'title')] + [
            (p.get('clip'), p.get('timesOf'), bool(p.get('quran')), f'page {i}') for i, p in enumerate(book.get('pages', []), 1)]
        for clip, of, quran, where in pages:
            wav = os.path.join(AUDIO, f'{clip}.wav') if clip else None
            if clip and not quran and os.path.exists(wav) and of != sha1(wav):
                out.append(f'{name[:-5]} {where}')
    return out


def main():
    check = '--check' in sys.argv
    manifest = load_manifest()
    todo, hashes = stale(manifest)
    loose = unpinned()
    if loose:
        print(f'{len(loose)} story page(s) have no word times pinned to their master recording: {", ".join(loose[:12])}'
              + (' ...' if len(loose) > 12 else '') + '\nRun, with the local site running: node tools/pin-story-times.js')
    if check:
        if loose:
            return 1
        if todo:
            print(f'{len(todo)} recording(s) have no up-to-date compressed copy: {", ".join(todo[:12])}'
                  + (' ...' if len(todo) > 12 else '') + '\nRun: python tools/compress-audio.py')
            return 1
        print(f'All {len(hashes)} recordings have their compressed copy.')
        return 0
    if todo:
        program = ffmpeg()
        if not program:
            print('FFmpeg is not installed, so the recordings cannot be compressed. Install it (winget install '
                  'Gyan.FFmpeg) or set FFMPEG to its path, then run this again.')
            return 1
        failed = []
        with ThreadPoolExecutor(max_workers=max(2, (os.cpu_count() or 4) - 1)) as pool:
            for rel, error in pool.map(lambda r: encode(program, r), todo):
                if error:
                    failed.append(f'{rel}: {error}')
                else:
                    manifest[rel] = hashes[rel]
        manifest = {k: manifest[k] for k in sorted(manifest) if k in hashes}
        with open(MANIFEST, 'w', encoding='utf-8', newline='\n') as f:
            json.dump(manifest, f, indent=0, sort_keys=True)
            f.write('\n')
        if failed:
            print('Not compressed:\n  ' + '\n  '.join(failed))
            return 1
    changed = point_files()
    wav = sum(os.path.getsize(os.path.join(AUDIO, r)) for r in hashes)
    m4a = sum(os.path.getsize(os.path.join(AUDIO, r[:-4] + '.m4a')) for r in hashes if os.path.exists(os.path.join(AUDIO, r[:-4] + '.m4a')))
    print(f'Recordings: {len(hashes)}; compressed now: {len(todo)}; FILES entries moved to .m4a: {changed}; '
          f'WAV {wav / 1e6:.1f} MB, its compressed copies {m4a / 1e6:.1f} MB.')
    return 1 if loose else 0


if __name__ == '__main__':
    sys.exit(main())
