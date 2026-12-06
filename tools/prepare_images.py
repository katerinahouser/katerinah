#!/usr/bin/env python3
"""Prepare uploaded images before Jekyll builds the site.

Runs on GitHub during every build (see .github/workflows/pages.yml):
- images wider or taller than 2000px are scaled down (only in the build, with --resize);
- a 1000px-wide copy is made in assets/images/small/ for phones;
- every image's width and height go into _data/images.json, which the
  page templates use for gallery layouts.
The files in the repository are never changed by the build.
"""
import json
import os
import shutil
import subprocess
import sys

from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMAGES = os.path.join(ROOT, 'assets', 'images')
SMALL = os.path.join(IMAGES, 'small')
DATA = os.path.join(ROOT, '_data', 'images.json')
MAX = 2000
SMALL_W = 1000
PICTURES = ('.jpg', '.jpeg', '.png', '.webp', '.gif')
VIDEOS = ('.mp4', '.webm', '.mov')


def save(im, path, fmt):
    if fmt == 'JPEG':
        im.convert('RGB').save(path, 'JPEG', quality=84, optimize=True, progressive=True)
    else:
        im.save(path, fmt, optimize=True)


def video_size(path):
    if not shutil.which('ffprobe'):
        return None
    out = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0',
                          '-show_entries', 'stream=width,height:stream_side_data=rotation',
                          '-of', 'json', path], capture_output=True, text=True)
    try:
        s = json.loads(out.stdout)['streams'][0]
        w, h = s['width'], s['height']
        rot = abs(int(next((d.get('rotation', 0) for d in s.get('side_data_list', [])), 0)))
        return (h, w) if rot in (90, 270) else (w, h)
    except (KeyError, IndexError, ValueError):
        return None


def main():
    resize = '--resize' in sys.argv
    os.makedirs(SMALL, exist_ok=True)
    data = {}
    for name in sorted(os.listdir(IMAGES)):
        path = os.path.join(IMAGES, name)
        ext = os.path.splitext(name)[1].lower()
        if not os.path.isfile(path):
            continue
        key = f'/assets/images/{name}'
        if ext in VIDEOS:
            size = video_size(path)
            if size:
                data[key] = {'w': size[0], 'h': size[1]}
            continue
        if ext not in PICTURES:
            continue
        try:
            im = Image.open(path)
            fmt = im.format
            animated = getattr(im, 'is_animated', False)
            if not animated:
                im = ImageOps.exif_transpose(im)
        except Exception as e:  # unreadable file: leave it for the browser
            print(f'skipped {name}: {e}')
            continue
        w, h = im.size
        if resize and not animated and max(w, h) > MAX:
            scale = MAX / max(w, h)
            im = im.resize((round(w * scale), round(h * scale)), Image.LANCZOS)
            w, h = im.size
            save(im, path, fmt)
            print(f'resized {name} to {w}x{h}')
        entry = {'w': w, 'h': h}
        if not animated and w > SMALL_W * 1.2:
            small = im.resize((SMALL_W, round(h * SMALL_W / w)), Image.LANCZOS)
            save(small, os.path.join(SMALL, name), fmt)
            entry['small'] = f'/assets/images/small/{name}'
        data[key] = entry
    os.makedirs(os.path.dirname(DATA), exist_ok=True)
    with open(DATA, 'w') as f:
        json.dump(data, f, indent=0, sort_keys=True)
    print(f'{len(data)} images and videos prepared')


if __name__ == '__main__':
    main()
