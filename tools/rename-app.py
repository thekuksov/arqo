"""Renames Poki to Arqo in user-visible text: Swift/Rust string literals and .xcstrings catalogues.
Identifiers, module names, comments and file names keep the original names, so upstream fixes still apply."""
import json, pathlib, re, sys
KEEP = re.compile(r'(?!)')  # nothing keeps the old name
WORD = re.compile(r'(?<![A-Za-z0-9_./-])Poki(?![A-Za-z0-9_./-]*(?:\.app|\.ipa|\.appex))(?![A-Za-z0-9_-])')
def words(s):
    out, i = [], 0
    for m in WORD.finditer(s):
        out.append(s[i:m.start()]); out.append('Poki' if KEEP.match(s, m.start()) else 'Arqo'); i = m.end()
    return ''.join(out) + s[i:]
def code(src, swift=True):
    """Copies source, changing only the text of string literals (not interpolated code)."""
    out, i, n = [], 0, len(src)
    def string(i, hashes):
        q = '"""' if swift and src.startswith('"""', i) else '"'
        end = q + '#' * hashes; esc = '\\' + '#' * hashes
        out.append(q); i += len(q); buf = i
        def flush(j): out.append(words(src[buf:j]))
        while i < n:
            if src.startswith(end, i): flush(i); out.append(end); return i + len(end)
            if swift and src.startswith(esc + '(', i):
                flush(i); out.append(esc + '('); i = parens(i + len(esc) + 1); buf = i; continue
            if src.startswith(esc, i) and (swift or not hashes): i += len(esc) + 1; continue
            i += 1
        raise ValueError('unterminated string')
    def step(i):
        if src.startswith('//', i):
            j = src.find('\n', i); j = n if j < 0 else j; out.append(src[i:j]); return j
        if src.startswith('/*', i):
            d, j = 1, i + 2
            while d and j < n:
                if src.startswith('/*', j): d += 1; j += 2
                elif src.startswith('*/', j): d -= 1; j += 2
                else: j += 1
            out.append(src[i:j]); return j
        if src[i] == '#' and swift:
            m = re.match(r'(#+)"', src[i:i+12])
            if m: out.append(m[1]); return string(i + len(m[1]), len(m[1]))
        if not swift and src[i] == 'r':
            m = re.match(r'r(#*)"', src[i:i+12])
            if m and not (i and (src[i-1].isalnum() or src[i-1] == '_')): out.append('r' + m[1]); return string(i + 1 + len(m[1]), len(m[1]))
        if not swift and src[i] == "'":
            m = re.match(r"'(\\.[^']*|[^\\'])'", src[i:i+14])
            if m: out.append(m[0]); return i + len(m[0])
        if src[i] == '"': return string(i, 0)
        out.append(src[i]); return i + 1
    def parens(i):
        d = 1
        while i < n:
            if src[i] == '(': d += 1
            elif src[i] == ')':
                d -= 1
                if not d: out.append(')'); return i + 1
            i = step(i)
        raise ValueError('unterminated interpolation')
    while i < n: i = step(i)
    return ''.join(out)
def tree(v):
    if isinstance(v, str): return words(v)
    if isinstance(v, list): return [tree(x) for x in v]
    if isinstance(v, dict): return {words(k): tree(x) for k, x in v.items()}
    return v
changed = 0
for root, pat in [('native/ios-app','*.swift'),('native/ios','*.swift'),('native/launcher/src','*.rs')]:
    for p in pathlib.Path(root).rglob(pat):
        s = p.read_bytes().decode('utf8')
        try: t = code(s, pat == '*.swift')
        except ValueError as e: print('SKIPPED', p, e); continue
        if t != s: p.write_bytes(t.encode('utf8')); changed += 1
for p in pathlib.Path('native').rglob('*.xcstrings'):
    s = p.read_bytes().decode('utf8'); d = json.loads(s); t = tree(d)
    assert len(t['strings']) == len(d['strings']), f'key clash in {p}'
    if t != d: p.write_bytes((json.dumps(t, ensure_ascii=False, indent=2, separators=(',', ' : ')) + '\n').encode('utf8')); changed += 1
print('files changed:', changed)
