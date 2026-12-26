#!/usr/bin/env python3
"""Builds the course PDF.   python3 docs/course/build.py
Reads lessons/*.md, visuals.py and the REAL project files (every @code block is cut out of the
current file, so the code in the PDF always matches the project). Needs: pip install playwright, poppler-utils.
The order of the lessons is in course.json. Numbers and links are made from that order.
How to write a lesson: see README.md in this folder."""
import base64, html, json, re, subprocess, sys
from pathlib import Path

HERE = Path(__file__).parent
ROOT = HERE.parent.parent
sys.path.insert(0, str(HERE))
META = json.loads((HERE / 'course.json').read_text())
esc = html.escape
ORDER = [name for g in META['groups'] for name in g['lessons']]
NUMBER = {name: k for k, name in enumerate(ORDER, 1)}

SECRET = [(re.compile(r'sb_publishable_[\w-]+'), 'sb_publishable_(hidden)'),
          (re.compile(r'sb_secret_[A-Za-z0-9][\w-]+'), '(hidden)'),
          (re.compile(r'https://[a-z]{20}\.supabase\.co'), 'https://(hidden).supabase.co')]
TIGHT = {}  # lesson: 1 or 2, how much closer its lines are. 3: normal lines, quiz kept together

def hide(t):
    for a, b in SECRET: t = a.sub(b, t)
    return t

KEYS = set('import export from default const let var function return if else for of in while new await async try catch finally throw typeof null true false undefined this class extends break continue create table primary key references policy using with check begin end declare insert into values update set select where on conflict do not exists and or then loop revoke grant to alter enable row level security returns language as is'.split())
TOK = re.compile(r'(?P<c>/\*.*?\*/|(?<!:)//[^\n]*|--[^\n]*|<!--.*?-->|(?m:^\s*#[^\n]*))|(?P<s>`(?:\\.|[^`\\])*`|\'(?:\\.|[^\'\\\n])*\'|"(?:\\.|[^"\\\n])*")|(?P<n>\b\d[\d_.]*(?:e\d+)?\b)|(?P<t></?[A-Za-z][\w.]*|/>)|(?P<w>[A-Za-z_$][\w$]*)', re.S)
def colour(code, lang):
    out, at = [], 0
    for m in TOK.finditer(code):
        kind, text = m.lastgroup, m.group()
        if kind == 'c':
            if text.startswith('--') and lang not in ('sql', 'css'): continue
            if text.startswith('--') and lang == 'css': continue
            if text.lstrip().startswith('#') and lang not in ('sh', 'py'): continue
            if text.startswith('//') and lang in ('sh', 'sql', 'css', 'text'): continue
        if kind == 't' and lang not in ('jsx', 'html'): continue
        if kind == 'w':
            low = text.lower() if lang == 'sql' else text
            if low in KEYS and lang not in ('text', 'sh', 'css', 'html'): kind = 'k'
            elif code[m.end():m.end() + 1] == '(' and lang != 'text': kind = 'f'
            else: continue
        if lang == 'text' : continue
        out += [esc(code[at:m.start()]), f'<i class="{kind}">{esc(text)}</i>']
        at = m.end()
    out.append(esc(code[at:]))
    return ''.join(out)

def lines_html(code, lang):
    """One block for each line, so wrapped lines are pushed in and easy to follow."""
    rows, open_ = [], ''
    for line in colour(code, lang).split('\n'):
        body = open_ + line
        opened = re.findall(r'<i class="(\w)">|</i>', body)
        depth = ''
        for x in re.finditer(r'<i class="(\w)">|</i>', body): depth = x.group(1) or ''
        k = len(html.unescape(re.sub('<[^>]+>', '', body))) - len(html.unescape(re.sub('<[^>]+>', '', body)).lstrip())
        rows.append(f'<span class="ln" style="--k:{k}">{body}{"</i>" if depth else ""}</span>')
        open_ = f'<i class="{depth}">' if depth else ''
    return ''.join(rows)

def inline(t):
    keep = []
    def hold(x):
        keep.append(x); return f'\x00{len(keep) - 1}\x00'
    t = re.sub(r'`([^`]+)`', lambda m: hold(f'<code>{esc(hide(m[1]))}</code>'), t)
    def ref(m):  # [[login]] is "lesson 23", at the start of a sentence "Lesson 23". [[#login]] is only the number
        if m[2] not in NUMBER: raise SystemExit(f'link to a lesson that does not exist: {m[2]}')
        before = t[:m.start()]
        word = '' if m[1] else 'Lesson ' if not before or re.search(r'[.?!]"? $', before) else 'lesson '
        return hold(f'<a class="ref" href="#{m[2]}">{word}{NUMBER[m[2]]}</a>')
    t = re.sub(r'\[\[(#?)([\w-]+)\]\]', ref, t)
    t = re.sub(r'\[([^\]]+)\]\((https?://[^)]+)\)', lambda m: hold(f'<a href="{esc(m[2])}">{esc(m[1])}</a>'), t)
    t = esc(t, quote=False)
    t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
    return re.sub('\x00(\\d+)\x00', lambda m: keep[int(m[1])], t)

LANG = {'.jsx': 'jsx', '.js': 'js', '.css': 'css', '.sql': 'sql', '.html': 'html', '.json': 'js', '.cjs': 'js', '.md': 'text'}
def cut(path, start, end):
    f = ROOT / path
    rows = f.read_text().split('\n')
    a = next((i for i, r in enumerate(rows) if re.search(start, r)), None)
    if a is None: raise SystemExit(f'{path}: start not found: {start}')
    if end.startswith('+'): b = a + int(end[1:]) - 1
    else:
        b = next((i for i in range(a, len(rows)) if re.search(end, rows[i])), None)
        if b is None: raise SystemExit(f'{path}: end not found: {end}')
    part = rows[a:b + 1]
    pad = min((len(r) - len(r.lstrip()) for r in part if r.strip()), default=0)
    return '\n'.join(r[pad:] for r in part), a + 1, b + 1, LANG.get(f.suffix, 'text')

def picture(name):
    f = next((p for p in (HERE / 'images' / f'{name}.jpg', HERE / 'images' / f'{name}.png', ROOT / name) if p.exists()), None)
    if not f: raise SystemExit(f'picture not found: {name}')
    kind = 'png' if f.suffix == '.png' else 'jpeg'
    return f'data:image/{kind};base64,' + base64.b64encode(f.read_bytes()).decode()

def shots(spec):
    """@shots name | caption | x,y label | x,y label ;; next picture"""
    out, n = [], 0
    for one in spec.split(';;'):
        name, caption, *marks = [x.strip() for x in one.split('|')]
        pins, legend = '', ''
        for m in marks:
            pos, label = m.split(' ', 1); x, y = pos.split(','); n += 1
            pins += f'<b class="pin" style="left:{x}%;top:{y}%">{n}</b>'
            legend += f'<li><b class="pin in">{n}</b><span>{inline(label)}</span></li>'
        out.append(f'<figure class="phone"><div class="frame"><img src="{picture(name)}" alt="">{pins}</div><figcaption>{inline(caption)}</figcaption>{f"<ul class=legend>{legend}</ul>" if legend else ""}</figure>')
    return f'<div class="shots n{len(out)}">{"".join(out)}</div>'

def blocks(lines, lesson, quiz):
    import visuals
    out, i, n = [], 0, len(lines)
    def take(test):
        nonlocal i
        got = []
        while i < n and test(lines[i]): got.append(lines[i]); i += 1
        return got
    while i < n:
        s = lines[i].rstrip()
        if not s.strip(): i += 1; continue
        if s.startswith('### '): out.append(f'<h4>{inline(s[4:])}</h4>'); i += 1
        elif s.startswith('## '): out.append(f'<h3>{inline(s[3:])}</h3>'); i += 1
        elif s.startswith('- '):
            rows = take(lambda r: r.startswith('- ')); out.append('<ul>' + ''.join(f'<li>{inline(r[2:])}</li>' for r in rows) + '</ul>')
        elif re.match(r'\d+\. ', s):
            rows = take(lambda r: re.match(r'\d+\. ', r)); out.append('<ol>' + ''.join(f'<li>{inline(r.split(". ", 1)[1])}</li>' for r in rows) + '</ol>')
        elif s.startswith('|'):
            rows = [[c.strip() for c in r.strip().strip('|').split('|')] for r in take(lambda r: r.startswith('|'))]
            head, *body = [r for r in rows if not all(re.fullmatch(r':?-+:?', c or '-') for c in r)]
            wide = len(head)
            for r in body:
                if len(r) != wide: raise SystemExit(f'{lesson}: table row has {len(r)} cells, not {wide}: {r}')
            out.append('<table class="c%d"><thead><tr>' % wide + ''.join(f'<th>{inline(c)}</th>' for c in head) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td>{inline(c)}</td>' for c in r) + '</tr>' for r in body) + '</tbody></table>')
        elif s.startswith('@'):
            word, _, rest = s[1:].partition(' '); i += 1
            if word == 'goal': out.append(f'<div class="goal"><b>Goal</b><p>{inline(rest)}</p></div>')
            elif word == 'like': out.append(f'<div class="like"><b>Think of it like this</b><p>{inline(rest)}</p></div>')
            elif word == 'first': out.append(f'<p class="first">{inline(rest)}</p>')
            elif word == 'note': out.append(f'<div class="note"><p>{inline(rest)}</p></div>')
            elif word == 'app': out.append(f'<div class="inapp"><b>Does our app need this?</b><p>{inline(rest)}</p></div>')
            elif word == 'miss':
                rows = take(lambda r: r.startswith('- ')); out.append('<h3>Common mistakes</h3><ul>' + ''.join(f'<li>{inline(r[2:])}</li>' for r in rows) + '</ul>')
            elif word == 'words':
                rows = take(lambda r: r.startswith('- ')); out.append('<dl>' + ''.join('<div class="gl">' + inline('**' + r[2:].replace(': ', '**: ', 1)) + '</div>' for r in rows) + '</dl>')
            elif word == 'need':
                rows = take(lambda r: r.startswith('- ')); out.append('<div class="need"><b>Words you need here</b><ul>' + ''.join('<li>' + inline('**' + r[2:].replace(': ', '**: ', 1)) + '</li>' for r in rows) + '</ul></div>')
            elif word == 'subject': out.append(f'<div class="subject"><b>Which CS subject is this?</b><p>{inline(rest)}</p></div>')
            elif word == 'interview': out.append(f'<div class="talk"><b>How to say this in an interview</b><p>{inline(rest)}</p></div>')
            elif word == 'do': out.append(f'<div class="do"><b>Try it</b><p>{inline(rest)}</p></div>')
            elif word == 'vis':
                name, _, cap = rest.partition(' | '); out.append(f'<figure class="vis">{getattr(visuals, name.strip())()}{f"<figcaption>{inline(cap)}</figcaption>" if cap else ""}</figure>')
            elif word == 'shots': out.append(shots(rest))
            elif word == 'space': out.append(f'<div class="space"><b>Space for a picture</b><p>{inline(rest)}</p></div>')
            elif word == 'code':
                path, start, end, cap = [x.strip() for x in rest.split(' :: ')]
                code, a, b, lang = cut(path, start, end)
                out.append(f'<figure class="code real{' short' if code.count(chr(10)) < 19 else ''}"><figcaption><b>Real code</b> <span>{esc(path)}</span> <em>lines {a} to {b}</em></figcaption><pre>{lines_html(hide(code), lang)}</pre>{f"<p>{inline(cap)}</p>" if cap else ""}</figure>')
            elif word == 'ex':
                lang, _, cap = rest.partition(' :: ')
                body = take(lambda r: r.strip() != '@end'); i += 1
                out.append(f'<figure class="code ex{' short' if len(body) < 19 else ''}"><figcaption><b>Example, not our code</b> <span>{inline(cap)}</span></figcaption><pre>{lines_html(chr(10).join(body), lang)}</pre></figure>')
            elif word == 'quiz':
                asked, told = [], []  # all questions then all answers, or one after the other: both work
                while i < n and lines[i][:2] in ('? ', '= '):
                    (asked if lines[i][0] == '?' else told).append(lines[i][2:]); i += 1
                qs = list(zip(asked, told)) if len(asked) == len(told) else []
                if not 3 <= len(qs) <= 5: raise SystemExit(f'{lesson}: quiz needs 3 to 5 questions with answers')
                quiz[lesson] = qs
                out.append(f'<section class="quiz"><h3>Quick quiz</h3><ol>' + ''.join(f'<li>{inline(q)}</li>' for q, _ in qs) + f'</ol><p class="go">Answers: <a href="#ans-{lesson}">end of the course, lesson {NUMBER[lesson]}</a></p></section>')
            else: raise SystemExit(f'{lesson}: unknown block @{word}')
        else:
            rows = take(lambda r: r.strip() and not re.match(r'(#|- |\||@|\d+\. )', r))
            out.append(f'<p>{inline(" ".join(r.strip() for r in rows))}</p>')
    return '\n'.join(out)

def read_lessons():
    """(name, title, minutes, kind, lines) in reading order. kind: app (teal) or extra (orange)."""
    known = {f.stem for f in (HERE / 'lessons').glob('*.md') if not re.match(r'[A-Z]+$', f.stem)}
    if known != set(ORDER): raise SystemExit(f'lessons and course.json do not match: {known ^ set(ORDER)}')
    found = []
    for name in ORDER:
        head, *rest = (HERE / 'lessons' / f'{name}.md').read_text().split('\n')
        m = re.match(r'# (.+?) \| (\d+) min \| (app|extra)$', head)
        if not m: raise SystemExit(f'{name}.md: first line must be "# Title | 20 min | app" (or extra)')
        has = lambda w: any(r.startswith(w) for r in rest)
        if m[3] == 'app' and not (has('@subject') and has('@interview')) and name != 'interview': raise SystemExit(f'{name}.md: needs @subject and @interview')
        if m[3] == 'extra' and not has('@app'): raise SystemExit(f'{name}.md: needs @app')
        found.append((name, m[1], int(m[2]), m[3], rest))
    return found

def page(pages):
    import visuals
    quiz, body = {}, {}
    lessons = read_lessons()
    space = lambda name: ('', ' tight', ' tight tighter', ' whole-quiz')[TIGHT.get(name, 0)]
    for name, title, mins, kind, rest in lessons:
        body[name] = f'<article class="lesson {kind}{space(name)}" id="{name}"><header><p class="no">Lesson {NUMBER[name]}<span>{mins} minutes</span></p><h2>{esc(title)}</h2>{"<p class=badge>Extra: not in our app yet</p>" if kind == "extra" else ""}</header>{blocks(rest, name, quiz)}</article>'
    gap_title, *gap = (HERE / 'lessons' / 'GAP.md').read_text().split('\n')
    gap_title = gap_title[2:]
    gap = f'<article class="lesson extra{space('GAP')}" id="GAP"><header><p class="no">Before the other extras</p><h2>{esc(gap_title)}</h2></header>{blocks(gap, "GAP", quiz)}</article>'
    num = lambda k: pages.get(k, '')
    kinds = {l[0]: l[3] for l in lessons}; titles = {l[0]: l[1] for l in lessons}; time = {l[0]: l[2] for l in lessons}
    def toc(group):
        first = f'<li><a href="#GAP"><b></b><span>{esc(gap_title)}</span><em></em><i>{num("GAP")}</i></a></li>' if group['colour'] == 'extra' else ''
        return f'<h3 class="{group["colour"]}">{esc(group["title"])}</h3><ol class="toc">' + first + ''.join(f'<li class="{kinds[i]}"><a href="#{i}"><b>{NUMBER[i]}</b><span>{esc(titles[i])}</span><em>{time[i]} min</em><i>{num(i)}</i></a></li>' for i in group['lessons']) + '</ol>'
    def part(k, group):
        n = len(group['lessons'])
        return f'<section class="part {group["colour"]}" id="PART{k}"><p>{"Lessons " + str(NUMBER[group["lessons"][0]]) + " to " + str(NUMBER[group["lessons"][-1]]) if n > 1 else "Lesson " + str(NUMBER[group["lessons"][0]])}</p><h2>{esc(group["title"])}</h2><p class="d">{esc(group["words"])}</p></section>' + (gap if group['colour'] == 'extra' else '') + ''.join(body[i] for i in group['lessons'])
    ends = []
    for f in sorted((HERE / 'lessons').glob('Z*.md')):
        head, *rest = f.read_text().split('\n'); id_, title = re.match(r'# (\w+) (.+)$', head).groups()
        ends.append((id_, title, blocks(rest, id_, quiz)))
    answers = ''.join(f'<section class="ans {kinds[i]}" id="ans-{i}"><h4><a href="#{i}">{NUMBER[i]} {esc(titles[i])}</a></h4><ol>' + ''.join(f'<li>{inline(a)}</li>' for _, a in quiz[i]) + '</ol></section>' for i in ORDER if i in quiz)
    order = ['ZTOP', 'ZGLOS', 'ZCHEAT']
    def back(keys): return ''.join(f'<article class="back {k.lower()}" id="{k}"><h2>{esc(t)}</h2>{b}</article>' for want in keys for k, t, b in ends if k == want)
    extra_toc = '<ol class="toc end">' + ''.join(f'<li><a href="#{k}"><b></b><span>{esc(t)}</span><em></em><i>{num(k)}</i></a></li>' for k, t in [(k, t) for want in order for k, t, _ in ends if k == want] + [('ANSWERS', 'Quiz answers')] + [(k, t) for k, t, _ in ends if k not in order]) + '</ol>'
    checks = ''.join(f'<li class="{kinds[i]}"><u></u><b>{NUMBER[i]}</b><span>{esc(titles[i])}</span></li>' for i in ORDER)
    count_of = lambda kind: sum(k == kind for k in kinds.values())
    mins = sum(l[2] for l in lessons)
    font = lambda p: base64.b64encode((ROOT / 'src/fonts' / p).read_bytes()).decode()
    fonts = ''.join(f'@font-face{{font-family:{n};font-weight:{w};src:url(data:font/woff2;base64,{font(p)})}}' for n, w, p in [('Geist', 600, 'geist-600.woff2'), ('Atkinson', 400, 'atkinson-400.woff2'), ('Atkinson', 700, 'atkinson-700.woff2')])
    out = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{esc(META["title"])}</title><style>{fonts}{(HERE / "style.css").read_text()}</style></head><body>
<section class="cover"><div><h1>{esc(META["title"])}</h1><p class="sub">{esc(META["subtitle"])}</p></div><img src="{picture('home-dark')}" alt=""><p class="ver"><b>Version {META["version"]}</b><br>{META["date"]}<br>{count_of("app")} lessons about our app, {count_of("extra")} extra lessons</p></section>
<section class="front" id="CONTENTS"><h2>Contents</h2><p class="key"><b class="app">Teal</b> lessons are about our app. <b class="extra">Orange</b> lessons are extras: not in our app yet.</p>{"".join(toc(g) for g in META["groups"])}<h3>At the end</h3>{extra_toc}</section>
<section class="front" id="HOW"><h2>How to use this course</h2>{blocks((HERE / "lessons" / "START.md").read_text().split(chr(10)), "START", quiz)}</section>
<section class="front" id="CHECK"><h2>Progress checklist</h2><p>Tick a box only when you can explain the lesson aloud without looking. All {len(lessons)} lessons together take about {-(-mins // 60)} hours.</p><ul class="checks">{checks}</ul></section>
{"".join(part(k, g) for k, g in enumerate(META["groups"], 1))}
{back(order)}<article class="back" id="ANSWERS"><h2>Quiz answers</h2>{answers}</article>{back([k for k, _, _ in ends if k not in order])}
</body></html>'''
    return out, [l[0] for l in lessons] + ['GAP'] + [k for k, _, _ in ends] + ['ANSWERS']

def check_names():
    """Every file name in a lesson must be a real file of the project. Names in examples are skipped."""
    real = {str(f.relative_to(ROOT)) for d in ('src', 'tests', 'database', 'design', 'public', 'tools', '.claude') for f in (ROOT / d).rglob('*')} | {f.name for f in ROOT.iterdir()}
    names = {Path(r).name for r in real}
    for f in sorted((HERE / 'lessons').glob('*.md')):
        text = re.sub(r'@ex .*?@end', '', f.read_text(), flags=re.S)
        for t in set(re.findall(r'`([\w./-]+\.(?:jsx?|cjs|css|md|sql|json|html))`', text)):
            if (t not in real) if '/' in t else (t not in names): print(f'WRONG FILE NAME in {f.name}: {t}')

def ends_short(pdf, start, stop):
    """True if the last page of a lesson is nearly empty."""
    if stop <= start: return False
    out = subprocess.run(['pdftotext', '-layout', '-f', str(stop), '-l', str(stop), str(pdf), '-'], capture_output=True, text=True).stdout
    return len([l for l in out.split('\n') if l.strip()]) < 14

def main():
    from playwright.sync_api import sync_playwright
    pdf = HERE / META['file']
    pages = {}
    check_names()
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page()
        for turn in range(6):
            doc, ids = page(pages)
            before_part = {g['lessons'][-1] for g in META['groups'][:-1]}  # a coloured page comes after these
            (HERE / 'course.html').write_text(doc)
            g.goto((HERE / 'course.html').as_uri()); g.evaluate('document.fonts.ready')
            if turn == 0:
                g.set_viewport_size({'width': 680, 'height': 1000}); g.emulate_media(media='print')
                bad = g.evaluate('''() => [...document.querySelectorAll('article *, .front *')].filter(e => e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline' && e.clientWidth).map(e => e.className + ': ' + e.textContent.slice(0, 60))''')
                if bad: print('TOO WIDE:', *bad[:20], sep='\n  ')
            g.pdf(path=str(pdf), prefer_css_page_size=True, print_background=True, outline=True, tagged=True)
            new = find_pages(pdf, ids)
            order = sorted(new.items(), key=lambda kv: kv[1]); nxt = {k: order[i + 1][1] for i, (k, _) in enumerate(order[:-1])}
            short = {k: ends_short(pdf, new[k], nxt[k] - (2 if k in before_part else 1)) for k in new if k in NUMBER or k == 'GAP'}
            if turn < 2:  # a little less space between lines where that saves a nearly empty page
                for k, yes in short.items():
                    if yes: TIGHT[k] = turn + 1
            elif turn == 2:  # where that did not help: normal space again, and the quiz stays together
                TIGHT.update({k: 3 for k, yes in short.items() if yes and k in TIGHT})
                print('Closer lines in:', ', '.join(f'{NUMBER.get(k, k)} ({v})' for k, v in sorted(TIGHT.items(), key=lambda x: NUMBER.get(x[0], 0)) if v < 3) or 'none')
            elif new == pages: break
            pages = new
        b.close()
    print(f'{pdf.name}: {count(pdf)} pages, {pdf.stat().st_size / 1e6:.1f} MB, turns {turn + 1}')

def count(pdf): return int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout)[1])

def find_pages(pdf, ids):
    from pypdf import PdfReader
    r = PdfReader(str(pdf)); at = {}
    for name, dest in r.named_destinations.items():
        k = name.lstrip('/')
        if k in ids: at[k] = r.get_destination_page_number(dest) + 1
    miss = [i for i in ids if i not in at]
    if miss: print('no page found for', miss)
    return at

if __name__ == '__main__': main()
