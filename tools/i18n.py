"""Translations helper. Russian is the source language; English lives in js/lang-en.js.

Write new texts in the code as _t('русский текст','English text'), then run from the project folder:

    python3 tools/i18n.py extract   # moves the English into js/lang-en.js and leaves _t('русский текст') in the code
    python3 tools/i18n.py check     # every _t('…') key has an English entry; lists keys no longer used
    python3 tools/i18n.py prune     # removes the unused keys from js/lang-en.js

Static texts of index.html are translated by their exact text in the "h" part of the dictionary.
"""
import glob, json, re, sys

DICT = 'js/lang-en.js'
SOURCES = sorted(glob.glob('js/game/*.js')) + ['js/art.js']
PAIR = re.compile(r"_t\('((?:[^'\\]|\\.)*)','((?:[^'\\]|\\.)*)'\)")
ONE = re.compile(r"_t\('((?:[^'\\]|\\.)*)'\)")
HEAD = '/* English texts: s = strings used in the game code (Russian → English), h = static texts of index.html */\nwindow.EN_DICT='


def load():
    s = open(DICT, encoding='utf-8').read()
    return json.loads(s[s.index('window.EN_DICT=') + 15:].rstrip().rstrip(';'))


def save(d):
    open(DICT, 'w', encoding='utf-8').write(HEAD + json.dumps(d, ensure_ascii=False, indent=0) + ';\n')


def keys_in_code():
    k = set()
    for f in SOURCES:
        k |= set(ONE.findall(open(f, encoding='utf-8').read()))
    return k


def extract():
    d = load()
    for f in SOURCES:
        s = open(f, encoding='utf-8').read()
        for ru, en in PAIR.findall(s):
            if ru in d['s'] and d['s'][ru] != en:
                print('CONFLICT', ru, '|', d['s'][ru], '|', en)
            d['s'][ru] = en
        open(f, 'w', encoding='utf-8').write(PAIR.sub(lambda m: "_t('" + m.group(1) + "')", s))
    save(d)
    print(len(d['s']), 'strings,', len(d['h']), 'static texts')


def check():
    d, k = load(), keys_in_code()
    missing = sorted(x for x in k if x not in d['s'])
    unused = sorted(x for x in d['s'] if x not in k)
    print('keys', len(k), '· missing', len(missing), missing[:10], '· unused', len(unused), unused[:5])
    return 1 if missing else 0


def prune():
    d, k = load(), keys_in_code()
    gone = [x for x in list(d['s']) if x not in k]
    for x in gone:
        del d['s'][x]
    save(d)
    print('removed', len(gone))


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'check'
    sys.exit({'extract': extract, 'check': check, 'prune': prune}[cmd]() or 0)
