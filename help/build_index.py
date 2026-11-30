#!/usr/bin/env python3
"""Builds help/index.json from topics.json and every help/*.md (files starting with _ are skipped)."""
import json, os, re, sys, datetime
here = os.path.dirname(os.path.abspath(__file__))
topics = json.load(open(os.path.join(here, 'topics.json'), encoding='utf-8'))
known = {t['id'] for t in topics}
arts, warn = [], []
for fn in sorted(os.listdir(here)):
    if not fn.endswith('.md') or fn.startswith('_'):
        continue
    raw = open(os.path.join(here, fn), encoding='utf-8').read().replace('\r\n', '\n')
    m = re.match(r'^---\n(.*?)\n---\n?(.*)$', raw, re.S)
    meta, body = ({}, raw) if not m else ({}, m.group(2))
    if m:
        for line in m.group(1).split('\n'):
            k, _, v = line.partition(':')
            if k.strip():
                meta[k.strip().lower()] = v.strip()
    slug = fn[:-3]
    if not meta.get('title'):
        warn.append(fn + ': no title, using the file name')
    if meta.get('topic') not in known:
        warn.append(fn + ': topic "%s" is not in topics.json' % meta.get('topic'))
    try:
        order = float(meta.get('order', 99))
    except ValueError:
        order = 99
    arts.append({
        'slug': slug,
        'title': meta.get('title') or slug.replace('-', ' ').capitalize(),
        'topic': meta.get('topic', ''),
        'order': order,
        'popular': meta.get('popular', '').lower() in ('yes', 'true', '1'),
        'summary': meta.get('summary', ''),
        'keywords': meta.get('keywords', ''),
        'body': body.strip(),
    })
out = {'built': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'), 'topics': topics, 'articles': arts}
json.dump(out, open(os.path.join(here, 'index.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for w in warn:
    print('warning:', w, file=sys.stderr)
print('help/index.json: %d articles' % len(arts))
