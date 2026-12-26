"""Exact text edits: file, then pairs. Fails loudly if a passage is missing."""
def sub(f, prs):
    s = open(f, encoding='utf-8').read()
    for a, b in prs:
        assert a in s, (f, a[:80])
        s = s.replace(a, b)
    open(f, 'w', encoding='utf-8', newline='\n').write(s)
