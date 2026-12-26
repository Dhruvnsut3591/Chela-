"""The diagrams and charts of the course. Each function gives back HTML. Lessons use them with  @vis name | caption
Charts read real numbers from the project, so they stay true when the course is built again."""
import re, subprocess
from pathlib import Path
ROOT = Path(__file__).parent.parent.parent

def arrow(w=17, back=False):
    d = f'M1 5H{w-2}M{w-6} 1.5L{w-2} 5L{w-6} 8.5'
    if back: d = f'M{w-1} 5H2M6 1.5L2 5L6 8.5'
    return f'<svg width="{w}pt" height="10pt" viewBox="0 0 {w} 10"><path d="{d}" fill="none" stroke="#0a0d14" stroke-width="1.3"/></svg>'
def box(title, text='', kind=''): return f'<div class="box {kind}"><b>{title}</b>{text}</div>'
def chain(*boxes, more=False):
    if len(boxes) > 5:  # too many for one line: two rows, and the first row ends with an arrow
        half = (len(boxes) + 1) // 2
        return rows(chain(*boxes[:half], more=True), chain(*boxes[half:]))
    end = f'<span class="ar">{arrow()}</span>' if more else ''
    return '<div class="chain">' + f'<span class="ar">{arrow()}</span>'.join(box(*b) for b in boxes) + end + '</div>'
def rows(*chains): return '<div class="stack">' + ''.join(chains) + '</div>'
def stack(*boxes): return '<div class="stack">' + ''.join(box(*b) for b in boxes) + '</div>'
def cols(n, *boxes): return f'<div class="{n}">' + ''.join(box(*b) for b in boxes) + '</div>'
def tl(*items):
    return '<div class="tl">' + ''.join(f'<b>{a}</b><i class="{"last" if k == len(items)-1 else ""}"></i><span>{b}</span>' for k, (a, b) in enumerate(items)) + '</div>'
def bars(data, unit='', two=()):
    top = max(v for _, v in data)
    return '<div class="bars">' + ''.join(f'<span>{n}</span><u class="{"two" if n in two else ""}" style="width:{100*v/top:.1f}%"></u><em>{v:,}{unit}</em>' for n, v in data) + '</div>'
def steps(actors, msgs):
    """msgs: (from, to, words). The same number twice is something that actor does alone."""
    n = len(actors)
    out = f'<div class="steps" style="grid-template-columns:repeat({n},1fr)">' + ''.join(f'<div class="who">{a}</div>' for a in actors)
    for k, (a, b, words) in enumerate(msgs, 1):
        lo, hi = min(a, b), max(a, b)
        style = f'grid-row:{k+1};grid-column:{lo+1}/{hi+2}'
        if a == b: out += f'<div class="msg own" style="{style}"><strong>{k}.</strong> {words}</div>'
        else:
            pts = 'M3 50H97' ; head = 'M92 15L98 50L92 85' if b > a else 'M8 15L2 50L8 85'
            out += f'<div class="msg" style="{style};padding-left:{50/(hi-lo+1):.0f}%;padding-right:{50/(hi-lo+1):.0f}%"><strong>{k}.</strong> {words}<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="{pts}{head}" fill="none" stroke="#0a0d14" stroke-width="1.3" vector-effect="non-scaling-stroke"/></svg></div>'
    return out + '</div>'
def tree(*rows): return '<div class="tree">' + ''.join(f'<code class="{"d" if a.rstrip().endswith("/") else ""}">{a}</code><span>{b}</span>' for a, b in rows) + '</div>'
def table(name, *rows): return f'<div class="db"><b>{name}</b>' + ''.join(f'<div><span>{a}</span><span>{b}</span></div>' for a, b in rows) + '</div>'

def git(*a): return subprocess.run(['git', *a], cwd=ROOT, capture_output=True, text=True).stdout

# ---------- About our app ----------
def status():
    text = (ROOT / 'WHAT_I_WANT.md').read_text()
    rows_ = [r.split('|')[2].strip() for r in text.split('\n') if r.startswith('| ') and r.count('|') == 3 and not r.startswith(('| What', '| ---'))]
    count = {k: sum(r.startswith(k) for r in rows_) for k in ('DONE', 'SAMPLE', 'NEXT', 'LATER')}
    count['SAMPLE'] += sum(r.startswith('Each option') for r in rows_); count['DONE'] += sum(r.startswith('Tick box') for r in rows_)
    names = {'DONE': 'Done', 'SAMPLE': 'Screen works, answer is a sample', 'NEXT': 'Next (Stage 2B)', 'LATER': 'Later (Stage 3 or after)'}
    return bars([(names[k], v) for k, v in count.items()])
def stages():
    return chain(('Stage 1', 'Design<br><strong>done</strong>', 'on'), ('Stage 2A', 'Working app<br><strong>done</strong>', 'on'), ('Stage 3, start', 'Login and online saving<br><strong>done</strong>', 'on'), ('Next', 'Real AI, or Stage 2B<br><strong>waiting for you</strong>', 'later'))
def restaurant():
    return rows(chain(('You', 'the guest'), ('Dining room', 'Frontend: screens and buttons', 'tint'), ('Waiter', 'API: carries the order'), ('Kitchen', 'Backend: does the hidden work', 'tint'), ('Store room', 'Database: keeps things')),
                cols('two', ('The building', 'Hosting: where it all stands, open day and night'), ('The guard at the door', 'Login: lets in only the right person')))
def today_map():
    return rows(box('Your phone', 'Chela runs here. It saves here first. Photos, videos and PDFs stay here.', 'on'),
                cols('two', ('Render: the host', 'Gives your phone the app files when it opens Chela. It never sees your chats.', 'tint'), ('Supabase: login and database', 'Checks your password. Keeps a locked copy of your roadmaps, chats and skills.', 'tint')),
                cols('two', ('GitHub: the code', 'Every save on <strong>main</strong> goes to Render by itself.'), ('AI models: not connected', 'Gemini, Groq and OpenRouter come later, behind a server.', 'later')))
def page_layers():
    return cols('three', ('HTML', 'The bones: what is on the page. A title, a button, a box.'), ('CSS', 'The clothes: colour, size, place.', 'tint'), ('JavaScript', 'The muscles: what happens when you tap.', 'on'))
def jsx_to_screen():
    return chain(('Data', '3 menu items in a list'), ('Component', 'the function Nav', 'tint'), ('JSX', 'a button for each item'), ('Screen', 'Home, Roadmap, Drafts', 'on'))
def inside_tools():
    return stack(('What you see', 'Our own screens, colours, dots and words', 'on'), ('React 19', 'Keeps the screen the same as the data', 'tint'), ('Vite 8', 'Runs the app while we build, then packs it into small files', 'tint'), ('The browser on your phone', 'Chrome gives us saving, the graphics chip, offline use and the icon'))
def sizes():
    groups = {}
    for f in list((ROOT / 'src').rglob('*')) + list((ROOT / 'tests').rglob('*')):
        if f.suffix not in ('.js', '.jsx', '.css', '.cjs'): continue
        p = f.relative_to(ROOT).parts; k = p[1] if p[0] == 'src' and len(p) > 2 else ('tests' if p[0] == 'tests' else 'start files')
        groups[k] = groups.get(k, 0) + len(f.read_text().split('\n')) - 1
    data = sorted(groups.items(), key=lambda x: -x[1])
    return bars([(f'<code>{k}</code>', v) for k, v in data], ' lines')
def services():
    return rows(chain(('You and Claude', 'write the change'), ('GitHub', 'keeps every version', 'tint'), ('Render', 'builds and shows it', 'tint'), ('Your phone', 'gets the new version', 'on')),
                chain(('Your phone', 'after a change', 'on'), ('Supabase login', 'gives a pass'), ('Supabase database', 'keeps the copy', 'tint')),
                chain(('Later: our server', 'keeps the AI keys', 'later'), ('Later: Gemini, then a backup', 'writes answers', 'later'), ('Later: n8n', 'reminders', 'later'), ('Later: Capacitor', 'Android widgets', 'later')))
def journey1():
    return tl(('22 Dec, 2:29 pm', 'First message: a free personal app, widgets, study, roadmap, reminders. "Don\'t start making it."'),
              ('3:15 to 3:31 pm', 'The whole idea by voice. Best free model for each job. A first map. The widget question.'),
              ('3:34 to 3:41 pm', 'You share ChatGPT\'s plan, choose it over my smaller one, and get the first guide.'),
              ('23 Dec, 1:43 am', 'Your first n8n automation runs: clock, weather, table.'),
              ('1:55 am', 'The name <strong>Chela</strong>. The five Instagram channels stay outside the app.'),
              ('12:28 pm', 'You make the GitHub repo. Commit 1.'),
              ('1:43 pm', 'You paste your own long prompt into Claude Code.'),
              ('1:50 pm', 'First picture: retro matchbox look. You say "Change the look".'),
              ('2:01 pm', '"Nah it look cartonish." The cartoon robot is rejected.'),
              ('2:03 pm', 'You pick the particle face and ask for an orbit like OpenRouter.'),
              ('2:10 pm', 'The human face looks ugly to you. It becomes the clean robot head.'),
              ('2:30 pm', '<strong>"Approved."</strong> Stage 1 goes to main.'))
def journey2():
    return tl(('23 Dec, 2:45 pm', 'Stage 2A: the first working app, 66 files changed'),
              ('7:43 pm', 'You ask for the new look: only the robot on Home, many roadmaps, Drafts with a beagle'),
              ('8:24 pm', 'New look approved, 11 tests'),
              ('10:27 pm', 'One connected orbit, 24 logos, a whole prompt for each roadmap'),
              ('10:42 pm', 'The plus in every prompt box'),
              ('10:51 pm', 'The notes are split into Design, App and Backend'),
              ('24 Dec, 5:11 pm', '<strong>Chela is online</strong> on Render, and soon on your phone'),
              ('5:28 pm', 'You say "connect", for login only'),
              ('6:34 pm', '<strong>Login is live.</strong> "Login works."'),
              ('6:40 pm', 'You say "Yes, start saving"'),
              ('7:12 pm', '<strong>Online saving is live</strong>, 38 tests'),
              ('7:15 pm', 'The count in the database matches your phone: 2 roadmaps'))
def commits():
    out = git('log', '--reverse', '--no-merges', '--format=@%h|%s', '--shortstat', 'origin/main', '--', 'src', 'tests', 'database', 'design')
    data = []
    for part in out.split('@')[1:]:
        m = re.search(r'(\d+) insertion', part); name = part.split('\n')[0].split('|')[1]
        if m and int(m[1]) > 100: data.append((name.split(':')[0][:44], int(m[1])))
    return bars(data, ' lines')
def bug_loop():
    return chain(('See it', 'What happened? What did you expect?'), ('Repeat it', 'Same steps, same fault', 'tint'), ('Find the cause', 'App, or the test itself?', 'tint'), ('Fix one thing', 'Small change'), ('Guard it', 'A test, so it cannot return', 'on'))
def folder_tree():
    return tree(('Chela-/', 'the whole project'), ('  src/', 'the app itself'), ('    main.jsx', 'the very first file that runs'), ('    App.jsx', 'decides which screen you see'), ('    home/', 'the robot and the orbit of agents'), ('    agents/', 'the general chat box under an agent'), ('    chat/', 'one chat screen for every agent and skill'), ('    add/', 'the plus and what you add with it'), ('    ai/', 'the router, the 20 skills, the sample answers'), ('    roadmap/', 'the orbit of roadmaps, the path, the 30-day rules'), ('    drafts/', 'the beagle board, Skills, Chat history, Past work'), ('    login/', 'the lock on the door'), ('    data/', 'saving on the phone and online'), ('    dots/', 'draws a 3D scene as dots'), ('    art/', 'agent logos, colours, planets'), ('    motion/', 'all timings, Calm mode'), ('    settings/', 'the Settings panel'), ('    styles/', 'colours, sizes and places'), ('    ui/', 'menu, panels, notes, buttons'), ('  tests/', 'checks that run by themselves'), ('  database/', 'a copy of what we made in Supabase'), ('  design/', 'the approved Stage 1 design, only to look at'), ('  public/', 'the app icons'), ('  tools/', 'small scripts that made the icons and the head'), ('  docs/course/', 'this course'))
def boot():
    return chain(('index.html', 'one empty box'), ('main.jsx', 'loads styles, starts React', 'tint'), ('Door.jsx', 'logged in?', 'tint'), ('App.jsx', 'which screen?', 'tint'), ('Home.jsx', 'the robot', 'on'))
def two_drawers():
    return cols('two', ('Small drawer: local storage', '<ul><li>One long text named <code>chela.v1</code></li><li>Roadmaps, ticks, chats, skills, settings</li><li>Quick, but not for big files</li></ul>'), ('Big drawer: IndexedDB', '<ul><li>A small database named <code>chela-files</code></li><li>PDFs, photos, videos</li><li>Has room for big files</li></ul>', 'tint'))
def save_flow():
    return chain(('You tap Done', ''), ('setState', 'new data, time noted', 'tint'), ('Screen', 'changes at once', 'on'), ('250 ms later', 'one save, not many'), ('Local storage', 'kept on the phone', 'tint'))
def ask_flow():
    return steps(['You', 'send.js', 'router.js', 'samples.js'], [(0, 1, 'You send "Write a short script"'), (1, 1, 'Saves your question'), (1, 2, 'Question, skill, added things'), (2, 2, 'Waits 1.5 seconds'), (2, 3, 'Asks for an answer'), (3, 2, 'Ready-made words'), (2, 1, 'Answer, marked Sample'), (1, 0, 'Saved, then shown')])
def ask_later():
    return chain(('Chela', 'your question and skill'), ('Our server', 'checks your login, holds the keys', 'later'), ('First model', 'for example Gemini', 'later'), ('Backup model', 'only when the limit is reached', 'later'))
def plus_flow():
    return chain(('You choose a file', ''), ('Too big? Too many?', '200 MB, 10 things', 'tint'), ('Row appears', '"Adding..."'), ('File is kept', 'IndexedDB', 'tint'), ('Tiny picture', '72 by 72 dots', 'on'))
def day_rules():
    return cols('three', ('You finish a day', 'It stays "today" until midnight. One task a day is enough.'), ('A new day starts', 'The first day without a tick is now today.', 'tint'), ('You miss three days', 'Nothing is skipped. The same day waits for you.'))
def name_flow():
    return chain(('Your prompt', '"I want to learn control systems for my exam"'), ('Find the lead', '"learn"', 'tint'), ('Cut the end', 'stop at "for"', 'tint'), ('Name', 'Control systems', 'on'), ('Logo', 'a gear', 'on'))
def skill_words():
    return chain(('First version', 'in skills.js, never changed'), ('Your words', 'in skillEdits, only if you edit', 'tint'), ('skillText', 'yours, or the first', 'tint'), ('The chat', 'follows these words', 'on'))
def dots_flow():
    return chain(('3D shape', 'written as math'), ('One ray of light', 'for each dot', 'tint'), ('How bright?', 'a number from 0 to 1', 'tint'), ('Dot size', 'bright or dark'), ('Your screen', 'about 60 times a second', 'on'))
def login_flow():
    return steps(['You', 'Login page', 'auth.js', 'Supabase'], [(0, 1, 'Email, Next, password'), (1, 2, 'logIn(email, password)'), (2, 3, 'Is this right?'), (3, 2, 'Yes: a pass that proves it'), (2, 2, 'Keeps the pass on the phone'), (2, 0, 'The door opens')])
def door_rule():
    return cols('two', ('Clear "no" from Supabase', 'The login was ended or the user is gone. <strong>You are logged out.</strong>'), ('No clear answer', 'No internet, paused project, busy server. <strong>Chela stays open.</strong>', 'tint'))
def database():
    a = table('auth.users', ('id', 'your user number'), ('email', 'hidden here'))
    b = table('public.saved', ('owner', 'whose row it is'), ('name', '"plan:first", "chat:..."'), ('data', 'the thing itself'), ('changed_at', 'when you changed it'), ('seq', 'goes up with each change'), ('written_at', 'when it arrived'))
    c = table('public.saved_days', ('owner', 'whose copy it is'), ('day', 'the date'), ('data', 'everything, on that morning'))
    return f'<div class="two" style="grid-template-columns:150pt 1fr;align-items:center"><div>{a}<p class="rel" style="margin:7pt 0 0"><strong>One user has many rows.</strong> Each row belongs to one user.</p></div><div class="stack">{b}{c}</div></div>'
def sync_round():
    return steps(['Phone', 'sync_saved', 'Table saved'], [(0, 0, 'Waits 3 seconds after your change'), (0, 1, '"I last saw number 41. Here is my change."'), (1, 1, 'Who is asking? Checks the pass'), (1, 2, 'Writes it, if the phone had seen the newest'), (2, 1, 'Everything newer than 41'), (1, 0, '"Now we are at 43. Here is what is new."'), (0, 0, 'Joins it. Settings says "Saved online"')])
def join_rules():
    return cols('three', ('Roadmap', 'The newest wins, but ticks and links from both stay.'), ('Chat', 'Messages from both devices are kept.', 'tint'), ('Deleted things', 'Only a clear "gone" mark deletes. A missing row never does.'))
def trace():
    return steps(['Finger', 'Screen', 'Phone memory', 'Supabase', 'Other device'], [(0, 1, 'Tap Done'), (1, 2, 'Day 1 is done on this date'), (2, 1, 'Data changed'), (1, 1, 'Tick, burst, rocket'), (2, 2, '250 ms: saved on the phone'), (2, 3, '3 s: sends the roadmap'), (3, 3, 'Checks owner, writes the row'), (3, 2, 'New number'), (3, 4, 'Next time it opens: here is the roadmap'), (4, 4, 'Shows the same tick')])
def roles():
    return cols('two', ('You decide and check', '<ul><li>Say what you want and why</li><li>Answer questions</li><li>Try it on your phone</li><li>Say yes or no</li><li>Type passwords yourself</li></ul>', 'on'), ('Claude makes and proves', '<ul><li>Reads the notes and the code</li><li>Writes a plan, then the code</li><li>Runs tests, looks at pictures</li><li>Tells you what is not tested</li><li>Saves to main only after your yes</li></ul>', 'tint'))
def work_loop():
    return chain(('You ask', '"Design: ..."', 'on'), ('Plan', 'what will change'), ('Build', 'on a work branch', 'tint'), ('Test', 'and pictures', 'tint'), ('You try it', 'preview page', 'on'), ('Main', 'goes live'))
def publish():
    return chain(('npm test', '38 small checks'), ('npm run build', 'makes the folder dist', 'tint'), ('taps.cjs', 'a robot finger', 'tint'), ('main', 'after your yes'), ('Render', 'builds again, goes live', 'on'), ('Phone', 'updates by itself', 'on'))
def doubts():
    return cols('three', ('About the idea', 'Free? Widgets? Which model? Which plan?'), ('About how it works', 'Is it really thinking? Rule or AI? Is a database enough?', 'tint'), ('About using it', 'Do I download it again? Where is Add to Home screen?'))

def phone_or_server():
    return rows(chain(('Phone first', 'our choice', 'on'), ('You tap Done', ''), ('You see the tick', 'at once', 'tint'), ('Phone saves it', 'a moment later'), ('Later: online', 'when there is internet', 'tint')),
                chain(('Server first', 'the other option', 'later'), ('You tap Done', ''), ('Internet', 'must work now'), ('Server saves it', 'the only copy'), ('You see the tick', 'after the answer')))
def talk_time():
    return chain(('What it is', '20 seconds', 'tint'), ('My part', '20 seconds'), ('How it is built', '20 seconds', 'tint'), ('The hard part', '35 seconds', 'on'), ('What is missing', '25 seconds'))

# ---------- Extras ----------
def prog1():
    return chain(('Input', 'days missed: 3'), ('Choice', 'more than 2?', 'tint'), ('Function', 'does the work', 'tint'), ('Output', '"Start with revision"', 'on'))
def list_ops():
    return rows(chain(('List', 'done, not done, done'), ('filter', 'keep only done', 'tint'), ('Result', 'done, done', 'on')), chain(('List', '3 days'), ('map', 'change each one', 'tint'), ('Result', '3 new days', 'on')))
def app_types():
    return cols('three', ('Web app', 'Lives in the browser. One version for all phones. Chela is here.', 'on'), ('Cross-platform', 'One codebase, packed for Android and iPhone. Capacitor, React Native, Flutter.', 'tint'), ('Native', 'Built apart for each phone. Kotlin for Android, Swift for iPhone.'))
def ux_loop():
    return chain(('Watch a person', 'where do they stop?'), ('Name the problem', 'one sentence', 'tint'), ('Sketch', 'two or three ways', 'tint'), ('Try it', 'with that person', 'on'), ('Keep or change', ''))
def contrast():
    def c(bg, fg, r, w): return f'<div class="box" style="background:{bg};color:{fg};border-color:{bg if bg != "#ffffff" else "#cdd6d8"}"><b>{r} to 1</b>{w}</div>'
    return '<div class="three">' + c('#ffffff', '#0a0d14', '19.4', 'Easy to read') + c('#ffffff', '#767676', '4.5', 'Just passes') + c('#ffffff', '#b0b0b0', '2.2', 'Fails') + '</div>'
def git_team():
    return rows(chain(('main', 'always works', 'on'), ('branch', 'your copy', 'tint'), ('commits', 'small saves', 'tint'), ('pull request', '"please check this"'), ('review', 'a friend reads it'), ('merge', 'joins main', 'on')))
def attack():
    return cols('two', ('What can go wrong', '<ul><li>A secret key is in the app code</li><li>Anyone can read the table</li><li>Someone types code instead of text</li><li>A weak or reused password</li></ul>'), ('What stops it', '<ul><li>Keys stay on the server</li><li>Row level security</li><li>Check everything that comes in</li><li>A password manager and two-step login</li></ul>', 'tint'))
def ai_request():
    return steps(['App', 'Your server', 'AI model'], [(0, 1, 'Question, skill, login pass'), (1, 1, 'Logged in? Under the daily limit?'), (1, 2, 'Rules, notes and question, with the secret key'), (2, 1, 'Answer, or "limit reached"'), (1, 1, 'If the limit is reached: ask the backup'), (1, 0, 'Answer, and which model wrote it')])
def rag():
    return chain(('Your PDF', '60 pages'), ('Cut in pieces', 'one topic each', 'tint'), ('Find the best 3', 'for this question', 'tint'), ('Send to the model', 'pieces and question'), ('Answer', 'with page numbers', 'on'))
def n8n():
    return chain(('Clock', 'every day, 7 am'), ('Get', 'today\'s topic from the database', 'tint'), ('If', 'done already?', 'tint'), ('Send', 'one kind reminder', 'on'))
def test_pyramid():
    return stack(('A person on a real phone', 'Slow, few, but finds what feels wrong', 'on'), ('Tap tests', 'A robot finger goes through the screens', 'tint'), ('Many small tests', 'Milliseconds each. One rule at a time. Ours: 38'))
def push():
    return steps(['App', 'Your server', 'Push service', 'Phone'], [(0, 1, 'You said yes: here is my address'), (1, 1, 'A clock says it is time'), (1, 2, 'Message for this address'), (2, 3, 'Shows it, even if the app is closed')])
def costs():
    return cols('three', ('Render', '5 GB sent out a month, 500 build minutes'), ('Supabase', '500 MB database, 1 GB files, 500,000 function calls', 'tint'), ('AI models', 'A number of questions each day. It can change any time.'))
def store():
    return chain(('Account', 'fee and identity'), ('Test group', '12 people, 14 days', 'tint'), ('Store page', 'pictures, privacy form', 'tint'), ('Review', 'Google checks'), ('Live', 'then updates', 'on'))
def ai_check():
    return chain(('Ask clearly', 'goal, limits, "done when"', 'on'), ('Read the plan', 'before any code', 'tint'), ('Look at proof', 'tests and pictures', 'tint'), ('Try it', 'on your phone', 'on'), ('Say what is wrong', 'one thing at a time'))
def learn():
    return chain(('Learn one idea', '15 minutes'), ('Use it', 'in a tiny project', 'tint'), ('Explain it', 'in a video or aloud', 'on'), ('Next idea', ''))
