// The logo of each roadmap. All our own art, on a 24 by 24 square.
// fill: solid parts (a shape inside a shape is a hole). line: thick lines, wide says how thick.
// words: if one of these is in your goal, the roadmap gets this logo. The longest match wins.
// weak: general words that only count when no other word fits, so "AI course" is AI and not a book.
const turn = (r, i, n) => {
  const a = (i / n) * Math.PI * 2 - Math.PI / 2
  return `${(12 + Math.cos(a) * r).toFixed(2)} ${(12 + Math.sin(a) * r).toFixed(2)}`
}
const circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0z`
const GEAR = `M${Array.from({ length: 32 }, (_, i) => turn(((i + 1) >> 1) % 2 ? 7.6 : 10.6, i, 32)).join('L')}z${circle(12, 12, 3.6)}`
const STAR = `M${Array.from({ length: 10 }, (_, i) => turn(i % 2 ? 4.6 : 10.8, i, 10)).join('L')}z`

export const LOGOS = [
  {
    id: 'chip',
    name: 'AI chip',
    fill: 'M4 4h16v16H4zM12 6.800l1.500 3.700 3.700 1.500-3.700 1.500-1.500 3.700-1.500-3.700-3.700-1.500 3.700-1.500zM6 1h2.200v3h-2.200zM6 20h2.200v3h-2.200zM1 6h3v2.200H1zM20 6h3v2.200h-3zM10.9 1h2.200v3h-2.200zM10.9 20h2.200v3h-2.200zM1 10.9h3v2.200H1zM20 10.9h3v2.200h-3zM15.8 1h2.200v3h-2.200zM15.8 20h2.200v3h-2.200zM1 15.8h3v2.200H1zM20 15.8h3v2.200h-3z',
    words:
      'ai|genai|gen ai|generative ai|artificial intelligence|machine learning|deep learning|ml|llm|neural network|prompt|prompt engineering|chatgpt|claude|gemini|agent|ai agent|orchestrator|data science|nlp|computer vision',
  },
  {
    id: 'gear',
    name: 'Gear',
    fill: GEAR,
    words:
      'control|control system|control engineering|machine|machine design|mechanical|mechanics|mechanism|automation|plc|scada|engine|automobile|manufacturing|industrial|pid|dcs|process control',
    weak: 'engineering',
  },
  {
    id: 'gauge',
    name: 'Gauge',
    line: 'M5.300 19a9.700 9.700 0 1 1 13.400 0M12 13.500l4.200-5.500',
    wide: 2.8,
    fill: circle(12, 13.5, 2.6),
    words:
      'instrumentation|instrument|instrumentation and control|sensor|transducer|measurement|calibration|metrology|gauge|pressure|speed|lab instrument|industrial instrumentation',
  },
  {
    id: 'atom',
    name: 'Atom',
    line: 'M2 12a10 4.200 0 1 0 20 0a10 4.200 0 1 0-20 0M7 3.340A10 4.200 60 1 0 17 20.660A10 4.200 60 1 0 7 3.340M17 3.340A10 4.200-60 1 0 7 20.660A10 4.200-60 1 0 17 3.340',
    wide: 1.5,
    fill: circle(12, 12, 2.4),
    words:
      'physics|quantum|quantum mechanics|quantum physics|atom|nuclear|science|optics|relativity|semiconductor physics',
  },
  {
    id: 'flask',
    name: 'Flask',
    fill: 'M8 1.500h8v2.700h-1.300v4.800l6.300 10c1.200 2-.2 3.500-2 3.500H5c-1.800 0-3.200-1.500-2-3.500l6.300-10V4.200H8zM8.700 14.500L6.200 18.600h7.500L16 14.500z',
    words: 'chemistry|chemical|organic chemistry|reaction|biochemistry|polymer',
    weak: 'lab|materials',
  },
  {
    id: 'flame',
    name: 'Flame',
    fill: 'M12.500 1.200c.8 4.300 6.800 7 6.800 13.300a7.300 7.800 0 0 1-14.600 0c0-3.200 1.500-5 2.600-7 .9 1.400 1.500 2.100 2.600 2.600C9.700 7 10.300 3.800 12.500 1.200zM12.200 12.500c-1.800 1.900-3 3-3 4.700a2.900 2.900 0 0 0 5.800 0c0-1.700-1.400-2.900-2.800-4.700z',
    words: 'thermodynamics|thermal|heat|heat transfer|energy|combustion|fire|fuel|boiler|thermal engineering',
  },
  {
    id: 'drop',
    name: 'Drop',
    fill: 'M12 1.200c3.400 4.800 7.700 8.600 7.700 13.500a7.700 7.700 0 0 1-15.400 0C4.300 9.800 8.600 6 12 1.200zM7.200 14.500c0 3 2 5 4.600 5.200v-2.100c-1.500-.3-2.500-1.400-2.500-3.100z',
    words:
      'fluid|fluid mechanics|hydraulics|water|flow|pneumatics|fluid dynamics|swimming|chemical flow|flow measurement',
  },
  {
    id: 'bolt',
    name: 'Lightning',
    fill: 'M14.500 1L3.500 13.700h6.600L8 23l12.500-13.500h-7.300z',
    words:
      'electrical|electric|electronics|electricity|circuit|circuit theory|power|power electronics|analog|analog electronics|digital electronics|electrical machine|network theory|battery|vlsi|embedded|embedded system|arduino|microcontroller|iot|power system',
  },
  {
    id: 'wave',
    name: 'Wave',
    line: 'M2.500 12q3.200-14.500 6.350 0t6.350 0 6.350 0',
    wide: 3,
    words:
      'signal|signals and systems|communication system|sound|audio|wave|dsp|digital signal processing|radio|antenna|telecom|podcast|frequency',
  },
  {
    id: 'code',
    name: 'Code',
    line: 'M7.800 6L2.300 12l5.500 6M16.200 6l5.500 6-5.500 6M14 3.500l-4 17',
    wide: 2.8,
    words:
      'code|coding|programming|python|java|javascript|c programming|cpp|html|css|react|web|web development|app|app development|software|dsa|data structure|algorithm|sql|git|github|linux|computer|computer science|matlab|development|developer',
  },
  {
    id: 'robot',
    name: 'Robot',
    fill: `M10.900 2h2.200v4H21v15H3V6h7.900z${circle(8.2, 12, 2)}${circle(15.8, 12, 2)}M8 16.300h8v2H8zM.500 11h1.700v5H.500zM21.800 11h1.700v5h-1.700z`,
    words: 'robot|robotics|drone|automation robot|humanoid|ros',
  },
  {
    id: 'maths',
    name: 'Maths',
    fill: 'M2.500 9c.8-3.500 2.500-5 5.300-5H21.500v3.300h-3.400v9.200c0 1.700 1 2.200 2.600 1.400l.8 2.700c-3.600 1.700-6.800.8-6.800-3.600V7.300h-4c-.1 5-.8 9.500-3 13.500l-3.200-1.300c1.800-3.500 2.500-7.500 2.600-12.200C5.900 7.300 5.300 7.800 4.900 9.500z',
    words:
      'math|maths|mathematics|algebra|linear algebra|calculus|statistics|probability|geometry|trigonometry|engineering maths|engineering mathematics|numerical methods|differential equation|aptitude|reasoning',
  },
  {
    id: 'book',
    name: 'Book',
    fill: 'M11 5.300C8.500 3.800 5.300 3.300 1.500 3.500v15.300c3.800-.2 7 .3 9.500 1.900zM13 5.300c2.500-1.500 5.700-2 9.500-1.800v15.300c-3.800-.2-7 .3-9.500 1.900z',
    words: 'gate exam|history|law|literature|story|novel|writing',
    weak: 'exam|gate|study|revision|book|reading|read|syllabus|semester|sem|learn|learning|course|notes|pyq|viva|theory|school|college',
  },
  {
    id: 'play',
    name: 'Video',
    fill: 'M4 3.500h16a2.500 2.500 0 0 1 2.500 2.500v12a2.500 2.500 0 0 1-2.500 2.500H4A2.500 2.500 0 0 1 1.500 18V6A2.500 2.500 0 0 1 4 3.500zM9.300 7.500v9l7.700-4.500z',
    words:
      'video|video editing|editing|youtube|instagram|reel|content|content creation|animation|stickman|film|filmmaking|creator|script|cinema|motion graphics|after effects|davinci|premiere|blender',
  },
  {
    id: 'speech',
    name: 'Speaking',
    fill: `M4 3h16a2.500 2.500 0 0 1 2.500 2.500v9A2.500 2.500 0 0 1 20 17h-8l-6 5.500V17H4a2.500 2.500 0 0 1-2.500-2.500v-9A2.500 2.500 0 0 1 4 3z${circle(7.2, 10, 1.4)}${circle(12, 10, 1.4)}${circle(16.8, 10, 1.4)}`,
    words:
      'english|language|communication|communication skills|speaking|public speaking|hindi|spanish|french|german|japanese|sanskrit|interview|interview prep|presentation|vocabulary|grammar|ielts|soft skills|debate',
  },
  {
    id: 'gym',
    name: 'Fitness',
    fill: 'M.800 9.300h2v5.400h-2zM3.600 5.500h4.200v13H3.600zM8.600 10.200h6.800v3.600H8.600zM16.200 5.500h4.200v13h-4.200zM21.200 9.300h2v5.400h-2z',
    words: 'fitness|gym|workout|exercise|muscle|strength|sport|cricket|football|running|weight loss',
    weak: 'weight|body',
  },
  {
    id: 'chart',
    name: 'Chart',
    fill: 'M2.500 13h5v8.500h-5zM9.500 8h5v13.500h-5zM16.500 2.500h5v19h-5z',
    words:
      'business|money|finance|stock|stocks|stock market|investing|trading|economics|marketing|digital marketing|startup|sales|excel|data analysis|analytics|commerce|accounting|crypto|freelancing|power bi',
    weak: 'management',
  },
  {
    id: 'pencil',
    name: 'Pencil',
    fill: 'M2 22l1.700-6.800L13.800 5.100l5.100 5.100L8.800 20.300zM15.200 3.700l1.700-1.700c.9-.9 2.200-.9 3.100 0l2 2c.9.9.9 2.200 0 3.100l-1.700 1.700z',
    words:
      'drawing|design|sketch|art|painting|ui|ui design|ux|graphic design|graphics|autocad|cad|solidworks|engineering drawing|illustration|canva|figma|craft|photoshop',
  },
  {
    id: 'note',
    name: 'Music',
    fill: 'M8 4.500L21 2v14.500a3.900 3.400 0 1 1-3-3.300V7.500L11 8.900v10.100a3.900 3.400 0 1 1-3-3.300z',
    words: 'music|guitar|piano|singing|song|tabla|flute|keyboard|instrument playing|drum|violin|rap',
  },
  {
    id: 'rocket',
    name: 'Rocket',
    fill: `M12 .800c3.900 3 5.300 7 4.900 11.600l3.300 3.800v4.600l-4.400-2.300H8.200l-4.400 2.300v-4.600l3.300-3.800C6.700 7.800 8.100 3.800 12 .800z${circle(12, 9, 2.2)}M9.600 19.700h4.800L12 23.500z`,
    words:
      'space|rocket|rocket science|astronomy|aerospace|aeronautics|satellite|isro|nasa|aircraft|aviation',
    weak: 'goal|career|future',
  },
  {
    id: 'heart',
    name: 'Health',
    fill: 'M12 21.800C4.500 16 1.200 12.300 1.200 7.900A5.700 5.700 0 0 1 12 5.300 5.700 5.700 0 0 1 22.800 7.900c0 4.400-3.300 8.100-10.800 13.900z',
    words:
      'health|biology|medical|medicine|anatomy|habit|habits|yoga|meditation|mental health|neet|nursing|diet|nutrition|biomedical|biomedical instrumentation|sleep',
    weak: 'life',
  },
  {
    id: 'globe',
    name: 'Globe',
    line: `${circle(12, 12, 9.6)}M2.500 12h19M12 2.400c-5.500 5.500-5.500 13.700 0 19.200M12 2.400c5.500 5.500 5.500 13.700 0 19.200`,
    wide: 2,
    words:
      'geography|upsc|world|travel|earth|environment|climate|current affairs|general knowledge|gk|politics|polity|ssc|nature|internet|networking|computer networks',
  },
  {
    id: 'house',
    name: 'Building',
    fill: 'M12 1.500L.800 11.800h3.200V22h6v-6.500h4V22h6V11.800h3.200z',
    words:
      'civil|civil engineering|structure|structural|building|architecture|construction|surveying|concrete|interior design|real estate|home',
  },
  {
    id: 'star',
    name: 'Star',
    fill: STAR,
  },
]

export const PLUS = { id: 'plus', fill: 'M9.500 2.500h5v7h7v5h-7v7h-5v-7h-7v-5h7z' }

const BY_ID = Object.fromEntries(LOGOS.map((logo) => [logo.id, logo]))
const list = (key) =>
  LOGOS.flatMap((logo) => (logo[key] || '').split('|').map((word) => [word, logo]))
    .filter(([word]) => word)
    .sort((a, b) => b[0].length - a[0].length)
const STRONG = list('words')
const WORDS = [...STRONG, ...list('weak')]

// The first letter or number of your goal, big. A star when there is none.
export function letterFor(goal) {
  const letter = goal.match(/[\p{L}\p{N}]\p{M}*/u)?.[0]
  return letter ? { id: 'letter', name: 'First letter', letter: letter.toLocaleUpperCase() } : BY_ID.star
}

// Only whole words count, so "chair" is not AI.
const plainWords = (text) => ` ${text.split(/[^\p{L}\p{N}\p{M}]+/u).join(' ')} `
const find = (goal, words) => {
  const text = plainWords(goal.toLowerCase().replace(/&/g, ' and '))
  return words.find(([word]) => text.includes(` ${word} `) || text.includes(` ${word}s `))
}

// The logo that fits the words of a goal.
export const logoForGoal = (goal) => find(goal, WORDS)?.[1] || letterFor(goal)

// The first topic word in a longer text that has a logo, written the way you wrote it.
export function knownWord(goal) {
  const word = find(goal, STRONG)?.[0]
  const text = plainWords(goal)
  const at = word ? text.toLowerCase().indexOf(` ${word}`) : -1
  return at < 0 ? '' : text.slice(at + 1).match(new RegExp(`^${word}s?`, 'i'))[0]
}

// The logo you chose for this roadmap, or the one that fits its goal.
export const logoFor = ({ goal, logo }) =>
  logo === 'letter' ? letterFor(goal) : BY_ID[logo] || logoForGoal(goal)
