const W = 480, H = 240, cv = document.getElementById('c'), g = cv.getContext('2d');
cv.width = W; cv.height = H; g.imageSmoothingEnabled = false;
const TW = 84;
let LAPS = 3;

const MAPS = [
  {
    id: 'sahil',
    name: 'SAHİL GP',
    subtitle: 'Kıyı & Palmiye Pisti',
    theme: {
      envType: 'coastal',
      groundBase: '#35ad2c',
      tileA: '#2fa828', tileB: '#3ab432',
      detailLight: '#5cc23f', detailDark: '#2c7e20',
      sand: '#e9d492', sandDot: '#d4bd78',
      water: '#1e8fd6', waterFoam: '#fff', waterWave: '#5cb8ee',
      roadShadow: '#15151c', curbOutA: '#dcdce2', curbOutB: '#e8782a',
      curbInA: '#f0f0f0', curbInB: '#d83030',
      asphaltEdge: '#22222a', asphalt: '#7a7a86', asphaltInner: '#777781',
      banner: '#f0c020', bannerText: 'SAHİL GP',
      flowerPalette: ['#e03030', '#f07090', '#f0d030', '#fff'],
      hasGrandstandArea: true
    },
    ai: { stars: 2, spd: 1.062, rub: 0.085, corner: 1.38, cap: 0.50, look: 1, lane: 0.75 },
    points: [[0,250],[0,-250],[-60,-600],[-250,-800],[-550,-800],[-700,-550],[-600,-250],[-450,0],[-480,300],[-350,520],[-100,520]],
    stands: [
      { kind: 'main', x: -155, y: -65, angle: Math.PI/2, rows: 7, cols: 26, spacingX: 9, spacingY: 11, seatColors: ['#3a5cb8','#c8c8d0','#d04a3a'], roofColor: '#2a4a9e', bannerText: 'TURBO TRIBÜN' },
      { kind: 'bleacher', x: 85, y: 120, angle: Math.PI/2, rows: 5, cols: 16, spacingX: 9, spacingY: 11, seatColors: ['#e8782a','#fff','#d03030'], roofColor: '#b83028', bannerText: 'SAHİL TRİBÜN' },
      { kind: 'bleacher', x: -310, y: -895, angle: 0, rows: 5, cols: 18, spacingX: 9, spacingY: 11, seatColors: ['#2a5cc8','#ffe040','#fff'], roofColor: '#1e3c78', bannerText: 'KUZEY TRİBÜN' },
      { kind: 'bleacher', x: -545, y: -330, angle: -Math.PI/2, rows: 4, cols: 14, spacingX: 9, spacingY: 11, seatColors: ['#30a050','#fff','#e8c030'], roofColor: '#1e6e36', bannerText: 'VİRAJ TRİBÜN' }
    ]
  },
  {
    id: 'orman',
    name: 'ORMAN GP',
    subtitle: 'Derin Çam & Meşe Ormanı',
    theme: {
      envType: 'forest',
      groundBase: '#1d4d24',
      tileA: '#1a4520', tileB: '#225729',
      detailLight: '#367a34', detailDark: '#123316',
      dirtPatch: '#5c4028',
      roadShadow: '#0d1a0f', curbOutA: '#d9c8a9', curbOutB: '#4d7c2b',
      curbInA: '#efe6d5', curbInB: '#8c4a27',
      asphaltEdge: '#241c14', asphalt: '#59534c', asphaltInner: '#4e4842',
      banner: '#38a149', bannerText: 'ORMAN GP',
      flowerPalette: ['#facc15', '#fb7185', '#f8fafc', '#fb923c'],
      hasGrandstandArea: false
    },
    ai: { stars: 3, spd: 1.050, rub: 0.082, corner: 1.36, cap: 0.50, look: 1, lane: 0.65 },
    points: [[0,260],[0,-220],[150,-460],[80,-780],[-210,-920],[-520,-780],[-420,-470],[-700,-260],[-680,140],[-440,440],[-160,510]],
    stands: [
      { kind: 'main', x: -102, y: 15, angle: Math.PI/2, rows: 6, cols: 22, spacingX: 9, spacingY: 11, seatColors: ['#3f6212','#fef08a','#78350f'], roofColor: '#365314', bannerText: 'ORMAN TRİBÜN' },
      { kind: 'bleacher', x: -240, y: -1015, angle: 0, rows: 5, cols: 16, spacingX: 9, spacingY: 11, seatColors: ['#15803d','#facc15','#fff'], roofColor: '#14532d', bannerText: 'ÇAM TRİBÜN' },
      { kind: 'bleacher', x: -795, y: -60, angle: -Math.PI/2, rows: 5, cols: 16, spacingX: 9, spacingY: 11, seatColors: ['#b45309','#fef3c7','#166534'], roofColor: '#78350f', bannerText: 'KÜTÜK TRİBÜN' }
    ]
  },
  {
    id: 'sokak',
    name: 'SOKAK GP',
    subtitle: 'Şehir & Cadde Pisti',
    theme: {
      envType: 'street',
      groundBase: '#475569',
      tileA: '#64748b', tileB: '#526075',
      detailLight: '#94a3b8', detailDark: '#334155',
      roadShadow: '#0f172a', curbOutA: '#facc15', curbOutB: '#1e293b',
      curbInA: '#ffffff', curbInB: '#ef4444',
      asphaltEdge: '#0f172a', asphalt: '#334155', asphaltInner: '#293548',
      banner: '#ef4444', bannerText: 'SOKAK GP',
      flowerPalette: ['#38bdf8', '#facc15', '#f43f5e', '#ffffff'],
      hasGrandstandArea: false
    },
    ai: { stars: 4, spd: 1.050, rub: 0.082, corner: 1.35, cap: 0.50, look: 1, lane: 0.60 },
    points: [[0,260],[0,-280],[-160,-280],[-160,-640],[-540,-640],[-540,-320],[-740,-320],[-740,180],[-420,180],[-420,480],[-120,480]],
    stands: [
      { kind: 'main', x: 96, y: -10, angle: Math.PI/2, rows: 7, cols: 24, spacingX: 9, spacingY: 11, seatColors: ['#ef4444','#f8fafc','#1e293b'], roofColor: '#991b1b', bannerText: 'CADDE ARENA' },
      { kind: 'bleacher', x: -350, y: -735, angle: 0, rows: 6, cols: 18, spacingX: 9, spacingY: 11, seatColors: ['#0284c7','#facc15','#fff'], roofColor: '#075985', bannerText: 'MEYDAN TRİBÜN' },
      { kind: 'bleacher', x: -835, y: -70, angle: -Math.PI/2, rows: 5, cols: 18, spacingX: 9, spacingY: 11, seatColors: ['#f59e0b','#1e293b','#fff'], roofColor: '#b45309', bannerText: 'METRO TRİBÜN' }
    ]
  },
  {
    id: 'kanyon',
    name: 'KANYON KIZIL',
    subtitle: 'Çöl & Kanyon Pisti',
    theme: {
      envType: 'canyon',
      groundBase: '#cf8040',
      tileA: '#c97a3a', tileB: '#d68846',
      detailLight: '#e8a662', detailDark: '#9e5822',
      roadShadow: '#1d120c', curbOutA: '#f2e3c6', curbOutB: '#d95b26',
      curbInA: '#f2e3c6', curbInB: '#b8292f',
      asphaltEdge: '#2a221e', asphalt: '#68625e', asphaltInner: '#5e5854',
      banner: '#ff9824', bannerText: 'CANYON GP',
      flowerPalette: ['#ff5938', '#ffd13b', '#ff8c42', '#fff0d4'],
      hasGrandstandArea: false
    },
    ai: { stars: 5, spd: 1.058, rub: 0.086, corner: 1.33, cap: 0.50, look: 1, lane: 0.50 },
    points: [[0,260],[0,-220],[140,-480],[60,-780],[-220,-900],[-520,-760],[-420,-460],[-680,-260],[-660,120],[-440,420],[-180,500]],
    stands: [
      { kind: 'main', x: -102, y: 20, angle: Math.PI/2, rows: 7, cols: 24, spacingX: 9, spacingY: 11, seatColors: ['#d95b26','#ffe040','#2c2420'], roofColor: '#8c2d19', bannerText: 'KANYON ARENA' },
      { kind: 'bleacher', x: 205, y: -620, angle: 0.35, rows: 5, cols: 16, spacingX: 9, spacingY: 11, seatColors: ['#e04040','#fff','#f0c020'], roofColor: '#9e2424', bannerText: 'KIZIL TRİBÜN' },
      { kind: 'bleacher', x: -775, y: -70, angle: -Math.PI/2, rows: 6, cols: 18, spacingX: 9, spacingY: 11, seatColors: ['#2a5cc8','#f0f0f0','#e8782a'], roofColor: '#253b6e', bannerText: 'BATI TRİBÜN' }
    ]
  },
  {
    id: 'dag',
    name: 'KARLI DAĞ GP',
    subtitle: 'Kar & Dağ Geçidi Pisti (Rampalı)',
    fine: true,
    theme: {
      envType: 'snow',
      groundBase: '#dbe7f2',
      tileA: '#d3e1ee', tileB: '#e4eef7',
      detailLight: '#ffffff', detailDark: '#aebfd2',
      roadShadow: '#26303c', curbOutA: '#e8eef5', curbOutB: '#2f6fd0',
      curbInA: '#ffffff', curbInB: '#d63a3a',
      asphaltEdge: '#1f2630', asphalt: '#5d6775', asphaltInner: '#535d6b',
      banner: '#3b82f6', bannerText: 'KARLI DAĞ',
      flowerPalette: ['#93c5fd', '#ffffff', '#bae6fd', '#fca5a5'],
      hasGrandstandArea: false
    },
    ai: { stars: 3, spd: 1.068, rub: 0.084, corner: 1.35, cap: 0.50, look: 1, lane: 0.65 },
    points: [[0,281],[0,182],[0,82],[0,-17],[0,-116],[0,-215],[0,-315],[0,-414],[0,-513],[0,-612],[-12,-675],[-46,-729],[-97,-766],[-180,-805],[-263,-844],[-345,-884],[-381,-896],[-418,-900],[-519,-900],[-619,-900],[-720,-900],[-820,-900],[-881,-888],[-933,-853],[-968,-801],[-980,-740],[-980,-645],[-980,-550],[-980,-455],[-980,-360],[-980,-264],[-967,-206],[-931,-158],[-842,-81],[-752,-5],[-714,46],[-700,109],[-700,199],[-700,290],[-700,380],[-688,441],[-653,493],[-601,528],[-540,540],[-445,540],[-350,540],[-255,540],[-160,540],[-99,528],[-47,493],[-12,441],[0,380]],
    ramps: [[-980,-654],[-480,-900],[-454,540]],
    stands: [
      { kind: 'main', x: -120, y: 30, angle: Math.PI/2, rows: 6, cols: 22, spacingX: 9, spacingY: 11, seatColors: ['#3b82f6','#f8fafc','#1e3a8a'], roofColor: '#1e40af', bannerText: 'DAĞ TRİBÜN' },
      { kind: 'bleacher', x: -480, y: -1010, angle: 0, rows: 5, cols: 16, spacingX: 9, spacingY: 11, seatColors: ['#38bdf8','#fff','#ef4444'], roofColor: '#0c4a6e', bannerText: 'RAMPA TRİBÜN' },
      { kind: 'bleacher', x: -1090, y: -500, angle: -Math.PI/2, rows: 5, cols: 16, spacingX: 9, spacingY: 11, seatColors: ['#e0f2fe','#3b82f6','#1e293b'], roofColor: '#1e3a8a', bannerText: 'BUZ TRİBÜN' }
    ]
  },
  {
    id: 'liman',
    name: 'LİMAN GP',
    subtitle: 'Rıhtım & Konteyner Pisti (Rampalı)',
    fine: true,
    theme: {
      envType: 'harbor',
      groundBase: '#8b95a1',
      tileA: '#85909c', tileB: '#929ca8',
      detailLight: '#a9b3be', detailDark: '#69737f',
      water: '#1e78c8', waterFoam: '#ffffff', waterWave: '#5fb0ea',
      roadShadow: '#151b22', curbOutA: '#facc15', curbOutB: '#1f2937',
      curbInA: '#ffffff', curbInB: '#2563eb',
      asphaltEdge: '#1b2128', asphalt: '#434b56', asphaltInner: '#3b434d',
      banner: '#0ea5e9', bannerText: 'LİMAN GP',
      flowerPalette: ['#facc15', '#ef4444', '#38bdf8', '#ffffff'],
      hasGrandstandArea: false
    },
    ai: { stars: 4, spd: 1.050, rub: 0.082, corner: 1.35, cap: 0.50, look: 1, lane: 0.60 },
    points: [[0,242],[0,138],[0,34],[0,-70],[0,-174],[0,-278],[0,-382],[0,-486],[0,-590],[-32,-668],[-110,-700],[-207,-700],[-303,-700],[-400,-700],[-497,-700],[-593,-700],[-690,-700],[-768,-668],[-800,-590],[-800,-490],[-800,-390],[-800,-290],[-800,-190],[-768,-112],[-690,-80],[-630,-80],[-552,-48],[-520,30],[-520,110],[-520,190],[-552,268],[-630,300],[-690,300],[-768,332],[-800,410],[-800,450],[-768,528],[-690,560],[-593,560],[-497,560],[-400,560],[-303,560],[-207,560],[-110,560],[-32,528],[0,450],[0,346]],
    ramps: [[-453,560],[-259,-700],[-800,-480]],
    stands: [
      { kind: 'main', x: -120, y: 20, angle: Math.PI/2, rows: 6, cols: 22, spacingX: 9, spacingY: 11, seatColors: ['#0ea5e9','#f8fafc','#1e293b'], roofColor: '#075985', bannerText: 'LİMAN ARENA' },
      { kind: 'bleacher', x: -400, y: -800, angle: Math.PI, rows: 5, cols: 18, spacingX: 9, spacingY: 11, seatColors: ['#f59e0b','#1f2937','#fff'], roofColor: '#92400e', bannerText: 'DOK TRİBÜN' },
      { kind: 'bleacher', x: -420, y: 660, angle: 0, rows: 5, cols: 18, spacingX: 9, spacingY: 11, seatColors: ['#dc2626','#fff','#1e293b'], roofColor: '#7f1d1d', bannerText: 'RIHTIM TRİBÜN' }
    ]
  },
  {
    id: 'volkan',
    name: 'VOLKAN GP',
    subtitle: 'Lav & Kül Atlayış Pisti (Rampalı)',
    fine: true,
    theme: {
      envType: 'volcano',
      groundBase: '#2b1e20',
      tileA: '#2f2124', tileB: '#261a1d',
      detailLight: '#ff6a2a', detailDark: '#120b0c',
      roadShadow: '#080405', curbOutA: '#e5e7eb', curbOutB: '#dc2626',
      curbInA: '#facc15', curbInB: '#111827',
      asphaltEdge: '#171114', asphalt: '#4b434a', asphaltInner: '#443c43',
      banner: '#ef4444', bannerText: 'VOLKAN GP',
      flowerPalette: ['#ff6a2a', '#ffb02a', '#ff3b1f', '#fff1c2'],
      hasGrandstandArea: false
    },
    ai: { stars: 5, spd: 1.058, rub: 0.086, corner: 1.33, cap: 0.50, look: 1, lane: 0.50 },
    points: [[0,294],[0,198],[0,101],[0,5],[0,-91],[0,-187],[0,-284],[0,-380],[-16,-440],[-60,-484],[-120,-500],[-220,-500],[-291,-471],[-320,-400],[-320,-280],[-349,-209],[-420,-180],[-520,-180],[-591,-209],[-620,-280],[-620,-360],[-620,-440],[-649,-511],[-720,-540],[-770,-540],[-835,-523],[-883,-475],[-900,-410],[-900,-310],[-900,-210],[-900,-110],[-900,-10],[-900,90],[-900,190],[-900,290],[-900,390],[-883,455],[-835,503],[-770,520],[-663,520],[-557,520],[-450,520],[-343,520],[-237,520],[-130,520],[-65,503],[-17,455],[0,390]],
    ramps: [[-900,-237],[-900,60],[-601,520]],
    stands: [
      { kind: 'main', x: -120, y: 20, angle: Math.PI/2, rows: 6, cols: 22, spacingX: 9, spacingY: 11, seatColors: ['#ef4444','#fde047','#1c1917'], roofColor: '#7f1d1d', bannerText: 'KRATER ARENA' },
      { kind: 'bleacher', x: 150, y: -250, angle: -Math.PI/2, rows: 5, cols: 16, spacingX: 9, spacingY: 11, seatColors: ['#f97316','#fff','#1c1917'], roofColor: '#9a3412', bannerText: 'LAV TRİBÜN' },
      { kind: 'bleacher', x: -450, y: 620, angle: 0, rows: 5, cols: 18, spacingX: 9, spacingY: 11, seatColors: ['#facc15','#1c1917','#ef4444'], roofColor: '#713f12', bannerText: 'KÜL TRİBÜN' }
    ]
  },
  {
    id: 'maraton',
    name: 'MARATON ORMAN',
    subtitle: 'Uzun Orman Ultra Pisti',
    long: true,
    theme: { envType: 'forest', groundBase: '#27481c', tileA: '#244318', tileB: '#2d5221', detailLight: '#5d8a2c', detailDark: '#16300f', dirtPatch: '#6b4a26', roadShadow: '#0b160a', curbOutA: '#f1dfb8', curbOutB: '#c2571a', curbInA: '#fff4dc', curbInB: '#9a3b12', asphaltEdge: '#221a12', asphalt: '#5a544b', asphaltInner: '#4f4a42', banner: '#c2571a', bannerText: 'MARATON', flowerPalette: ['#f59e0b','#ef4444','#fde68a','#fb923c'], hasGrandstandArea: false },
    ai: { stars: 4, spd: 1.056, rub: 0.084, corner: 1.34, cap: 0.50, look: 2, lane: 0.60 },
    points: [[0,300],[0,0],[0,-300],[-293,-698],[-502,-845],[-742,-974],[-1021,-1077],[-1340,-1104],[-1656,-1082],[-1984,-1086],[-2311,-1032],[-2484,-834],[-2541,-622],[-2692,-479],[-2874,-328],[-2983,-143],[-3105,74],[-3118,314],[-2831,470],[-2455,530],[-2206,632],[-1963,759],[-1655,790],[-1349,764],[-1047,741],[-752,678],[-497,563],[-279,419]],
    stands: [
      { kind: 'main', x: -102, y: 20, angle: Math.PI/2, rows: 7, cols: 24, spacingX: 9, spacingY: 11, seatColors: ['#c2571a','#fde68a','#3f2a12'], roofColor: '#7c2d12', bannerText: 'MARATON ARENA' },
      { kind: 'bleacher', x: -862, y: -1160, angle: -0.347, rows: 5, cols: 16, spacingX: 9, spacingY: 11, seatColors: ['#15803d','#fef3c7','#78350f'], roofColor: '#14532d', bannerText: 'MARATON TRİBÜN 1' },
      { kind: 'bleacher', x: -2547, y: -436, angle: -2.468, rows: 5, cols: 16, spacingX: 9, spacingY: 11, seatColors: ['#b45309','#fff','#166534'], roofColor: '#78350f', bannerText: 'MARATON TRİBÜN 2' },
      { kind: 'bleacher', x: -2352, y: 700, angle: 2.702, rows: 5, cols: 16, spacingX: 9, spacingY: 11, seatColors: ['#15803d','#fef3c7','#78350f'], roofColor: '#14532d', bannerText: 'MARATON TRİBÜN 3' },
      { kind: 'bleacher', x: -743, y: 542, angle: 0.371, rows: 5, cols: 16, spacingX: 9, spacingY: 11, seatColors: ['#b45309','#fff','#166534'], roofColor: '#78350f', bannerText: 'MARATON TRİBÜN 4' }
    ]
  },
  {
    id: 'colultra',
    name: 'ÇÖL ULTRA',
    subtitle: 'Sonsuz Çöl & Kanyon Pisti',
    long: true,
    theme: { envType: 'canyon', groundBase: '#d9a15a', tileA: '#d39a52', tileB: '#e0aa63', detailLight: '#f0c585', detailDark: '#a86a2c', roadShadow: '#2a170c', curbOutA: '#fff1d6', curbOutB: '#e0542a', curbInA: '#fff1d6', curbInB: '#a8232b', asphaltEdge: '#2e251f', asphalt: '#6d6560', asphaltInner: '#625b56', banner: '#f97316', bannerText: 'ÇÖL ULTRA', flowerPalette: ['#ef4444','#fbbf24','#fb923c','#fff7ed'], hasGrandstandArea: false },
    ai: { stars: 5, spd: 1.056, rub: 0.084, corner: 1.34, cap: 0.50, look: 2, lane: 0.60 },
    points: [[0,300],[0,0],[0,-300],[-274,-711],[-510,-850],[-782,-958],[-1062,-1057],[-1373,-1117],[-1700,-1109],[-2018,-1089],[-2358,-1084],[-2688,-1020],[-2963,-893],[-3259,-763],[-3519,-593],[-3477,-358],[-3183,-150],[-3031,6],[-3086,188],[-3065,386],[-2897,554],[-2689,720],[-2411,859],[-2052,891],[-1700,854],[-1368,832],[-1038,790],[-754,683],[-521,543],[-308,397]],
    stands: [
      { kind: 'main', x: -102, y: 20, angle: Math.PI/2, rows: 7, cols: 24, spacingX: 9, spacingY: 11, seatColors: ['#e0542a','#ffe9a8','#2c2420'], roofColor: '#8c2d19', bannerText: 'ÇÖL ULTRA ARENA' },
      { kind: 'bleacher', x: -1030, y: -1178, angle: -0.262, rows: 5, cols: 16, spacingX: 9, spacingY: 11, seatColors: ['#2563eb','#fff','#f59e0b'], roofColor: '#1e3a8a', bannerText: 'ÇÖL ULTRA TRİBÜN 1' },
      { kind: 'bleacher', x: -3348, y: -576, angle: -2.619, rows: 5, cols: 16, spacingX: 9, spacingY: 11, seatColors: ['#dc2626','#fde047','#fff'], roofColor: '#7f1d1d', bannerText: 'ÇÖL ULTRA TRİBÜN 2' },
      { kind: 'bleacher', x: -2755, y: 826, angle: 2.581, rows: 5, cols: 16, spacingX: 9, spacingY: 11, seatColors: ['#2563eb','#fff','#f59e0b'], roofColor: '#1e3a8a', bannerText: 'ÇÖL ULTRA TRİBÜN 3' },
      { kind: 'bleacher', x: -808, y: 570, angle: 0.450, rows: 5, cols: 16, spacingX: 9, spacingY: 11, seatColors: ['#dc2626','#fde047','#fff'], roofColor: '#7f1d1d', bannerText: 'ÇÖL ULTRA TRİBÜN 4' }
    ]
  },
  {
    id: 'metropol',
    name: 'METROPOL GP',
    subtitle: 'Uzun Şehir Çevre Yolu',
    long: true,
    theme: { envType: 'street', groundBase: '#3f4b5e', tileA: '#5a6a82', tileB: '#4a586d', detailLight: '#8da0ba', detailDark: '#2b3547', roadShadow: '#0b1020', curbOutA: '#22d3ee', curbOutB: '#1e293b', curbInA: '#ffffff', curbInB: '#a855f7', asphaltEdge: '#0b1220', asphalt: '#2f3a4d', asphaltInner: '#263043', banner: '#a855f7', bannerText: 'METROPOL', flowerPalette: ['#22d3ee','#f472b6','#facc15','#ffffff'], hasGrandstandArea: false },
    ai: { stars: 4, spd: 1.056, rub: 0.084, corner: 1.34, cap: 0.50, look: 2, lane: 0.60 },
    points: [[0,300],[0,0],[0,-300],[-111,-559],[-255,-736],[-441,-888],[-653,-1021],[-894,-1129],[-1158,-1222],[-1450,-1300],[-1759,-1283],[-2001,-1121],[-2165,-933],[-2369,-823],[-2616,-722],[-2773,-554],[-2852,-359],[-2925,-158],[-2916,54],[-2796,246],[-2688,442],[-2579,660],[-2335,802],[-1998,801],[-1706,773],[-1450,807],[-1176,841],[-896,812],[-633,728],[-405,600]],
    stands: [
      { kind: 'main', x: -102, y: 20, angle: Math.PI/2, rows: 7, cols: 24, spacingX: 9, spacingY: 11, seatColors: ['#a855f7','#f8fafc','#1e293b'], roofColor: '#6b21a8', bannerText: 'METROPOL ARENA' },
      { kind: 'bleacher', x: -595, y: -1131, angle: -0.487, rows: 5, cols: 16, spacingX: 9, spacingY: 11, seatColors: ['#06b6d4','#facc15','#fff'], roofColor: '#155e75', bannerText: 'METROPOL TRİBÜN 1' },
      { kind: 'bleacher', x: -2454, y: -658, angle: -2.806, rows: 5, cols: 16, spacingX: 9, spacingY: 11, seatColors: ['#f43f5e','#1e293b','#fff'], roofColor: '#9f1239', bannerText: 'METROPOL TRİBÜN 2' },
      { kind: 'bleacher', x: -2668, y: 748, angle: 2.353, rows: 5, cols: 16, spacingX: 9, spacingY: 11, seatColors: ['#06b6d4','#facc15','#fff'], roofColor: '#155e75', bannerText: 'METROPOL TRİBÜN 3' },
      { kind: 'bleacher', x: -922, y: 690, angle: 0.208, rows: 5, cols: 16, spacingX: 9, spacingY: 11, seatColors: ['#f43f5e','#1e293b','#fff'], roofColor: '#9f1239', bannerText: 'METROPOL TRİBÜN 4' }
    ]
  },
  {
    id: 'buzul',
    name: 'BUZUL ULTRA',
    subtitle: 'Uzun Kar & Buzul Pisti (Rampalı)',
    long: true,
    fine: false,
    theme: { envType: 'snow', groundBase: '#e3eef8', tileA: '#d9e8f5', tileB: '#ecf4fb', detailLight: '#ffffff', detailDark: '#b5c8dc', roadShadow: '#222c3a', curbOutA: '#f1f5f9', curbOutB: '#0ea5e9', curbInA: '#ffffff', curbInB: '#e11d48', asphaltEdge: '#1c2531', asphalt: '#586373', asphaltInner: '#4e5968', banner: '#0ea5e9', bannerText: 'BUZUL', flowerPalette: ['#7dd3fc','#ffffff','#bae6fd','#fda4af'], hasGrandstandArea: false },
    ai: { stars: 5, spd: 1.056, rub: 0.084, corner: 1.34, cap: 0.50, look: 2, lane: 0.60 },
    points: [[0,300],[0,0],[0,-300],[-229,-680],[-399,-834],[-613,-967],[-860,-1079],[-1152,-1134],[-1460,-1097],[-1731,-1033],[-2003,-1036],[-2318,-1051],[-2584,-964],[-2758,-810],[-2962,-677],[-3208,-539],[-3316,-350],[-3276,-150],[-3259,44],[-3213,241],[-2960,376],[-2605,423],[-2385,500],[-2260,679],[-2053,845],[-1755,898],[-1446,885],[-1144,852],[-865,772],[-635,649],[-431,516]],
    ramps: [[-351,-799],[-2646,-918],[-3258,49],[-1492,889]],
    stands: [
      { kind: 'main', x: -102, y: 20, angle: Math.PI/2, rows: 7, cols: 24, spacingX: 9, spacingY: 11, seatColors: ['#0ea5e9','#f8fafc','#1e3a8a'], roofColor: '#075985', bannerText: 'BUZUL ARENA' },
      { kind: 'bleacher', x: -883, y: -1216, angle: -0.264, rows: 5, cols: 16, spacingX: 9, spacingY: 11, seatColors: ['#38bdf8','#fff','#ef4444'], roofColor: '#0c4a6e', bannerText: 'BUZUL TRİBÜN 1' },
      { kind: 'bleacher', x: -2886, y: -577, angle: -2.599, rows: 5, cols: 16, spacingX: 9, spacingY: 11, seatColors: ['#e0f2fe','#3b82f6','#1e293b'], roofColor: '#1e3a8a', bannerText: 'BUZUL TRİBÜN 2' },
      { kind: 'bleacher', x: -2491, y: 582, angle: 2.719, rows: 5, cols: 16, spacingX: 9, spacingY: 11, seatColors: ['#38bdf8','#fff','#ef4444'], roofColor: '#0c4a6e', bannerText: 'BUZUL TRİBÜN 3' },
      { kind: 'bleacher', x: -935, y: 665, angle: 0.360, rows: 5, cols: 16, spacingX: 9, spacingY: 11, seatColors: ['#e0f2fe','#3b82f6','#1e293b'], roofColor: '#1e3a8a', bannerText: 'BUZUL TRİBÜN 4' }
    ]
  }
];

// ---- Rampalar ----
const RAMP_L = 52, RAMP_H = 17, RAMP_W = 58, GRAV = 300;
let RAMPS = [];
function rampInfo(x, y) {
  let h = 0, ro = null;
  for (const r of RAMPS) {
    const dx = x - r.x, dy = y - r.y;
    const u = dx * r.ux + dy * r.uy, v = -dx * r.uy + dy * r.ux;
    if (u >= 0 && u <= RAMP_L && Math.abs(v) <= RAMP_W / 2) {
      const hh = RAMP_H * u / RAMP_L;
      if (hh >= h) { h = hh; ro = r; }
    }
  }
  return { h, r: ro };
}
// Liman haritasındaki deniz (batı kıyı + rıhtım girişi)
function waterAt(x, y) { return x < -880 || (x < -550 && y > -10 && y < 230); }

let mapIdx = 0;
let seed = 11;
const rnd = () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };
const pick = a => a[Math.floor(rnd() * a.length)];

let S = [], N = 0, path = new Path2D(), S0 = 0, LP = [0, 0], LN = [1, 0], tx = 1, ty = 0, nx = 0, ny = -1, LA = 0;
let items = [], mm = null;

const skins = ['#f5c9a0','#e8a878','#c98a5a','#ffd9b8','#9e6844'];
const hairs = ['#2a1a10','#7a4a20','#d8b040','#c03030','#e5e7eb','#2563eb','#db2777'];
const shirts = ['#d03030','#3060d0','#f0f0f0','#e0a020','#30a050','#c040b0','#40b0d0','#e07020','#ff4d6d','#00bbf9'];
const pantsColors = ['#1e293b','#334155','#1e3a8a','#3f2e21','#475569'];
const flagColors = ['#ff2a22','#ffe040','#22c55e','#3b82f6','#ec4899','#ffffff'];

function dT(x, y) {
  let m = 1e9;
  for (let i = 0; i < S.length; i++) {
    const p = S[i], d = Math.hypot(x - p[0], y - p[1]);
    if (d < m) m = d;
  }
  return m;
}

const TRACK_SAFE_RADIUS = TW * 0.5 + 24;

function isSafeFromTrack(x, y, extraMargin = 0) {
  if (dT(x, y) < TRACK_SAFE_RADIUS + extraMargin) return false;
  if (Math.hypot(x - LP[0], y - LP[1]) < TW * 0.5 + 34 + extraMargin) return false;
  return true;
}


// ---- Tribün yerleştirme: tribünler (zemin izi + yükseklik gölgesi) asla yol/kerb alanına girmez ----
const STAND_CLEAR = TW * 0.5 + 22 + 16;   // asfalt + kerb + güvenlik payı

function standGeom(st, x, y, ang) {
  const hw = st.cols * st.spacingX * 0.5 + 8, hd = st.rows * st.spacingY * 0.5 + 8;
  return { x, y, ca: Math.cos(ang), sa: Math.sin(ang), hw, hd, h: st.rows * 5.2 + 10 };
}
function rectDistToTrack(G, ox, oy) {
  // ox,oy: izometrik görünümde yüksekliğin ekranda yarattığı kayma (dünya koordinatında)
  let m = 1e9;
  for (let i = 0; i < S.length; i++) {
    const dx = S[i][0] - (G.x + ox), dy = S[i][1] - (G.y + oy);
    const lx = dx * G.ca + dy * G.sa, ly = -dx * G.sa + dy * G.ca;
    const ex = Math.max(Math.abs(lx) - G.hw, 0), ey = Math.max(Math.abs(ly) - G.hd, 0);
    const d = Math.hypot(ex, ey);
    if (d < m) m = d;
  }
  return m;
}
function standClearsTrack(G) {
  const sh = G.h;
  return rectDistToTrack(G, 0, 0) >= STAND_CLEAR &&
         rectDistToTrack(G, -sh * 0.5, -sh * 0.5) >= STAND_CLEAR &&
         rectDistToTrack(G, -sh, -sh) >= STAND_CLEAR;
}
function standsOverlap(A, B, pad = 12) {
  for (let u = -1; u <= 1.001; u += 0.25) for (let v = -1; v <= 1.001; v += 0.25) {
    const lx = u * (A.hw + pad), ly = v * (A.hd + pad);
    const wx = A.x + lx * A.ca - ly * A.sa, wy = A.y + lx * A.sa + ly * A.ca;
    const dx = wx - B.x, dy = wy - B.y;
    const bx = dx * B.ca + dy * B.sa, by = -dx * B.sa + dy * B.ca;
    if (Math.abs(bx) < B.hw + pad && Math.abs(by) < B.hd + pad) return true;
  }
  return false;
}
function faceTrackAngle(x, y) {
  let m = 1e9, bx = 0, by = 0;
  for (const p of S) { const d = Math.hypot(p[0] - x, p[1] - y); if (d < m) { m = d; bx = p[0]; by = p[1]; } }
  const dx = (bx - x) / (m || 1), dy = (by - y) / (m || 1);
  return Math.atan2(dx, -dy);            // tribünün ön yüzü (düşük sıralar) piste bakar
}
function placeStands(mp) {
  const coastal = mp.theme.envType === 'coastal';
  const placed = [];
  const okSpot = (st, x, y, ang) => {
    const G = standGeom(st, x, y, ang);
    if (!standClearsTrack(G)) return null;
    if (coastal) {                       // kumsal/deniz tarafına taşmasın
      for (const [u, v] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
        const wx = x + u * G.hw * G.ca - v * G.hd * G.sa;
        if (wx > 92) return null;
      }
    }
    if (mp.theme.envType === 'harbor') {
      for (const [u, v] of [[-1,-1],[1,-1],[1,1],[-1,1],[0,0]]) {
        const wx = x + u * G.hw * G.ca - v * G.hd * G.sa, wy = y + u * G.hw * G.sa + v * G.hd * G.ca;
        if (waterAt(wx - 24, wy) || waterAt(wx + 24, wy) || waterAt(wx, wy - 24) || waterAt(wx, wy + 24)) return null;
      }
    }
    for (const o of placed) if (standsOverlap(G, o)) return null;
    return G;
  };
  return mp.stands.map(st => {
    let res = null;
    const G0 = okSpot(st, st.x, st.y, st.angle);
    if (G0) { res = { ...st }; placed.push(G0); return res; }
    for (let r = 6; r <= 700 && !res; r += 6) {
      for (let a = 0; a < 48 && !res; a++) {
        const th = a / 48 * Math.PI * 2;
        const x = st.x + Math.cos(th) * r, y = st.y + Math.sin(th) * r;
        const ang = faceTrackAngle(x, y);
        const G = okSpot(st, x, y, ang);
        if (G) { res = { ...st, x, y, angle: ang }; placed.push(G); }
      }
    }
    if (!res) res = { ...st, skip: true };   // yer bulunamazsa tribünü hiç koyma (yola girmesin)
    return res;
  }).filter(s => !s.skip);
}

function buildTrackAndScenery(idx) {
  mapIdx = ((idx % MAPS.length) + MAPS.length) % MAPS.length;
  const mp = MAPS[mapIdx];
  const P = mp.points;
  S = [];
  for (let i = 0; i < P.length; i++) {
    const p0 = P[(i + P.length - 1) % P.length], p1 = P[i], p2 = P[(i + 1) % P.length], p3 = P[(i + 2) % P.length];
    if (mp.fine) {
      const sl = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), nn = Math.max(4, Math.round(sl / 9));
      for (let q = 0; q < nn; q++) {
        const t = q / nn, t2 = t * t, t3 = t2 * t;
        S.push([0, 1].map(k => .5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
      }
    } else for (let t = 0; t < 1; t += 1 / 40) {
      const t2 = t * t, t3 = t2 * t;
      S.push([0, 1].map(k => .5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  N = S.length;
  path = new Path2D();
  S.forEach((p, i) => i ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1]));
  path.closePath();

  S0 = 0; let bd = 1e9;
  S.forEach((p, i) => {
    const d = Math.hypot(p[0] - 0, p[1] - 0);
    if (d < bd) { bd = d; S0 = i; }
  });
  LP = S[S0]; LN = S[(S0 + 1) % N];
  const tl = Math.hypot(LN[0] - LP[0], LN[1] - LP[1]) || 1;
  tx = (LN[0] - LP[0]) / tl; ty = (LN[1] - LP[1]) / tl;
  nx = ty; ny = -tx; LA = Math.atan2(ty, tx);

  RAMPS = [];
  for (const rp of (mp.ramps || [])) {
    let bi = 0, bd2 = 1e18;
    S.forEach((p, i) => { const d = (p[0] - rp[0]) ** 2 + (p[1] - rp[1]) ** 2; if (d < bd2) { bd2 = d; bi = i; } });
    const a = S[(bi - 1 + N) % N], b = S[(bi + 3) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    RAMPS.push({ x: S[bi][0], y: S[bi][1], ux: (b[0] - a[0]) / l, uy: (b[1] - a[1]) / l, i: bi });
  }

  seed = 11 + mapIdx * 97;
  items = [];
  mm = null;
  const stands = placeStands(mp);
  let bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9;
  for (const p of S) { bx0 = Math.min(bx0, p[0]); bx1 = Math.max(bx1, p[0]); by0 = Math.min(by0, p[1]); by1 = Math.max(by1, p[1]); }
  bx0 -= 380; bx1 += 380; by0 -= 380; by1 += 380;
  const rx = () => bx0 + rnd() * (bx1 - bx0), ry = () => by0 + rnd() * (by1 - by0);
  let plen = 0; for (let i = 0; i < N; i++) { const a = S[i], b = S[(i + 1) % N]; plen += Math.hypot(a[0] - b[0], a[1] - b[1]); }
  const K = mp.long ? Math.max(1, plen / 3800) : 1;   // uzun pistlerde sahne nesneleri pist uzunluğuyla orantılı

  const isPointInAnyStand = (x, y, pad = 28) => {
    for (const st of stands) {
      const halfW = (st.cols * st.spacingX) * 0.5 + pad;
      const halfD = (st.rows * st.spacingY) * 0.5 + pad;
      const dx = x - st.x, dy = y - st.y;
      const ca = Math.cos(-st.angle), sa = Math.sin(-st.angle);
      const lx = dx * ca - dy * sa, ly = dx * sa + dy * ca;
      if (Math.abs(lx) < halfW && Math.abs(ly) < halfD) return true;
    }
    return false;
  };

  for (const st of stands) {
    items.push({
      t: 'stand',
      x: st.x, y: st.y, z: 0,
      angle: st.angle, rows: st.rows, cols: st.cols,
      spacingX: st.spacingX, spacingY: st.spacingY,
      seatColors: st.seatColors, roofColor: st.roofColor,
      bannerText: st.bannerText, kind: st.kind
    });

    const ca = Math.cos(st.angle), sa = Math.sin(st.angle);
    for (let r = 0; r < st.rows; r++) {
      for (let c = 0; c < st.cols; c++) {
        if (rnd() < 0.12) continue;
        const lx = (c - (st.cols - 1) * 0.5) * st.spacingX + (rnd() - 0.5) * 2;
        const ly = (r - (st.rows - 1) * 0.5) * st.spacingY + (rnd() - 0.5) * 2;
        const wx = st.x + lx * ca - ly * sa;
        const wy = st.y + lx * sa + ly * ca;
        if (!isSafeFromTrack(wx, wy, 2)) continue;
        const tierZ = 3 + r * 5.2;
        const cheerType = rnd() < 0.30 ? 'flag' : (rnd() < 0.52 ? 'scarf' : (rnd() < 0.78 ? 'wave' : 'jump'));
        items.push({
          t: 'p',
          x: wx, y: wy, z: tierZ,
          ph: rnd() * 9,
          skin: pick(skins),
          hair: pick(hairs),
          shirt: rnd() < 0.6 ? pick(st.seatColors) : pick(shirts),
          pants: pick(pantsColors),
          cheer: cheerType,
          flagColor: pick(flagColors),
          inStand: true
        });
      }
    }
  }

  const nSide = Math.round(12 * K);
  const trackSideIndices = mp.long ? Array.from({ length: nSide }, (_, q) => 8 + Math.round(q * (N - 16) / nSide)) : [8, 22, 42, 68, 96, 128, 162, 198, 236, 276, 318, 362];
  for (let idxS = 0; idxS < trackSideIndices.length; idxS++) {
    const si = trackSideIndices[idxS] % N;
    const p = S[si], q = S[(si + 1) % N];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l;
    const pxN = uy, pyN = -ux;
    const side = idxS % 2 === 0 ? 1 : -1;
    const countInGroup = 7 + (idxS % 4) * 2;
    for (let k = 0; k < countInGroup; k++) {
      const along = (k - countInGroup * 0.5) * 9.5;
      const across = TW * 0.5 + 27 + (k % 2) * 8 + rnd() * 3;
      const fx = p[0] + ux * along + pxN * side * across;
      const fy = p[1] + uy * along + pyN * side * across;
      const coastalBound = mp.theme.envType === 'coastal' ? fx < 90 : (mp.theme.envType === 'harbor' ? !waterAt(fx - 20, fy) : true);
      if (isSafeFromTrack(fx, fy, 4) && coastalBound && !isPointInAnyStand(fx, fy, 16)) {
        const cheerPool = ['flag', 'scarf', 'wave', 'jump'];
        items.push({
          t: 'p',
          m: k === 0 && idxS % 3 === 0 ? 1 : 0,
          x: fx, y: fy, z: 0,
          ph: rnd() * 9,
          skin: pick(skins),
          hair: k === 0 && idxS % 3 === 0 ? '#fff' : pick(hairs),
          shirt: k === 0 && idxS % 3 === 0 ? '#e87820' : pick(shirts),
          pants: pick(pantsColors),
          cheer: cheerPool[(k + idxS) % cheerPool.length],
          flagColor: pick(flagColors)
        });
      }
    }
  }

  const towerX = LP[0] + nx * (TW / 2 + 46);
  const towerY = LP[1] + ny * (TW / 2 + 46) - 6;
  if (isSafeFromTrack(towerX, towerY, 8)) {
    items.push({ t: 'tower', x: towerX, y: towerY, z: 0 });
  }

  for (const r of RAMPS) for (const sd of [-1, 1]) {
    const qx = r.x - r.ux * 34 + (-r.uy) * sd * (TW / 2 + 30), qy = r.y - r.uy * 34 + r.ux * sd * (TW / 2 + 30);
    if (isSafeFromTrack(qx, qy, 2) && !isPointInAnyStand(qx, qy, 10) && !(mp.theme.envType === 'harbor' && waterAt(qx - 16, qy))) items.push({ t: 'rampSign', x: qx, y: qy, z: 0 });
  }

  for (let i = 5, n = 0; i < N; i += 10, n++) {
    const p = S[i], q = S[(i + 1) % N], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l, sd = n % 2 ? 1 : -1;
    const x = p[0] + uy * sd * (TW / 2 + 21), y = p[1] - ux * sd * (TW / 2 + 21);
    const coastalBound = mp.theme.envType === 'coastal' ? x < 88 : (mp.theme.envType === 'harbor' ? !waterAt(x - 20, y) : true);
    if (dT(x, y) > TW / 2 + 18 && coastalBound && !isPointInAnyStand(x, y, 14) && Math.hypot(x - LP[0], y - LP[1]) > 75) {
      const adPalette = mp.id === 'sokak'
        ? ['#ef4444', '#0284c7', '#facc15']
        : (mp.id === 'orman' ? ['#15803d', '#b45309', '#facc15'] : ['#2a5cc8', '#e8782a', '#d83030']);
      items.push({ t: 'ad', x, y, z: 0, ux, uy, c: adPalette[n % 3] });
    }
  }

  const env = mp.theme.envType;
  if (env === 'coastal') {
    let palmCount = 0, bushCount = 0;
    for (let n = 0; n < 180 && (palmCount < 48 || bushCount < 52); n++) {
      const x = -1050 + rnd() * 1120;
      const y = -1080 + rnd() * 1750;
      if (isSafeFromTrack(x, y, 16) && x < 90 && !isPointInAnyStand(x, y, 36)) {
        if (palmCount < 48 && rnd() < 0.48) {
          items.push({ t: 'palm', x, y, z: 0, ph: rnd() * 9, h: 16 + rnd() * 8 });
          palmCount++;
        } else if (bushCount < 52) {
          items.push({ t: 'bush', x, y, z: 0, c: pick(mp.theme.flowerPalette), style: 'coastal' });
          bushCount++;
        }
      }
    }
  } else if (env === 'forest') {
    let treeCount = 0, logCount = 0;
    for (let n = 0; n < 260 * K && (treeCount < 95 * K || logCount < 45 * K); n++) {
      const x = mp.long ? rx() : -1050 + rnd() * 1450;
      const y = mp.long ? ry() : -1150 + rnd() * 1850;
      if (isSafeFromTrack(x, y, 18) && !isPointInAnyStand(x, y, 36)) {
        if (treeCount < 95 * K && rnd() < 0.68) {
          items.push({ t: 'forestTree', x, y, z: 0, ph: rnd() * 9, h: 20 + rnd() * 12, kind: rnd() < 0.55 ? 'pine' : 'oak' });
          treeCount++;
        } else if (logCount < 45 * K) {
          items.push({ t: 'forestDetail', x, y, z: 0, kind: rnd() < 0.5 ? 'stump' : 'fern', c: pick(mp.theme.flowerPalette) });
          logCount++;
        }
      }
    }
  } else if (env === 'street') {
    let bldCount = 0, propCount = 0;
    for (let n = 0; n < 220 * K && (bldCount < 46 * K || propCount < 60 * K); n++) {
      const x = mp.long ? rx() : -1050 + rnd() * 1350;
      const y = mp.long ? ry() : -980 + rnd() * 1650;
      if (isSafeFromTrack(x, y, 34) && !isPointInAnyStand(x, y, 48)) {
        if (bldCount < 46 * K && rnd() < 0.45) {
          const bColors = ['#94a3b8', '#cbd5e1', '#b45309', '#991b1b', '#334155', '#d97706'];
          items.push({ t: 'building', x, y, z: 0, w: 28 + Math.floor(rnd() * 16), h: 32 + Math.floor(rnd() * 28), c: pick(bColors), win: rnd() < 0.5 ? '#fef08a' : '#bae6fd' });
          bldCount++;
        } else if (propCount < 60 * K) {
          items.push({ t: 'streetProp', x, y, z: 0, kind: rnd() < 0.55 ? 'lamp' : 'hydrant' });
          propCount++;
        }
      }
    }
  } else if (env === 'snow') {
    let trees = 0, rocks = 0, men = 0;
    for (let n = 0; n < 520 * K && (trees < 100 * K || rocks < 36 * K || men < 8 * K); n++) {
      const x = rx(), y = ry();
      if (isSafeFromTrack(x, y, 20) && !isPointInAnyStand(x, y, 36)) {
        const q = rnd();
        if (trees < 100 * K && q < 0.62) { items.push({ t: 'forestTree', x, y, z: 0, ph: rnd() * 9, h: 20 + rnd() * 12, kind: 'pine', snow: true }); trees++; }
        else if (rocks < 36 * K && q < 0.9) { items.push({ t: 'canyonRock', x, y, z: 0, w: 16 + Math.floor(rnd() * 16), h: 12 + Math.floor(rnd() * 14), pal: 'ice' }); rocks++; }
        else if (men < 8 * K) { items.push({ t: 'streetProp', x, y, z: 0, kind: 'snowman' }); men++; }
      }
    }
  } else if (env === 'harbor') {
    let cont = 0, lamps = 0;
    const cc = ['#dc2626', '#2563eb', '#f59e0b', '#16a34a', '#e5e7eb', '#7c3aed', '#0891b2'];
    for (let n = 0; n < 700 && (cont < 70 || lamps < 26); n++) {
      const x = rx(), y = ry();
      if (isSafeFromTrack(x, y, 26) && !isPointInAnyStand(x, y, 40) && !waterAt(x - 30, y) && !waterAt(x + 30, y) && !waterAt(x, y - 30) && !waterAt(x, y + 30)) {
        if (cont < 70 && rnd() < 0.7) { items.push({ t: 'container', x, y, z: 0, c: pick(cc), stack: rnd() < 0.4 ? 2 : 1 }); cont++; }
        else if (lamps < 26) { items.push({ t: 'streetProp', x, y, z: 0, kind: 'lamp' }); lamps++; }
      }
    }
  } else if (env === 'volcano') {
    let rocks = 0, lava = 0;
    for (let n = 0; n < 520 && (rocks < 60 || lava < 26); n++) {
      const x = rx(), y = ry();
      if (isSafeFromTrack(x, y, 24) && !isPointInAnyStand(x, y, 40)) {
        if (rocks < 60 && rnd() < 0.6) { items.push({ t: 'canyonRock', x, y, z: 0, w: 18 + Math.floor(rnd() * 18), h: 14 + Math.floor(rnd() * 18), pal: 'dark' }); rocks++; }
        else if (lava < 26 && isSafeFromTrack(x, y, 46)) { items.push({ t: 'lavaPool', x, y, z: 0, w: 12 + Math.floor(rnd() * 14), ph: rnd() * 9 }); lava++; }
      }
    }
  } else if (env === 'canyon') {
    let rockCount = 0, cactusCount = 0;
    for (let n = 0; n < 220 * K && (rockCount < 55 * K || cactusCount < 55 * K); n++) {
      const x = mp.long ? rx() : -1050 + rnd() * 1450;
      const y = mp.long ? ry() : -1120 + rnd() * 1800;
      if (isSafeFromTrack(x, y, 20) && !isPointInAnyStand(x, y, 38)) {
        if (rockCount < 55 * K && rnd() < 0.5) {
          items.push({ t: 'canyonRock', x, y, z: 0, w: 18 + Math.floor(rnd() * 16), h: 14 + Math.floor(rnd() * 16) });
          rockCount++;
        } else if (cactusCount < 55 * K) {
          items.push({ t: 'cactus', x, y, z: 0, h: 14 + Math.floor(rnd() * 10), c: pick(mp.theme.flowerPalette) });
          cactusCount++;
        }
      }
    }
  }
}

const CARS = [
  ['#e83a2c','#a01818','#ff5040','SEN'],
  ['#35b8c8','#1a7080','#ffffff','AI'],
  ['#4cc070','#287040','#e8f4e8','AI'],
  ['#2f5fd0','#18337a','#ffffff','AI'],
  ['#e8c030','#907010','#222','AI'],
  ['#a050d0','#60288a','#ffd0ff','AI']
];

// ================= SES (Web Audio, dosyasız - her şey kodla üretilir) =================
const SFX = (() => {
  let ac = null, master = null, noiseBuf = null, eng = null, sk = null, gr = null, intake = null, on = true;
  const VOL = .55;
  const AC = () => globalThis.AudioContext || globalThis.webkitAudioContext;
  function mkNoise() {
    const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  function loopNoise(type, freq, q) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q || 1; g.gain.value = 0;
    s.connect(f); f.connect(g); g.connect(master); s.start();
    return { g, f };
  }
  function init() {
    if (ac) { if (ac.state == 'suspended') ac.resume(); return; }
    const C = AC(); if (!C) return;
    try {
      ac = new C(); master = ac.createGain(); master.gain.value = on ? VOL : 0; master.connect(ac.destination);
      noiseBuf = mkNoise();
      // motor: 4 osilatör (ince ayarsız çift testere + kare + alt ses) -> doyurma -> filtre -> ateşleme titreşimi
      const mk = (type, vol) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; g.gain.value = vol; o.connect(g); o.start(); return { o, g }; };
      const a1 = mk('sawtooth', .5), a2 = mk('sawtooth', .38), a3 = mk('square', .26), a4 = mk('sine', .55);
      const mix = ac.createGain(), sh = ac.createWaveShaper(), f = ac.createBiquadFilter(), trem = ac.createGain(), g = ac.createGain();
      const curve = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; curve[i] = Math.tanh(x * 2.6); }
      sh.curve = curve; f.type = 'lowpass'; f.frequency.value = 600; f.Q.value = 1.4; trem.gain.value = .72; g.gain.value = 0;
      [a1, a2, a3, a4].forEach(a => a.g.connect(mix));
      mix.connect(sh); sh.connect(f); f.connect(trem); trem.connect(g); g.connect(master);
      const lfo = ac.createOscillator(), ld = ac.createGain(); lfo.type = 'sine'; lfo.frequency.value = 30; ld.gain.value = .28; lfo.connect(ld); ld.connect(trem.gain); lfo.start();
      eng = { a1: a1.o, a2: a2.o, a3: a3.o, a4: a4.o, f, g, lfo, ld };
      intake = loopNoise('bandpass', 750, 1.3);   // gaz verince emiş / egzoz hışırtısı
      sk = loopNoise('bandpass', 1500, .9);     // lastik çığlığı
      gr = loopNoise('lowpass', 380, .7);       // çim / pist dışı uğultusu
    } catch (e) { ac = null; }
  }
  const ok = () => ac && on && ac.state != 'closed';
  function tone(f, d, type, v, f2, delay) {
    if (!ok()) return;
    const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v || .15, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02);
  }
  function noise(d, f, v, type, f2, delay) {
    if (!ok()) return;
    const t = ac.currentTime + (delay || 0), s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; fl.type = type || 'lowpass'; fl.frequency.setValueAtTime(f, t);
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(fl); fl.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + d + .02);
  }
  const api = {
    init,
    get on() { return on; },
    set on(v) { on = !!v; if (master) master.gain.setTargetAtTime(on ? VOL : 0, ac.currentTime, .03); },
    toggle() { api.on = !on; init(); if (on) tone(660, .1, 'square', .12); return on; },
    // her karede: motor, kayma ve çim sesi
    update(pl, st, up) {
      if (!ac || !eng) return;
      const t = ac.currentTime, live = st == 'race' || st == 'ready' || st == 'count' || st == 'done';
      const racing = st == 'race' || st == 'done', thr = st == 'race' && up ? 1 : 0;
      const rpm = pl.rpm == null ? .2 : pl.rpm, cut = pl.shiftT > 0 && pl.shiftDir > 0;      // yukarı vites: gaz kesilir
      const boost = pl.bt > 0 ? 1.1 : 1, f = (36 + rpm * 118) * boost * (pl.air ? 1.12 : 1);
      eng.a1.frequency.setTargetAtTime(f, t, .035); eng.a2.frequency.setTargetAtTime(f * 1.007, t, .035);
      eng.a3.frequency.setTargetAtTime(f * .5, t, .035); eng.a4.frequency.setTargetAtTime(f * .5, t, .035);
      eng.lfo.frequency.setTargetAtTime(f * .5, t, .05);
      eng.ld.gain.setTargetAtTime(.18 + (1 - rpm) * .22 + (cut ? .2 : 0), t, .08);
      const load = (thr ? 1 : .25) * (cut ? .25 : 1);                                          // yük: gazda parlak, bırakınca boğuk
      eng.f.frequency.setTargetAtTime(330 + rpm * 900 + load * 700, t, .05);
      const vol = live ? (racing ? (.06 + .08 * load + .05 * rpm) : .045 + .05 * Math.max(0, rpm - .25)) : 0;
      eng.g.gain.setTargetAtTime(vol, t, .04);
      intake.g.gain.setTargetAtTime(live && racing ? thr * (.015 + .05 * rpm) * (cut ? 0 : 1) : 0, t, .06);
      intake.f.frequency.setTargetAtTime(500 + rpm * 900, t, .08);
      const slide = st == 'race' && !pl.air && pl.v > 40 && (pl.dft || Math.abs(pl.lat) > 26);
      sk.g.gain.setTargetAtTime(slide ? Math.min(.17, .05 + Math.abs(pl.lat) * .0014 + (pl.dft ? .03 : 0)) : 0, t, .05);
      sk.f.frequency.setTargetAtTime(1200 + Math.min(900, Math.abs(pl.lat) * 9), t, .08);
      const off = st == 'race' && !pl.air && pl.d > TW / 2 + 3 && Math.abs(pl.v) > 25;
      gr.g.gain.setTargetAtTime(off ? Math.min(.2, Math.abs(pl.v) * .0012) : 0, t, .06);
    },
    shift(dir) {
      if (dir > 0) { noise(.16, 3200, .09, 'bandpass', 900); tone(210, .07, 'square', .04, 120); }      // turbo 'pşş' + vites tıkı
      else { noise(.1, 1400, .06, 'bandpass', 500); tone(150, .09, 'sawtooth', .04, 230); }                // aşağı vites: gaz tıkırtısı
    },
    beep(go) { go ? tone(880, .5, 'square', .16) : tone(440, .16, 'square', .14); },
    tick() { tone(520, .05, 'square', .07); },
    hit(v) { const k = Math.min(1, v / 130); noise(.28, 900, .22 + .3 * k, 'lowpass', 120); tone(95, .18, 'sine', .25 * (.5 + k), 45); },
    bump() { noise(.1, 1800, .12, 'bandpass', 600); tone(180, .08, 'square', .06, 90); },
    jump() { noise(.35, 500, .1, 'bandpass', 1800); tone(260, .3, 'triangle', .08, 520); },
    land(v) { const k = Math.min(1, v / 160); noise(.22, 700, .18 + .2 * k, 'lowpass', 150); tone(80, .15, 'sine', .22, 40); },
    driftStart() { noise(.18, 2200, .12, 'bandpass', 900); },
    charge(lv) { tone(lv == 2 ? 1320 : 990, .09, 'square', .09); tone(lv == 2 ? 1760 : 1320, .09, 'square', .07, null, .06); },
    boost(lv) { noise(.7 + lv * .2, 400, .22, 'bandpass', 3200); tone(180, .5 + lv * .2, 'sawtooth', .1, 720); },
    lap() { tone(784, .12, 'square', .11); tone(1047, .22, 'square', .11, null, .1); },
    finish() { [523, 659, 784, 1047, 784, 1047].forEach((n, i) => tone(n, i > 3 ? .35 : .14, 'square', .12, null, i * .13)); }
  };
  return api;
})();
['keydown', 'pointerdown', 'touchstart'].forEach(ev => addEventListener(ev, () => SFX.init(), { capture: true }));

let cars = [], parts = [], state = 'ready', cd = 0, rt = 0, goT = 0;
let cam = { x: 0, y: 60 }, OX = 0, OY = 0, T = 0, best = 0, flash = 0;
const tc = {}, k = {};
// ---- dokunmatik kolaylık modu: otomatik gaz + direksiyon asistanı (klavye kullanılınca kapanır) ----
let touchPlay = false;
const ASSIST = 1;      // 0 = asistan kapalı, 1 = tam; oyuncu direksiyon verdikçe asistan geri çekilir
addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') touchPlay = true; }, true);
addEventListener('keydown', () => { touchPlay = false; }, true);

function reset(keepMap = true) {
  if (!keepMap) buildTrackAndScenery(mapIdx);
  seed = 5 + mapIdx * 31;
  const AI = MAPS[mapIdx].ai;
  const ON = window.ONLINE && ONLINE.active ? ONLINE : null;      // online yarış: herkesin ızgara yeri/rengi sunucu slotuna göre
  cars = CARS.map((d0, i) => {
    const gs = ON ? ON.gridSlot(i) : i, d = CARS[gs];
    const row = gs >> 1, col = gs & 1, o = -45 - row * 38;
    const x = LP[0] + tx * o + nx * (col ? -17 : 17);
    const y = LP[1] + ty * o + ny * (col ? -17 : 17);
    const c = {
      body: d[0], dk: d[1], helm: d[2], name: d0[3], ck: gs, vm: vehOf(i),
      p: i == 2, x, y, a: LA, v: 0, i: 0, d: 0, z: 0, vz: 0, air: false, gz: 0, jumpT: 0, jumpD: 0, ramp: null, jx: 0, jy: 0,
      lap: 0, ls: 0, bl: 0, fin: 0, ft: 0,
      gear: 0, rpm: .2, shiftT: 0, shiftDir: 0, lat: 0, sm: 0, dft: 0, dd: 0, dc: 0, bt: 0, bpw: 0, drLock: 0,
      max: i == 2 ? 205 : (198 + rnd() * 16) * AI.spd * (ON ? ON.diff : DIFFS[diffIdx]).spd, rb: 1,
      lane: (rnd() - .5) * 30 * AI.lane, ph: rnd() * 9, idx: i
    };
    let m = 1e9;
    S.forEach((p, j) => {
      const dd = Math.hypot(x - p[0], y - p[1]);
      if (dd < m) { m = dd; c.i = j; }
    });
    c.pp = (c.i - S0 + N) % N;
    c.tot = c.pp - N;
    return c;
  });
  if (ON) ON.decorate(cars);
  cam = { x: LP[0], y: LP[1] + 60 };
  parts = []; skids = []; shake = 0; state = 'ready'; rt = 0; best = 0;
}

function selectMap(nextIdx) {
  buildTrackAndScenery(nextIdx);
  reset(true);
}

function begin() { if (state == 'ready') { try { screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} state = 'count'; cd = 0; SFX.beep(0); if (window.ONLINE) ONLINE.onBegin(); } }

// ================= MENÜ =================
const DIFFS = [
  { name: 'KOLAY',  spd: 0.93,  rub: 0.5 },
  { name: 'NORMAL', spd: 1.0,   rub: 1.0 },
  { name: 'ZOR',    spd: 1.02,  rub: 1.2 }
];
const LAP_OPTS = [1, 2, 3, 5, 7];
let steerMode = 0;  // 0 = SOL/SAĞ DÜĞME, 1 = JOYSTICK
let ctlMode = 0;   // 0 = OTOMATİK (otomatik gaz + yol asistanı, dokunmatikte), 1 = MANUEL (her şey oyuncuda)
let vehIdx = 0;   // oyuncunun seçtiği araç modeli (vehicles.js)
let diffIdx = 1, menuSel = 0, resumeRace = false, showHelp = false, savedMap = 0;
try {
  const sv = JSON.parse(localStorage.getItem('turboGpKart') || '{}');
  if (sv.d >= 0 && sv.d < DIFFS.length) diffIdx = sv.d | 0;
  if (LAP_OPTS.includes(sv.l)) LAPS = sv.l;
  if (sv.m >= 0 && sv.m < MAPS.length) savedMap = sv.m | 0;
  if (sv.s === 0) SFX.on = false;
  if (sv.c === 1) ctlMode = 1;
  if (sv.k === 1) steerMode = 1;
  if (sv.v >= 0 && sv.v < VEH.length) vehIdx = sv.v | 0;
} catch (e) {}
function applyCtlMode() { try { const r = document.documentElement.classList; r.toggle('manual', ctlMode === 1); r.toggle('stick', steerMode === 1); tc.ax = 0; } catch (e) {} }
applyCtlMode();
// Araç dağılımı: oyuncu seçtiğini sürer (cars[2]); botlar diğer modellerden sırayla alır
function vehOf(i) {
  if (i === 2) return vehIdx;
  const k = [0, 1, 3, 4, 5].indexOf(i);
  return (vehIdx + 1 + Math.max(0, k)) % VEH.length;
}
function applyVeh() { cars.forEach((c, i) => { c.vm = vehOf(i); }); }
function saveSettings() {
  try { localStorage.setItem('turboGpKart', JSON.stringify({ d: diffIdx, l: LAPS, m: mapIdx, s: SFX.on ? 1 : 0, c: ctlMode, k: steerMode, v: vehIdx })); } catch (e) {}
}
// Zorluk yıldızları: glif yerine çizilen, her yerde görünen sarı yıldızlar
function drawStar(cx, cy, r, on) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i & 1 ? r * 0.45 : r;
    const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.closePath();
  g.fillStyle = on ? '#ffe040' : 'rgba(0,0,0,.45)';
  g.fill();
  g.lineWidth = 1;
  g.strokeStyle = on ? '#000' : '#b89b22';
  g.stroke();
}
function drawStars(n, xLeft, cy, r) {
  const step = r * 2 + 2;
  for (let i = 0; i < 5; i++) drawStar(xLeft + r + i * step, cy, r, i < n);
  return 5 * step;
}
function menuItems() {
  const a = [];
  if (resumeRace) a.push({ id: 'resume', label: 'DEVAM ET' });
  a.push({ id: 'start', label: resumeRace ? 'YENİDEN BAŞLAT' : 'YARIŞA BAŞLA' });
  a.push({ id: 'online', label: 'ONLINE YARIŞ' });
  a.push({ id: 'rocket', label: 'ARABA FUTBOLU' });
  a.push({ id: 'lb', label: 'LİDERLİK TABLOSU' });
  a.push({ id: 'friends', label: 'ARKADAŞLAR', val: window.ONLINE && ONLINE.friendBadge && ONLINE.friendBadge() ? ONLINE.friendBadge() + ' İSTEK' : 'EKLE · DAVET' });
  a.push({ id: 'cups', label: 'KUPALARIM', val: (window.ONLINE && ONLINE.cupTotal ? ONLINE.cupTotal() : 0) + ' PUAN' });
  a.push({ id: 'veh', label: 'ARAÇ', val: VEH[vehIdx].name, arrows: 1 });
  a.push({ id: 'map', label: 'PİST', val: MAPS[mapIdx].name, arrows: 1, stars: MAPS[mapIdx].ai.stars });
  a.push({ id: 'diff', label: 'BOT ZORLUĞU', val: DIFFS[diffIdx].name, arrows: 1 });
  a.push({ id: 'laps', label: 'TUR SAYISI', val: String(LAPS), arrows: 1 });
  a.push({ id: 'steer', label: 'DİREKSİYON', val: steerMode ? 'JOYSTICK' : 'DÜĞME', arrows: 1 });
  a.push({ id: 'ctl', label: 'KONTROL', val: ctlMode ? 'MANUEL' : 'OTOMATİK', arrows: 1 });
  a.push({ id: 'help', label: 'KONTROLLER', val: showHelp ? 'GİZLE' : 'GÖSTER' });
  return a;
}
function openMenu() {
  resumeRace = state == 'race';
  state = 'menu'; menuSel = 0; showHelp = false;
}
function menuAdjust(dir) {
  const it = menuItems()[menuSel];
  if (!it) return;
  if (it.id == 'veh') { vehIdx = (vehIdx + dir + VEH.length) % VEH.length; applyVeh(); saveSettings(); return; }   // yarışı sıfırlamaz
  if (it.id == 'steer') { steerMode = steerMode ? 0 : 1; applyCtlMode(); saveSettings(); return; }
  if (it.id == 'ctl') {                      // kontrol modu: yarışı sıfırlamaz
    ctlMode = ctlMode ? 0 : 1; applyCtlMode(); saveSettings(); return;
  }
  if (it.id == 'map') { selectMap(mapIdx + dir); }
  else if (it.id == 'diff') { diffIdx = (diffIdx + dir + DIFFS.length) % DIFFS.length; reset(true); }
  else if (it.id == 'laps') { LAPS = LAP_OPTS[(LAP_OPTS.indexOf(LAPS) + dir + LAP_OPTS.length) % LAP_OPTS.length]; reset(true); }
  else return;
  state = 'menu'; resumeRace = false;      // ayar değişince yarış baştan başlar
  menuSel = Math.max(0, menuItems().findIndex(x => x.id == it.id));
  saveSettings();
}
function menuActivate() {
  const it = menuItems()[menuSel];
  if (!it) return;
  if (it.id == 'resume') { state = 'race'; resumeRace = false; }
  else if (it.id == 'start') { resumeRace = false; reset(true); begin(); }
  else if (it.id == 'help') { showHelp = !showHelp; }
  else if (it.id == 'online') { ONLINE.openLobby(); }
  else if (it.id == 'rocket') { location.href = 'rocket.html'; }
  else if (it.id == 'lb') { ONLINE.openLeaderboard(); }
  else if (it.id == 'cups') { ONLINE.openCups(); }
  else if (it.id == 'friends') { ONLINE.openFriends(); }
  else menuAdjust(1);
}
function menuKey(code) {
  if (code) SFX.tick();
  const n = menuItems().length;
  if (code == 'ArrowUp' || code == 'KeyW') menuSel = (menuSel + n - 1) % n;
  else if (code == 'ArrowDown' || code == 'KeyS') menuSel = (menuSel + 1) % n;
  else if (code == 'ArrowLeft' || code == 'KeyA') menuAdjust(-1);
  else if (code == 'ArrowRight' || code == 'KeyD') menuAdjust(1);
  else if (code == 'Enter' || code == 'Space') menuActivate();
  else if (code == 'Escape') { if (resumeRace) { state = 'race'; resumeRace = false; } else { state = 'ready'; } showHelp = false; }
}
const MENU_Y0 = 66, MENU_RH = 20;
function menuPointer(px, py) {
  const its = menuItems(), i = Math.floor((py - MENU_Y0 + 2) / MENU_RH);
  if (i < 0 || i >= its.length || px < W / 2 - 124 || px > W / 2 + 124) return;
  menuSel = i;
  if (its[i].arrows) menuAdjust(px < W / 2 + 10 ? -1 : 1);
  else menuActivate();
}
function drawMenu() {
  g.fillStyle = 'rgba(8,12,20,.8)'; g.fillRect(0, 0, W, H);
  tx_('TURBO GP KART', W / 2, 34, '#ffe040', 20, 'center');
  tx_('Kart Yarışı · 6 kart · ' + LAPS + ' tur', W / 2, 49, '#8fe0ff', 8, 'center');
  menuItems().forEach((it, i) => {
    const y = MENU_Y0 + i * MENU_RH, sel = i == menuSel;
    g.fillStyle = sel ? 'rgba(255,224,64,.18)' : 'rgba(255,255,255,.06)';
    g.fillRect(W / 2 - 120, y, 240, 16);
    g.strokeStyle = sel ? '#ffe040' : 'rgba(255,255,255,.25)'; g.lineWidth = 1;
    g.strokeRect(W / 2 - 119.5, y + .5, 239, 15);
    tx_((sel ? '▶ ' : '  ') + it.label, W / 2 - 112, y + 11, sel ? '#ffe040' : '#fff', 8);
    if (it.stars) {
      const col = sel ? '#8fe0ff' : '#cbd5e1', r = 4.5, sw = 5 * (r * 2 + 2);
      tx_('▶', W / 2 + 112, y + 11, col, 8, 'right');
      drawStars(it.stars, W / 2 + 112 - 12 - sw, y + 8, r);
      const nx = W / 2 + 112 - 12 - sw - 6;
      tx_(it.val, nx, y + 11, col, 8, 'right');
      g.font = 'bold 8px monospace';
      tx_('◀', nx - g.measureText(it.val).width - 6, y + 11, col, 8, 'right');
    } else if (it.val != null) tx_((it.arrows ? '◀ ' : '') + it.val + (it.arrows ? ' ▶' : ''), W / 2 + 112, y + 11, sel ? '#8fe0ff' : '#cbd5e1', 8, 'right');
  });
  if (showHelp) {
    box(W / 2 - 150, 192, 300, 40);
    tx_('↑↓ / W S  gaz · fren-geri     ← → / A D  direksiyon', W / 2, 205, '#fff', 8, 'center');
    tx_('BOŞLUK / SHIFT  drift  (bırakınca TURBO)', W / 2, 216, '#ffe040', 8, 'center');
    tx_('ESC menü · M pist (yarış öncesi) · N ses', W / 2, 227, '#cbd5e1', 7, 'center');
  } else {
    tx_('↑↓ seç · ←→ değiştir · ENTER onayla · ESC geri', W / 2, H - 12, '#94a3b8', 7, 'center');
  }
}

addEventListener('keydown', e => {
  if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;     // isim/oda kodu yazarken oyun tuşları çalışmasın
  if (window.ONLINE && ONLINE.modalOpen) { ONLINE.key(e); return; }
  k[e.code] = 1;
  if (e.code == 'KeyN') { SFX.toggle(); saveSettings(); return; }
  if (e.code.startsWith('Arrow') || e.code == 'Space') e.preventDefault();
  if (state == 'menu') { menuKey(e.code); return; }
  if (e.code == 'Escape' && (state == 'ready' || state == 'race' || state == 'done' || state == 'count')) {
    if (window.ONLINE && ONLINE.active && state != 'done') { ONLINE.askLeave(); return; }   // online yarışta oyun durmaz
    if (state != 'count') { openMenu(); }
    return;
  }
  if (state == 'ready' && (e.code == 'KeyM' || e.code == 'Tab')) {
    e.preventDefault();
    selectMap(mapIdx + 1);
  }
  if (e.code == 'Enter' || e.code == 'Space') {
    if (state == 'ready') begin();
    else if (state == 'done') { if (window.ONLINE && ONLINE.again()) return; reset(true); if (window.DOM_UI) begin(); }
  }
});
addEventListener('keyup', e => k[e.code] = 0);

// ---- SOL / SAĞ direksiyon düğmeleri: basılı tuttukça direksiyon yumuşakça açılır, parmağı kaydırınca yön değişir ----
(() => {
  const zone = document.getElementById('steerZone'); if (!zone) return;
  const bl = zone.querySelector('.sl'), br = zone.querySelector('.sr');
  let id = null, side = 0, hold = 0, raf = 0, last = 0;
  const show = () => { bl.classList.toggle('dn', side < 0); br.classList.toggle('dn', side > 0); };
  const tick = t => {
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    if (side) { hold += dt; tc.ax = side * Math.min(1, .8 + hold / .15 * .2); }
    raf = side ? requestAnimationFrame(tick) : 0;
  };
  const setSide = s => {
    if (s === side) return;
    side = s; hold = 0; show();
    if (!s) tc.ax = 0; else { tc.ax = s * .8; if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  };
  const pick = e => { const r = zone.getBoundingClientRect(); return e.clientX < r.left + r.width / 2 ? -1 : 1; };
  const release = () => { id = null; setSide(0); };
  zone.addEventListener('pointerdown', e => {
    if (id !== null || state == 'menu' || state == 'done') return;
    id = e.pointerId; try { zone.setPointerCapture(id); } catch (x) {}
    setSide(pick(e)); if (state == 'ready') begin(); e.preventDefault();
  });
  zone.addEventListener('pointermove', e => { if (e.pointerId === id) { setSide(pick(e)); e.preventDefault(); } });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => zone.addEventListener(ev, e => { if (e.pointerId === id || ev === 'lostpointercapture') release(); }));
  addEventListener('pointerup', e => { if (e.pointerId === id) release(); }, true);
  addEventListener('pointercancel', e => { if (e.pointerId === id) release(); }, true);
  addEventListener('touchend', e => { if (!e.touches || e.touches.length === 0) release(); }, { passive: true, capture: true });
  addEventListener('touchcancel', release, { passive: true, capture: true });
  addEventListener('turbo-release', release);
  setInterval(() => { if (id !== null && (state == 'menu' || state == 'done')) release(); }, 300);
})();

// ---- joystick (sol yarı: parmağı nereye koyarsan taban oraya gelir) ----
// v26: yarış oyunlarındaki gibi — geniş hareket alanı, ölü bölge, üstel (expo) eğri, hıza duyarlı direksiyon,
// yumuşak filtre ve ağır merkezleme. Küçük hareket = hafif direksiyon, tam direksiyon için parmak sonuna kadar gitmeli.
(() => {
  const zone = document.getElementById('joyZone'), base = document.getElementById('joy'), knob = document.getElementById('joyKnob');
  if (!zone) return;
  const DZ = .12,        // ölü bölge: titreyen parmak direksiyonu oynatmasın
        FULL = .95,      // tam direksiyon: parmak neredeyse sona gelince (hassas ince ayar aralığı geniş)
        CURVE = 2.0,     // üstel eğri: ortada çok yumuşak, uçta sert (2 = karesel)
        SMOOTH_IN = 9,   // direksiyon açılırken filtre hızı (küçük = daha yumuşak)
        SMOOTH_OUT = 14, // merkeze dönerken filtre hızı
        REACH = 1.0;     // parmak hareket mesafesi (taban yarıçapının oranı)
  let id = null, cx = 0, R = 60, tgt = 0, raf = 0, last = 0;
  tc.ax = 0;
  const tick = t => {
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    const sm = (Math.abs(tgt) < Math.abs(tc.ax) || tgt * tc.ax < 0) ? SMOOTH_OUT : SMOOTH_IN;   // açılırken yumuşak, merkeze dönerken biraz hızlı
    tc.ax += (tgt - tc.ax) * Math.min(1, sm * dt);
    if (Math.abs(tgt - tc.ax) < .004) tc.ax = tgt;
    base.style.setProperty('--s', Math.abs(tc.ax).toFixed(3));
    base.style.setProperty('--al', tc.ax < 0 ? (-tc.ax).toFixed(3) : 0);
    base.style.setProperty('--ar', tc.ax > 0 ? tc.ax.toFixed(3) : 0);
    raf = (id !== null || tc.ax !== 0) ? requestAnimationFrame(tick) : 0;
  };
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const reset = () => {
    id = null; tgt = 0; zone.classList.remove('on'); base.style.left = base.style.bottom = '';
    knob.style.setProperty('--kx', '0px'); kick();
  };
  const upd = e => {
    let dx = e.clientX - cx;
    if (dx > R) { cx += dx - R; dx = R; } else if (dx < -R) { cx += dx + R; dx = -R; }   // parmak sınırı aşarsa taban peşinden gelir
    const zr = zone.getBoundingClientRect(), jr2 = base.offsetWidth / 2;
    const lx = Math.max(jr2 + 6, Math.min(zr.width - jr2 - 6, cx - zr.left)); cx = zr.left + lx;   // taban alan dışına çıkmasın
    base.style.left = lx + 'px'; dx = e.clientX - cx; dx = Math.max(-R, Math.min(R, dx));
    const a = Math.abs(dx) / R;
    knob.style.setProperty('--kx', (dx / R * base.offsetWidth * .26).toFixed(1) + 'px');   // topuz tabanın içinde kalır
    const n = a < DZ ? 0 : Math.min(1, (a - DZ) / (FULL - DZ));
    tgt = Math.sign(dx) * Math.pow(n, CURVE);
    kick();
  };
  zone.addEventListener('pointerdown', e => {
    if (id !== null || state == 'menu' || state == 'done') return;
    id = e.pointerId; try { zone.setPointerCapture(id); } catch (x) {}
    const r = zone.getBoundingClientRect(), jr = base.offsetWidth / 2; R = jr * REACH;
    const x = Math.max(jr + 6, Math.min(r.width - jr - 6, e.clientX - r.left)), y = Math.max(jr + 6, Math.min(r.height - 6, r.bottom - e.clientY));
    base.style.left = x + 'px'; base.style.bottom = Math.max(jr + 6, y) + 'px'; cx = r.left + x;
    zone.classList.add('on'); tc.ax = 0; upd(e);
    if (state == 'ready') begin();
    e.preventDefault();
  });
  zone.addEventListener('pointermove', e => { if (e.pointerId === id) { upd(e); e.preventDefault(); } });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => zone.addEventListener(ev, e => { if (e.pointerId === id || ev === 'lostpointercapture') reset(); }));
  setInterval(() => { if (id !== null && (state == 'menu' || state == 'done')) reset(); }, 300);
  // güvenlik ağı: parmak joystick alanı dışında kalkarsa / ekran döner / uygulama arka plana giderse joystick takılı kalmasın
  addEventListener('pointerup', e => { if (e.pointerId === id) reset(); }, true);
  addEventListener('pointercancel', e => { if (e.pointerId === id) reset(); }, true);
  addEventListener('pointermove', e => { if (id !== null && e.pointerId === id) upd(e); }, true);   // yakalama başarısız olsa da izler
  addEventListener('touchend', e => { if (!e.touches || e.touches.length === 0) reset(); }, { passive: true, capture: true });
  addEventListener('touchcancel', () => reset(), { passive: true, capture: true });
  addEventListener('turbo-release', reset);
})();

document.querySelectorAll('#pad button').forEach(b => {
  const n = b.dataset.k;
  b.onpointerdown = e => { tc[n] = 1; if (state == 'menu') { menuKey({ left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown', drift: 'Enter' }[n]); return; } if (state == 'ready') begin(); if (state == 'done') { if (window.ONLINE && ONLINE.again()) return; reset(true); } };
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => tc[n] = 0));
  addEventListener('turbo-release', () => { tc[n] = 0; });              // ekran dönünce / arka plana gidince buton basılı kalmasın
  addEventListener('touchend', e => { if (!e.touches || e.touches.length === 0) tc[n] = 0; }, { passive: true, capture: true });
});

cv.onpointerdown = e => {
  const rect = cv.getBoundingClientRect();
  const px = (e.clientX - rect.left) * (W / rect.width);
  const py = (e.clientY - rect.top) * (H / rect.height);
  if (window.DOM_UI) {            // menü / sonuç / düğmeler artık DOM üzerinde
    if (state == 'ready') begin();
    return;
  }
  if (state == 'menu') { menuPointer(px, py); return; }
  if ((state == 'ready' || state == 'race' || state == 'done') && px >= 54 && px < 94 && py > H - 22) { SFX.toggle(); saveSettings(); return; }
  if ((state == 'ready' || state == 'race' || state == 'done') && px < 52 && py > H - 22) { openMenu(); return; }
  if (state == 'ready') {
    if (py >= H / 2 + 28 && py <= H / 2 + 46) {
      if (px < W / 2 - 42) { selectMap(mapIdx - 1); return; }
      if (px > W / 2 + 42) { selectMap(mapIdx + 1); return; }
    }
    begin();
  } else if (state == 'done') {
    reset(true);
  }
};

const inp = () => ({
  up: k.ArrowUp || k.KeyW || tc.up,
  dn: k.ArrowDown || k.KeyS || tc.down,
  l: k.ArrowLeft || k.KeyA || tc.left,
  r: k.ArrowRight || k.KeyD || tc.right,
  dr: k.Space || k.ShiftLeft || k.ShiftRight || tc.drift
});

function ctl(c) {
  let thr = 0, st = 0, dr = 0;
  if (c.p && !c.fin) {
    const s = inp();
    thr = (s.up ? 1 : 0) - (s.dn ? 1 : 0);
    st = (s.r ? 1 : 0) - (s.l ? 1 : 0);
    if (!st && tc.ax) {                        // joystick: kısmi direksiyon, hız arttıkça yetki azalır (ince kontrol)
      const spd = Math.abs(c.v), f = Math.max(0, Math.min(1, (spd - JOY_LO) / (JOY_HI - JOY_LO)));
      st = tc.ax * (1 - f * (1 - JOY_MIN));
    }
    dr = s.dr ? 1 : 0;
    if (touchPlay && ctlMode === 0) {
      thr = s.dn ? -1 : 1;                      // otomatik gaz; FREN basılıysa frenle
      if (!c.air && !c.dft) {
        const AI = MAPS[mapIdx].ai, cl = x => Math.max(-1, Math.min(1, x));
        if (c.v > 15) {                         // yol asistanı: aracı yolun üstünde tutar, pist dışındaysa daha sert geri çeker
          const la = 4 + Math.floor(c.v / 45), t = S[(c.i + la) % N];
          let df = Math.atan2(t[1] - c.y, t[0] - c.x) - c.a;
          df = Math.atan2(Math.sin(df), Math.cos(df));
          const out = c.d > TW / 2 - 6 ? 1.35 : 1, as = cl(df * 2.4) * ASSIST * out, w = Math.max(0, Math.min(1, 1 - Math.abs(st) * 1.1));
          st = cl(st + as * w);
        }
        if (!s.dn) {                            // viraj öncesi otomatik gaz kesme / hafif fren (botların viraj hesabı, biraz cömert)
          const a1 = S[(c.i + 8) % N], b1 = S[(c.i + 22) % N], a2 = S[(c.i + 9) % N], b2 = S[(c.i + 23) % N];
          let cv2 = Math.atan2(b2[1] - b1[1], b2[0] - b1[0]) - Math.atan2(a2[1] - a1[1], a2[0] - a1[0]);
          cv2 = Math.abs(Math.atan2(Math.sin(cv2), Math.cos(cv2)));
          const tv = c.max * (1 - Math.min(.42, cv2 * AI.corner * .85));
          if (c.v > tv + 38) thr = -.6; else if (c.v > tv + 8) thr = 0;
        }
      }
    }
  } else {
    const AI = MAPS[mapIdx].ai, la = 4 + Math.floor(c.v / 55) + AI.look, t = S[(c.i + la) % N], t2 = S[(c.i + la + 1) % N];
    const l = Math.hypot(t2[0] - t[0], t2[1] - t[1]) || 1;
    const tx2 = t[0] + (t2[1] - t[1]) / l * c.lane, ty2 = t[1] - (t2[0] - t[0]) / l * c.lane;
    let df = Math.atan2(ty2 - c.y, tx2 - c.x) - c.a;
    df = Math.atan2(Math.sin(df), Math.cos(df));
    st = Math.max(-1, Math.min(1, df * 3.4));
    let av = 0, sl = 0;
    for (const o of cars) {
      if (o === c) continue;
      const dx = o.x - c.x, dy = o.y - c.y;
      const fx = dx * Math.cos(c.a) + dy * Math.sin(c.a), fy = -dx * Math.sin(c.a) + dy * Math.cos(c.a);
      if (fx > -6 && fx < 50 && Math.abs(fy) < 19) {
        av += (fy > 0 ? -1 : 1) * (1 - Math.max(0, fx) / 50);
        if (fx < 22 && o.v < c.v) sl = 1;
      }
    }
    st = Math.max(-1, Math.min(1, st + av * 1.2));
    const a = S[(c.i + 8) % N], b = S[(c.i + 22) % N], a2 = S[(c.i + 9) % N], b2 = S[(c.i + 23) % N];
    let cv2 = Math.atan2(b2[1] - b[1], b2[0] - b[0]) - Math.atan2(a2[1] - a[1], a2[0] - a[0]);
    cv2 = Math.abs(Math.atan2(Math.sin(cv2), Math.cos(cv2)));
    const tv = Math.min(BOT_TOP, c.max * c.rb) * (c.fin ? .6 : 1) * (1 - Math.min(AI.cap, cv2 * AI.corner));
    thr = c.v < tv ? 1 : (c.v > tv + 25 ? -.5 : 0);
    if (sl && thr > 0) thr = .3;
  }
  return [thr, st, dr];
}

const JOY_LO = 60, JOY_HI = 200, JOY_MIN = .72;   // joystick hıza duyarlı direksiyon (yukarıdaki SPD_* ile aynı)
const BOT_TOP = 238;   // botların rubber-band dahil ulaşabileceği mutlak hız tavanı (oyuncu: 205)

function rubber(c, dt) {
  // Oyuncunun gerisindeki botlar hafif hızlanır, çok önündekiler hafif yavaşlar: zorlu ama yenilebilir.
  const AI = MAPS[mapIdx].ai, pl = cars[2];
  if (c.p || state != 'race') { c.rb += (1 - c.rb) * Math.min(1, 2 * dt); return; }
  const gap = c.tot - pl.tot, R = 70, DF = window.ONLINE && ONLINE.active ? ONLINE.diff : DIFFS[diffIdx];
  const target = gap < 0 ? 1 + AI.rub * DF.rub * Math.min(1, -gap / R) : 1 - AI.rub * DF.rub * 0.6 * Math.min(1, gap / R);
  c.rb += (target - c.rb) * Math.min(1, 1.5 * dt);
}

// ================= SÜRÜŞ HİSSİ =================
// Araç durumu araç eksenindedir: v = ileri hız, lat = yanal kayma. Direksiyon çevrilince hız vektörü
// dünyada sabit kalır (rotFrame), lastik tutuşu yanal hızı söndürür -> gerçek kayma/drift hissi.
const DL1 = .7, DL2 = 1.5;          // drift şarj eşikleri (sn): mavi / turuncu mini-turbo
let skids = [], shake = 0;
const SKID_MAX = 1500;
function rotFrame(c, da) {
  const co = Math.cos(da), si = Math.sin(da), nv = c.v * co + c.lat * si;
  c.lat = c.lat * co - c.v * si; c.v = nv; c.a += da;
}
function endDrift(c) {
  const lv = c.dc >= DL2 ? 2 : c.dc >= DL1 ? 1 : 0;
  if (lv) {
    c.bt = lv == 2 ? 1.1 : .65; c.bpw = lv == 2 ? 1 : .65;
    c.v += lv == 2 ? 14 : 8;
    if (c.p) SFX.boost(lv);
    if (c.p) shake = Math.max(shake, lv == 2 ? 3 : 2);
    const ca = Math.cos(c.a), sa = Math.sin(c.a);
    for (let q = 0; q < 14; q++) parts.push({ x: c.x - ca * 12, y: c.y - sa * 12, z: 4, vx: -ca * 90 + (Math.random() - .5) * 70, vy: -sa * 90 + (Math.random() - .5) * 70, vz: 10 + Math.random() * 30, l: .4, c: lv == 2 ? '#ffa020' : '#5ab8ff', s: 2 });
  }
  c.dft = 0; c.dc = 0; c.cl = 0;
}

// ================= VİTES (6 vites; devir yavaş yavaş yükselir, vites atınca düşer) =================
const GEAR_TOP = [72, 112, 148, 176, 196, 225];     // her vitesin bitiş hızı
const GS_UP = 1.8, GS_DN = 4, MIN_DWELL = .65;      // şanzıman hızı gerçek hızı geriden izler (atalet) -> vitesler yavaş yavaş geçer
function gearUpdate(c, dt) {
  if (c.gs == null) { c.gs = 0; c.gt = 0; }
  const av = Math.abs(c.v);
  c.gs += (av - c.gs) * Math.min(1, (av > c.gs ? GS_UP : GS_DN) * dt);
  c.gt += dt;
  const sp = c.gs, g = c.gear;
  if (c.shiftT > 0) c.shiftT -= dt;
  const real = Math.min(1.1, sp / GEAR_TOP[g]);
  let tgt = .22 + .78 * real;
  if ((state == 'ready' || state == 'count') && inp().up) tgt = .82;           // start çizgisinde gaza basınca motor bağırır
  if (c.air) tgt = Math.min(1, tgt + .15);
  const rate = tgt > c.rpm ? (c.shiftT > 0 ? 4 : 3.2) : 4.5;                   // yükselirken yavaş, düşerken hızlı
  c.rpm += (tgt - c.rpm) * Math.min(1, rate * dt);
  if (c.rpm > .99) c.rpm = .99;
  if (c.shiftT <= 0 && state != 'ready' && state != 'count') {
    if (g < 5 && c.gt > MIN_DWELL && (c.rpm > .95 || real > 1.02)) {
      c.gear++; c.gt = 0; c.shiftT = .45; c.shiftDir = 1; SFX.shift(1);
    } else if (g > 0 && sp < GEAR_TOP[g - 1] * .8) {
      c.gear--; c.gt = 0; c.shiftT = .25; c.shiftDir = -1; c.rpm = Math.min(1, c.rpm + .16); SFX.shift(-1);
    }
  }
}

function step(dt) {
  for (const c of cars) {
    if (c.remote) { ONLINE.remoteStep(c, dt); continue; }       // uzaktaki oyuncu: fizik yok, ağdan gelen konum
    let thr = 0, st = 0, dr = 0;
    rubber(c, dt);
    if (state == 'race' || c.fin) [thr, st, dr] = ctl(c);
    if (c.air) { thr = 0; st *= .15; }
    if (c.jumpT > 0) c.jumpT -= dt;
    const off = !c.air && c.d > TW / 2 + 3, ms = off ? 75 : (c.p ? c.max : Math.min(BOT_TOP, c.max * c.rb));

    // direksiyon yumuşatma: tuş anında fırlamaz, yumuşakça açılır ve hızlıca merkeze döner
    c.sm += (st - c.sm) * Math.min(1, (c.p ? (st ? (tc.ax ? 6 : 8) : 12) : 16) * dt);

    // drift (oyuncu): tuşa bas + direksiyon -> kay, şarj ol, bırakınca mini-turbo
    if (c.p) {
      const can = !c.air && state == 'race' && !c.fin;
      if (!dr) c.drLock = 0;
      if (c.dft) {
        if (!dr || !can || c.v < 55) { endDrift(c); if (dr) c.drLock = 1; }
      } else if (dr && can && !c.drLock && c.v > 95 && Math.abs(c.sm) > .3) {
        c.dft = 1; c.dd = c.sm > 0 ? 1 : -1; c.dc = 0; c.cl = 0; SFX.driftStart();
        c.lat -= c.dd * Math.min(c.v, 220) * .07;      // girişte arka uç hafifçe savrulur
        shake = Math.max(shake, 1.2);
      }
    }
    let se = c.sm;
    if (c.dft) {
      const t = (c.sm * c.dd + 1) / 2;                 // 0: ters direksiyon, 1: virajın içine
      se = c.dd * (.25 + .9 * t);
      c.dc += dt * (.3 + .7 * t);
      const lv2 = c.dc >= DL2 ? 2 : c.dc >= DL1 ? 1 : 0;
      if (lv2 > (c.cl | 0)) { c.cl = lv2; SFX.charge(lv2); }
    }

    // boyuna dinamikler: güçlü kalkış, tavana doğru yumuşayan ivme, turbo
    const boosting = c.bt > 0, bw = boosting ? c.bpw : 0, msb = ms * (1 + .22 * bw);
    if (boosting) c.bt -= dt;
    if (thr > 0) c.v += 190 * (1 - .45 * Math.min(1, Math.max(0, c.v) / msb)) * dt * thr;
    else if (thr < 0) c.v += (c.v > 0 ? -280 : -110) * dt;
    else if (!c.air && c.v) c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), 28 * dt);   // motor freni
    if (boosting && !off && c.v < msb) c.v += (msb - c.v) * Math.min(1, 3 * dt);
    c.v -= c.v * (c.air ? .06 : .38) * dt;
    if (c.v > msb) c.v -= (c.v - msb) * 3 * dt;
    if (c.v < -45) c.v = -45;
    if (c.p) gearUpdate(c, dt);

    // yön: hız büyüdükçe biraz daha ağır, düşük hızda hassas
    const sp = Math.abs(c.v);
    rotFrame(c, se * 2.6 * dt * Math.min(1, sp / 45) * (1 - sp / 800) * (c.v >= 0 ? 1 : -1));

    // lastik tutuşu: normal sürüşte yanal kayma çabuk söner; drift'te uzun süre kayar; çimde gevşer
    const grip = c.air ? 0 : c.dft ? 6 : off ? 5 : (c.p ? 13 : 16);
    c.lat *= Math.exp(-grip * dt);
    if (c.v > 0) c.v -= Math.abs(c.lat) * .2 * dt;      // kayarken hafif hız kaybı

    c.x += (Math.cos(c.a) * c.v - Math.sin(c.a) * c.lat) * dt;
    c.y += (Math.sin(c.a) * c.v + Math.cos(c.a) * c.lat) * dt;

    // ---- rampa & havada kalma ----
    const ri = rampInfo(c.x, c.y), gh = ri.h;
    if (ri.r) c.ramp = ri.r;
    if (c.air) {
      c.vz -= GRAV * dt; c.z += c.vz * dt;
      if (c.z <= gh) {
        const imp = -c.vz;
        c.z = gh; c.air = false; c.vz = 0;
        if (imp > 50) {
          if (c.p) SFX.land(imp);
          c.v *= .965;
          for (let q = 0; q < 8; q++) parts.push({ x: c.x, y: c.y, z: gh + 2, vx: (Math.random() - .5) * 90, vy: (Math.random() - .5) * 90, vz: 20 + Math.random() * 30, l: .5, c: '#e5e7eb', s: 2 });
        }
        if (c.p) { c.jumpD = Math.hypot(c.x - c.jx, c.y - c.jy); c.jumpT = 2.6; }
      }
    } else if (gh < c.z - .6) {
      const rr = c.ramp, along = rr ? Math.cos(c.a - Math.atan2(rr.uy, rr.ux)) : 1;
      c.vz = Math.max(0, c.v * along) * (RAMP_H / RAMP_L);
      c.air = true; c.jx = c.x; c.jy = c.y; if (c.p) SFX.jump();
      if (c.v > 100) c.v += 8;
      for (let q = 0; q < 6; q++) parts.push({ x: c.x, y: c.y, z: c.z, vx: (Math.random() - .5) * 60, vy: (Math.random() - .5) * 60, vz: 10 + Math.random() * 30, l: .4, c: '#ffd040', s: 2 });
    } else c.z = gh;
    c.gz = gh;

    let bd = 1e9, bi = c.i;
    for (let o = -12; o <= 28; o++) {
      const j = (c.i + o + N) % N, d = (c.x - S[j][0]) ** 2 + (c.y - S[j][1]) ** 2;
      if (d < bd) { bd = d; bi = j; }
    }
    if (bd > 160 * 160) {
      for (let j = 0; j < N; j++) {
        const d = (c.x - S[j][0]) ** 2 + (c.y - S[j][1]) ** 2;
        if (d < bd) { bd = d; bi = j; }
      }
    }
    c.i = bi; c.d = Math.sqrt(bd);

    const lim = TW / 2 + 12;
    if (c.d > lim) {
      const s0 = S[c.i], wnx = (c.x - s0[0]) / c.d, wny = (c.y - s0[1]) / c.d;   // duvarın dışa bakan yönü
      c.x = s0[0] + wnx * lim; c.y = s0[1] + wny * lim;
      if (c.v > 60 && Math.random() < .5) {
        for (let q = 0; q < 3; q++) parts.push({ x: c.x, y: c.y, z: 8, vx: (Math.random() - .5) * 60, vy: (Math.random() - .5) * 60, vz: 30 + Math.random() * 30, l: .4, c: '#ffd040', s: 1 });
      }
      if (!c.air) {
        const ca = Math.cos(c.a), sa = Math.sin(c.a), fr = Math.pow(.35, dt);
        let wx = ca * c.v - sa * c.lat, wy = sa * c.v + ca * c.lat;
        const vn = wx * wnx + wy * wny;                 // > 0: duvara doğru
        if (vn > 0) {
          wx -= wnx * vn * 1.1; wy -= wny * vn * 1.1;  // hafif sekme
          if (c.dft && vn > 30) c.dc = 0;               // sert çarpma drift şarjını sıfırlar
          if (c.p && vn > 25) { shake = Math.max(shake, Math.min(4, vn * .05)); SFX.hit(vn); }
        }
        wx *= fr; wy *= fr;                             // sürtünme: duvar boyunca kayar ama yavaşlar
        c.v = wx * ca + wy * sa; c.lat = -wx * sa + wy * ca;
        if (ca * wnx + sa * wny > 0) {                  // burun duvara bakıyorsa duvara paralel dön
          const sg = (-wny * ca + wnx * sa) >= 0 ? 1 : -1;
          let df = Math.atan2(sg * wnx, -sg * wny) - c.a;
          df = Math.atan2(Math.sin(df), Math.cos(df));
          rotFrame(c, df * Math.min(1, 5 * dt));
        }
      }
    }

    // ---- sürüş efektleri: kayma izi, lastik dumanı, drift kıvılcımı, turbo alevi ----
    {
      const ca = Math.cos(c.a), sa = Math.sin(c.a), rx = c.x - ca * 10, ry = c.y - sa * 10;
      const slide = !c.air && c.z <= (c.gz || 0) + .5 && c.v > 40 && (c.dft || Math.abs(c.lat) > 26 || (thr < 0 && c.v > 130));
      if (slide) {
        for (const sd of [-6, 6]) {
          const wx = rx - sa * sd, wy = ry + ca * sd;
          if (c.d <= TW / 2 + 2 && !(c.gz > 0)) skids.push(wx, wy);
          if (Math.random() < .55) parts.push({ x: wx, y: wy, z: 2, vx: (Math.random() - .5) * 26 - ca * 10, vy: (Math.random() - .5) * 26 - sa * 10, vz: 14 + Math.random() * 10, l: .55, c: Math.random() < .5 ? '#eceff3' : '#b8bcc6', s: 3 });
        }
        if (skids.length > SKID_MAX * 2) skids.splice(0, 4);
      }
      if (c.dft && c.dc >= DL1) {
        const col = c.dc >= DL2 ? '#ffa020' : '#5ab8ff';
        for (const sd of [-6, 6]) if (Math.random() < .7) parts.push({ x: rx - sa * sd, y: ry + ca * sd, z: 3, vx: (Math.random() - .5) * 70, vy: (Math.random() - .5) * 70, vz: 25 + Math.random() * 30, l: .3, c: col, s: 2 });
      }
      if (c.bt > 0) {
        for (let q = 0; q < 2; q++) parts.push({ x: c.x - ca * 13, y: c.y - sa * 13, z: 5 + Math.random() * 3, vx: -ca * 60 + (Math.random() - .5) * 20, vy: -sa * 60 + (Math.random() - .5) * 20, vz: 6, l: .28, c: Math.random() < .5 ? '#ffd040' : '#ff7020', s: 3 });
        if (c.p) shake = Math.max(shake, .8);
      }
    }

    const th = MAPS[mapIdx].theme;
    if (!c.air && c.d > TW / 2 + 3 && Math.abs(c.v) > 30 && Math.random() < .6) {
      const pCol = th.envType === 'coastal' && c.x > 95 ? th.sand : th.detailLight;
      parts.push({ x: c.x - Math.cos(c.a) * 8, y: c.y - Math.sin(c.a) * 8, z: 2, vx: (Math.random() - .5) * 20, vy: (Math.random() - .5) * 20, vz: 20, l: .6, c: pCol, s: 3 });
    } else if (thr > 0 && c.v < 90 && Math.random() < .3) {
      parts.push({ x: c.x - Math.cos(c.a) * 11, y: c.y - Math.sin(c.a) * 11, z: 3, vx: 0, vy: 0, vz: 14, l: .4, c: '#ddd', s: 2 });
    }

    const pr = (c.i - S0 + N) % N;
    if (c.pp > N * .75 && pr < N * .25) {
      c.lap++;
      if (c.lap > 1) {
        const lt = rt - c.ls;
        if (!c.bl || lt < c.bl) c.bl = lt;
        if (c.p && (!best || lt < best)) best = lt;
        flash = 1.5;
        if (c.p && c.lap <= LAPS) SFX.lap();
      }
      c.ls = rt;
      if (c.lap > LAPS && !c.fin) {
        c.fin = 1; c.ft = rt;
        if (c.p) { state = 'done'; SFX.finish(); if (window.ONLINE) ONLINE.onFinish(c); }
      }
    } else if (c.pp < N * .25 && pr > N * .75) {
      c.lap--;
    }
    c.pp = pr;
    c.tot = c.lap * N + pr - (c.lap == 0 ? N : 0);
  }

  for (let i = 0; i < cars.length; i++) {
    for (let j = i + 1; j < cars.length; j++) {
      const a = cars[i], b = cars[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (Math.abs(a.z - b.z) > 10) continue;
      if (d < 18 && d > .01) {
        const o = (18 - d) / 2, ux = dx / d, uy = dy / d;
        const fa = b.remote ? 2 : (a.remote ? 0 : 1), fb = a.remote ? 2 : (b.remote ? 0 : 1);   // uzaktaki araç itilmez; yerel araç tüm payı alır
        a.x -= ux * o * fa; a.y -= uy * o * fa; b.x += ux * o * fb; b.y += uy * o * fb;
        const m = (a.v + b.v) / 2, kk = Math.min(1, 3 * dt);
        if ((a.p || b.p) && shake < 1.5) SFX.bump();
        if (a.p || b.p) shake = Math.max(shake, 1.5);
        a.v += (m - a.v) * kk; b.v += (m - b.v) * kk;
        for (let q = 0; q < 2; q++) parts.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: 6, vx: (Math.random() - .5) * 50, vy: (Math.random() - .5) * 50, vz: 40, l: .3, c: '#fff', s: 1 });
      }
    }
  }

  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.l -= dt; }
  parts = parts.filter(p => p.l > 0);

  const pl = cars[2], pca = Math.cos(pl.a), psa = Math.sin(pl.a);
  const wvx = pca * pl.v - psa * pl.lat, wvy = psa * pl.v + pca * pl.lat;   // gerçek hareket yönü
  const lead = .27 + (pl.bt > 0 ? .08 : 0);
  cam.x += (pl.x + wvx * lead - cam.x) * Math.min(1, 5 * dt);
  cam.y += (pl.y + wvy * lead - cam.y) * Math.min(1, 5 * dt);
  shake = Math.max(0, shake - 12 * dt);
}

const iso = (dy = 0) => g.setTransform(1, .5, -1, .5, OX, OY + dy);
const scr = () => g.setTransform(1, 0, 0, 1, 0, 0);
const P2S = (x, y, z = 0) => [(x - y) + OX, (x + y) * .5 + OY - z];

function world() {
  const th = MAPS[mapIdx].theme;
  scr();
  g.fillStyle = th.groundBase;
  g.fillRect(0, 0, W, H);
  iso();

  const cs = 50;
  const x0 = Math.floor((cam.x - 380) / cs), x1 = Math.floor((cam.x + 380) / cs);
  const y0 = Math.floor((cam.y - 380) / cs), y1 = Math.floor((cam.y + 380) / cs);

  for (let i = x0; i <= x1; i++) {
    for (let j = y0; j <= y1; j++) {
      if (th.envType === 'coastal' && i * cs >= 100) continue;
      const h = ((i * 73856093) ^ (j * 19349663)) >>> 0;
      g.fillStyle = (i + j) & 1 ? th.tileA : th.tileB;
      g.fillRect(i * cs, j * cs, cs, cs);

      if (th.envType === 'street') {
        g.strokeStyle = 'rgba(15,23,42,0.22)';
        g.lineWidth = 1;
        g.strokeRect(i * cs, j * cs, cs, cs);
        if (h % 4 === 0) {
          g.fillStyle = '#94a3b8';
          g.fillRect(i * cs + 22, j * cs + 22, 6, 6);
        }
      } else if (th.envType === 'forest') {
        if (h % 3 === 0) { g.fillStyle = th.detailLight; g.fillRect(i * cs + h % 38, j * cs + (h >> 8) % 38, 4, 3); }
        if (h % 4 === 0) { g.fillStyle = th.dirtPatch; g.fillRect(i * cs + (h >> 5) % 34, j * cs + (h >> 11) % 34, 8, 6); }
      } else {
        if (h % 3 == 0) { g.fillStyle = th.detailLight; g.fillRect(i * cs + h % 40, j * cs + (h >> 8) % 40, 3, 2); }
        if (h % 5 == 0) { g.fillStyle = th.detailDark; g.fillRect(i * cs + (h >> 4) % 40, j * cs + (h >> 12) % 40, 3, 2); }
      }
    }
  }

  if (th.envType === 'coastal') {
    g.fillStyle = th.sand;
    g.fillRect(100, cam.y - 450, 55, 900);
    g.fillStyle = th.sandDot;
    for (let j = y0; j <= y1; j++) {
      const h = (j * 2654435761) >>> 0;
      g.fillRect(105 + h % 35, j * 50 + (h >> 9) % 40, 3, 2);
    }

    g.fillStyle = th.water;
    g.fillRect(150, cam.y - 450, 900, 900);
    g.setLineDash([22, 26]); g.lineDashOffset = -T * 14;
    g.strokeStyle = th.waterFoam; g.lineWidth = 3;
    g.beginPath(); g.moveTo(152, cam.y - 450); g.lineTo(152, cam.y + 450); g.stroke();
    g.strokeStyle = th.waterWave; g.lineWidth = 2;
    for (let q = 1; q < 5; q++) {
      g.lineDashOffset = T * 10 * q;
      g.setLineDash([16 + q * 4, 34]);
      g.beginPath(); g.moveTo(152 + q * 40, cam.y - 450); g.lineTo(152 + q * 40, cam.y + 450); g.stroke();
    }
    g.setLineDash([]);
  }

  if (th.envType === 'harbor') {
    g.fillStyle = th.water;
    g.fillRect(-2600, -1600, 1720, 3600);
    g.fillRect(-880, -10, 330, 240);
    g.setLineDash([22, 26]); g.lineDashOffset = -T * 14;
    g.strokeStyle = th.waterFoam; g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-882, -1300); g.lineTo(-882, -10); g.lineTo(-552, -10); g.lineTo(-552, 230); g.lineTo(-882, 230); g.lineTo(-882, 1100);
    g.stroke();
    g.strokeStyle = th.waterWave; g.lineWidth = 2;
    for (let q = 1; q < 5; q++) {
      g.lineDashOffset = T * 10 * q; g.setLineDash([16 + q * 4, 34]);
      g.beginPath(); g.moveTo(-882 - q * 40, -1300); g.lineTo(-882 - q * 40, 1100); g.stroke();
    }
    g.setLineDash([]);
  }

  if (th.hasGrandstandArea) {
    g.fillStyle = '#6c7384';
    g.fillRect(-205, -195, 102, 260);
    const rc = ['#3a5cb8', '#c8c8d0', '#d04a3a', '#3a5cb8', '#c8c8d0', '#d04a3a'];
    for (let r = 0; r < 6; r++) { g.fillStyle = rc[r]; g.fillRect(-119 - r * 13, -195, 5, 260); }
    g.fillStyle = '#8c93a2';
    g.fillRect(-103, -195, 3, 260);
  }

  g.lineJoin = 'round';
  iso(3); g.strokeStyle = '#0f172a'; g.lineWidth = TW + 44; g.stroke(path);
  iso(); g.strokeStyle = '#cbd5e1'; g.lineWidth = TW + 40; g.stroke(path);
  g.setLineDash([16, 16]); g.strokeStyle = '#ef4444'; g.lineWidth = TW + 40; g.stroke(path);
  g.setLineDash([]);
  g.strokeStyle = th.groundBase; g.lineWidth = TW + 34; g.stroke(path);

  iso(4); g.strokeStyle = th.roadShadow; g.lineWidth = TW + 32; g.stroke(path);
  iso(); g.lineWidth = TW + 28; g.strokeStyle = th.curbOutA; g.stroke(path);
  g.setLineDash([26, 26]); g.strokeStyle = th.curbOutB; g.stroke(path);
  g.setLineDash([]); g.lineWidth = TW + 14; g.strokeStyle = th.curbInA; g.stroke(path);
  g.setLineDash([12, 12]); g.strokeStyle = th.curbInB; g.stroke(path);
  g.setLineDash([]); g.lineWidth = TW + 4; g.strokeStyle = th.asphaltEdge; g.stroke(path);
  g.lineWidth = TW; g.strokeStyle = th.asphalt; g.stroke(path);
  g.lineWidth = TW - 30; g.strokeStyle = th.asphaltInner; g.stroke(path);
  g.lineWidth = 2; g.setLineDash([14, 20]); g.strokeStyle = 'rgba(255,255,255,.32)'; g.stroke(path);
  g.setLineDash([]);

  iso();
  g.translate(LP[0], LP[1]);
  g.rotate(LA);
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < TW / 7; c++) {
      g.fillStyle = (r + c) & 1 ? '#fff' : '#111';
      g.fillRect(r * 7 - 7, -TW / 2 + c * 7, 7, 7);
    }
  }
  drawRamps();
}

function drawRamps() {
  if (!RAMPS.length) return;
  scr();
  const hw = RAMP_W / 2, slope = RAMP_H / RAMP_L;
  const poly = (pts, fill) => {
    g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
    g.fillStyle = fill; g.fill(); g.lineWidth = 1; g.strokeStyle = '#14110f'; g.stroke();
  };
  for (const r of RAMPS) {
    const px = -r.uy, py = r.ux;
    const Pt = (u, v, z) => P2S(r.x + r.ux * u + px * v, r.y + r.uy * u + py * v, z);
    const A = Pt(0, -hw, 0), B = Pt(0, hw, 0), C = Pt(RAMP_L, hw, RAMP_H), D = Pt(RAMP_L, -hw, RAMP_H), E = Pt(RAMP_L, -hw, 0), F = Pt(RAMP_L, hw, 0);
    // yalnızca kameraya bakan yüzler çizilir
    if (r.uy - r.ux > 0.02) poly([A, D, E], '#b57b10');
    if (r.ux - r.uy > 0.02) poly([B, C, F], '#8f5e0a');
    if (r.ux + r.uy > 0.02) {
      poly([D, C, F, E], '#1f1a10');
      const bands = 6, bw = RAMP_W / bands;
      for (let q = 0; q < bands; q += 2) poly([Pt(RAMP_L, -hw + q * bw, 0), Pt(RAMP_L, -hw + (q + 1) * bw, 0), Pt(RAMP_L, -hw + (q + 1) * bw, RAMP_H), Pt(RAMP_L, -hw + q * bw, RAMP_H)], '#facc15');
    }
    poly([A, B, C, D], '#f2b01e');
    // yön okları (chevron)
    g.lineCap = 'butt'; g.lineJoin = 'miter'; g.strokeStyle = '#3a2606'; g.lineWidth = 3;
    for (let k = 0; k < 3; k++) {
      const u = 12 + k * 14, z1 = (u - 5) * slope, z2 = (u + 5) * slope;
      const a = Pt(u - 5, -hw * .6, z1), b = Pt(u + 5, 0, z2), c2 = Pt(u - 5, hw * .6, z1);
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c2[0], c2[1]); g.stroke();
    }
    g.lineJoin = 'round';
  }
}

function drawStand(st) {
  const halfW = (st.cols * st.spacingX) * 0.5 + 8;
  const halfD = (st.rows * st.spacingY) * 0.5 + 8;
  const corners = [
    [-halfW, -halfD], [halfW, -halfD], [halfW, halfD], [-halfW, halfD]
  ].map(([lx, ly]) => {
    const wx = st.x + lx * Math.cos(st.angle) - ly * Math.sin(st.angle);
    const wy = st.y + lx * Math.sin(st.angle) + ly * Math.cos(st.angle);
    return { wx, wy, base: P2S(wx, wy, 0), top: P2S(wx, wy, st.rows * 5.2 + 4) };
  });

  g.fillStyle = 'rgba(0,0,0,0.34)';
  g.beginPath();
  corners.forEach((pt, idx) => idx ? g.lineTo(pt.base[0], pt.base[1] + 3) : g.moveTo(pt.base[0], pt.base[1] + 3));
  g.closePath();
  g.fill();

  for (let r = 0; r < st.rows; r++) {
    const z1 = (r + 1) * 5.2;
    const ly0 = -halfD + r * st.spacingY, ly1 = ly0 + st.spacingY;
    const quad = [[-halfW, ly0], [halfW, ly0], [halfW, ly1], [-halfW, ly1]].map(([lx, ly]) => {
      const wx = st.x + lx * Math.cos(st.angle) - ly * Math.sin(st.angle);
      const wy = st.y + lx * Math.sin(st.angle) + ly * Math.cos(st.angle);
      return P2S(wx, wy, z1);
    });
    g.fillStyle = st.seatColors[r % st.seatColors.length];
    g.beginPath();
    quad.forEach((pt, idx) => idx ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]));
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(20,17,15,0.6)';
    g.lineWidth = 1;
    g.stroke();
  }

  const frontA = P2S(
    st.x - halfW * Math.cos(st.angle) + halfD * Math.sin(st.angle),
    st.y - halfW * Math.sin(st.angle) - halfD * Math.cos(st.angle),
    st.rows * 5.2 + 5
  );
  const frontB = P2S(
    st.x + halfW * Math.cos(st.angle) + halfD * Math.sin(st.angle),
    st.y + halfW * Math.sin(st.angle) - halfD * Math.cos(st.angle),
    st.rows * 5.2 + 5
  );
  g.strokeStyle = st.roofColor;
  g.lineWidth = 4;
  g.beginPath(); g.moveTo(frontA[0], frontA[1]); g.lineTo(frontB[0], frontB[1]); g.stroke();
  g.strokeStyle = '#ffe040';
  g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(frontA[0], frontA[1] - 2); g.lineTo(frontB[0], frontB[1] - 2); g.stroke();
}

const ol = (x, y, w, h, c) => { g.fillStyle = '#14110f'; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = c; g.fillRect(x, y, w, h); };
const PS = {}, O_ = '#14110f', sh = (h, k) => '#' + [1, 3, 5].map(j => Math.min(255, Math.round(parseInt(h.substr(j, 2), 16) * k)).toString(16).padStart(2, '0')).join('');

function psp(p, f, st) {
  const key = [p.skin, p.hair, p.shirt, p.pants || '#1e293b', p.m ? 1 : 0, st, f].join();
  if (PS[key]) return PS[key];
  const c = document.createElement('canvas'); c.width = 20; c.height = 30;
  const q = c.getContext('2d'), px = (x, y, w, h, v) => { q.fillStyle = v; q.fillRect(x, y, w, h); };
  const olp = (x, y, w, h, v) => { px(x - 1, y - 1, w + 2, h + 2, O_); px(x, y, w, h, v); };
  const sk = p.skin, hr = p.hair, sc = p.shirt, pt = p.pants || '#1e293b';

  olp(6, 23, 3, 4, pt);
  olp(11, 23, 3, 4, pt);
  px(5, 27, 4, 2, '#f8fafc');
  px(11, 27, 4, 2, '#f8fafc');

  if (f) {
    olp(1, 7, 3, 8, sc);
    olp(16, 7, 3, 8, sc);
    olp(1, 4, 3, 3, sk);
    olp(16, 4, 3, 3, sk);
  } else {
    olp(2, 15, 3, 7, sc);
    olp(15, 15, 3, 7, sc);
    px(2, 21, 3, 2, sk);
    px(15, 21, 3, 2, sk);
  }

  if (st == 1) olp(4, 5, 12, 11, hr);

  olp(5, 14, 10, 9, sc);
  px(6, 15, 2, 7, sh(sc, 1.25));
  px(12, 15, 2, 8, sh(sc, 0.72));
  px(6, 18, 8, 2, '#ffffff');
  px(8, 14, 4, 2, sk);

  olp(5, 4, 10, 9, sk);
  px(13, 5, 2, 7, sh(sk, 0.84));

  if (st == 0 || st == 1) {
    px(5, 3, 10, 3, hr);
    px(5, 6, 2, 3, hr);
    px(13, 6, 2, 3, hr);
    px(7, 3, 4, 1, sh(hr, 1.3));
  } else if (st == 2) {
    olp(5, 2, 10, 4, sc);
    olp(3, 5, 13, 2, sc);
    px(6, 3, 8, 1, '#ffe040');
  } else if (st == 3) {
    olp(8, 0, 4, 4, hr);
    px(5, 3, 10, 3, hr);
    px(5, 6, 1, 2, hr);
    px(14, 6, 1, 2, hr);
  } else {
    px(5, 3, 10, 3, hr);
    px(5, 6, 10, 1, '#f4f4f4');
    px(6, 7, 3, 2, '#0f172a');
    px(11, 7, 3, 2, '#0f172a');
    px(9, 7, 2, 1, '#64748b');
  }

  if (st != 4) {
    px(7, 7, 1, 2, '#1a1010');
    px(12, 7, 1, 2, '#1a1010');
    px(7, 7, 1, 1, '#ffffff');
  }
  px(6, 10, 1, 1, '#e8907a');
  px(13, 10, 1, 1, '#e8907a');
  if (f) px(9, 10, 2, 2, '#5a1a1a');
  else px(9, 11, 2, 1, '#b4483a');

  if (p.m) {
    olp(5, 1, 10, 5, '#ffffff');
    px(4, 5, 12, 1, '#e87820');
  }
  return PS[key] = c;
}

function person(sx, sy, p) {
  const wavePhase = Math.sin(T * 6.8 + p.ph);
  const f = wavePhase > .35 ? 1 : 0;
  const hop = p.cheer === 'jump' ? Math.max(0, Math.round(Math.sin(T * 8 + p.ph) * 3)) : 0;
  const st = Math.floor(p.ph * 10) % 5;

  g.fillStyle = 'rgba(0,0,0,.28)';
  g.fillRect(sx - 6, sy - 1, 12, 2);
  g.drawImage(psp(p, f, st), sx - 10, sy - 29 - f - hop);

  if (p.cheer === 'scarf') {
    const sway = Math.round(Math.sin(T * 7.5 + p.ph) * 2);
    g.fillStyle = '#14110f';
    g.fillRect(sx - 9 + sway, sy - 27 - hop, 18, 4);
    g.fillStyle = p.flagColor || '#ffe040';
    g.fillRect(sx - 8 + sway, sy - 26 - hop, 16, 2);
    g.fillStyle = p.shirt;
    g.fillRect(sx - 4 + sway, sy - 26 - hop, 3, 2);
    g.fillRect(sx + 2 + sway, sy - 26 - hop, 3, 2);
  }

  if (p.cheer === 'flag') {
    const sway = Math.round(Math.sin(T * 8.5 + p.ph) * 3);
    const px0 = sx + 8, py0 = sy - 17 - hop;
    const px1 = sx + 10 + sway, py1 = sy - 31 - hop;
    g.strokeStyle = '#f8fafc';
    g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(px0, py0); g.lineTo(px1, py1); g.stroke();
    g.fillStyle = p.flagColor || '#ff2a22';
    g.fillRect(px1, py1, 6, 4);
    g.fillStyle = '#ffffff';
    g.fillRect(px1 + 1, py1 + 1, 2, 2);
    g.strokeStyle = '#14110f';
    g.lineWidth = 0.8;
    g.strokeRect(px1, py1, 6, 4);
  }
}

function ad(it) {
  const L = 9, H = 7, ax = it.x - it.ux * L, ay = it.y - it.uy * L, bx = it.x + it.ux * L, by = it.y + it.uy * L;
  const A = P2S(ax, ay, 0), B = P2S(bx, by, 0), A2 = P2S(ax, ay, H), B2 = P2S(bx, by, H);
  g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(B2[0], B2[1]); g.lineTo(A2[0], A2[1]); g.closePath();
  g.fillStyle = it.c; g.fill();
  const m = (P, Q, t) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t];
  g.fillStyle = '#fff'; g.beginPath();
  const a = m(A, B, .15), b = m(A, B, .85), a2 = m(A2, B2, .15), b2 = m(A2, B2, .85);
  const q = (P, Q) => m(P, Q, .4), r = (P, Q) => m(P, Q, .6);
  const l1 = q(a, a2), l2 = q(b, b2), l3 = r(b, b2), l4 = r(a, a2);
  g.moveTo(l1[0], l1[1]); g.lineTo(l2[0], l2[1]); g.lineTo(l3[0], l3[1]); g.lineTo(l4[0], l4[1]); g.fill();
  g.strokeStyle = '#14110f'; g.lineWidth = 1; g.beginPath();
  g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(B2[0], B2[1]); g.lineTo(A2[0], A2[1]); g.closePath(); g.stroke();
}

function palm(sx, sy, p) {
  const h = Math.round(p.h * 1.4), sw = Math.sin(T * 1.5 + p.ph);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(sx - 6, sy - 1, 16, 4);
  for (let i = 0; i < h; i++) {
    const x = Math.round(sx + Math.sin(i * .12) * 4 + (i / h) * sw * 1.5);
    g.fillStyle = '#2a1808'; g.fillRect(x - 2, sy - i, 5, 1);
    g.fillStyle = i % 4 == 0 ? '#6a4220' : '#9a6a38'; g.fillRect(x - 1, sy - i, 3, 1);
    g.fillStyle = '#c8944a'; g.fillRect(x - 1, sy - i, 1, 1);
  }
  const tx2 = Math.round(sx + Math.sin(h * .12) * 4 + sw * 1.5), ty2 = sy - h;
  const leafColors = [['#0e4a14', 3], ['#1f8a2c', 2], ['#4ccc4a', 1]];
  for (let f = 0; f < 8; f++) {
    const a = f * Math.PI / 4 + sw * .1, dx = Math.cos(a) * 17, dy = Math.sin(a) * 7;
    leafColors.forEach(([c, w]) => {
      g.fillStyle = c;
      const cx = tx2 + dx * .6, cy = ty2 + dy * .6 - 7, ex = tx2 + dx, ey = ty2 + dy + 5;
      for (let t = 0; t <= 1; t += .04) {
        const u = 1 - t;
        g.fillRect(Math.round(u * u * tx2 + 2 * u * t * cx + t * t * ex) - (w >> 1), Math.round(u * u * ty2 + 2 * u * t * cy + t * t * ey) - (w >> 1), w, w);
      }
    });
  }
  ol(tx2 - 2, ty2, 3, 3, '#6a3a14'); ol(tx2 + 1, ty2 + 1, 3, 3, '#6a3a14');
}

function forestTree(sx, sy, p) {
  const h = Math.round(p.h);
  const sw = Math.round(Math.sin(T * 1.4 + p.ph));
  g.fillStyle = 'rgba(0,0,0,.3)';
  g.fillRect(sx - 9, sy - 2, 18, 4);
  ol(sx - 3, sy - 11, 6, 11, '#5c3818');
  g.fillStyle = '#7c4d25';
  g.fillRect(sx - 2, sy - 11, 2, 11);

  if (p.kind === 'pine') {
    const tiers = [
      [sy - 10, 14, 9, '#123d1b', '#1c5e2a'],
      [sy - 18, 11, 8, '#164a21', '#257a37'],
      [sy - 25, 7, 7, '#1c5e2a', '#349e4a']
    ];
    for (const [by, rw, rh, darkC, lightC] of tiers) {
      g.fillStyle = '#0c2410';
      g.fillRect(sx - rw - 1 + sw, by - rh - 1, rw * 2 + 2, rh + 2);
      g.fillStyle = darkC;
      g.fillRect(sx - rw + sw, by - rh, rw * 2, rh);
      g.fillStyle = lightC;
      g.fillRect(sx - rw + 2 + sw, by - rh + 1, rw, rh - 2);
      if (p.snow) {
        g.fillStyle = '#f4f9ff';
        g.fillRect(sx - rw + sw, by - rh - 1, rw * 2, 3);
        g.fillRect(sx - rw + 3 + sw, by - rh + 2, rw * 2 - 6, 2);
      }
    }
  } else {
    ol(sx - 12 + sw, sy - 24, 24, 14, '#14471d');
    ol(sx - 9 + sw, sy - 30, 18, 8, '#1e6b2b');
    g.fillStyle = '#2f963f';
    g.fillRect(sx - 10 + sw, sy - 23, 12, 9);
    g.fillRect(sx - 7 + sw, sy - 28, 10, 6);
    g.fillStyle = '#4cc45c';
    g.fillRect(sx - 6 + sw, sy - 26, 6, 3);
  }
}

function forestDetail(sx, sy, it) {
  if (it.kind === 'stump') {
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(sx - 6, sy - 1, 12, 3);
    ol(sx - 5, sy - 5, 10, 5, '#6b4226');
    g.fillStyle = '#d4a373'; g.fillRect(sx - 4, sy - 5, 8, 2);
    ol(sx + 4, sy - 3, 2, 3, '#f8fafc');
    ol(sx + 3, sy - 5, 4, 2, '#ef4444');
  } else {
    g.fillStyle = '#14532d'; g.fillRect(sx - 7, sy - 5, 14, 5);
    g.fillStyle = '#22c55e'; g.fillRect(sx - 6, sy - 6, 12, 3);
    g.fillStyle = it.c; g.fillRect(sx - 2, sy - 7, 3, 3);
  }
}

function building(sx, sy, b) {
  const w = b.w, h = b.h;
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(sx - w / 2 - 2, sy - 2, w + 6, 5);
  ol(sx - w / 2, sy - h, w, h, b.c);
  g.fillStyle = sh(b.c, 0.72);
  g.fillRect(sx + w / 2 - 5, sy - h, 5, h);
  g.fillStyle = '#1e293b';
  g.fillRect(sx - w / 2, sy - h, w, 3);
  g.fillStyle = b.win;
  for (let wy = sy - h + 6; wy < sy - 6; wy += 7) {
    for (let wx = sx - w / 2 + 4; wx < sx + w / 2 - 7; wx += 6) {
      g.fillRect(wx, wy, 3, 4);
    }
  }
}

function streetProp(sx, sy, it) {
  if (it.kind === 'snowman') {
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(sx - 5, sy - 1, 10, 2);
    ol(sx - 4, sy - 7, 8, 7, '#f1f5f9'); ol(sx - 3, sy - 13, 6, 6, '#f8fafc');
    g.fillStyle = '#111827'; g.fillRect(sx - 2, sy - 11, 1, 1); g.fillRect(sx + 1, sy - 11, 1, 1);
    g.fillStyle = '#f97316'; g.fillRect(sx, sy - 10, 3, 1);
    ol(sx - 3, sy - 15, 6, 2, '#1f2937');
  } else if (it.kind === 'lamp') {
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(sx - 3, sy - 1, 6, 2);
    ol(sx - 1, sy - 24, 2, 24, '#334155');
    ol(sx - 1, sy - 25, 7, 2, '#475569');
    g.fillStyle = '#fef08a';
    g.fillRect(sx + 3, sy - 23, 3, 2);
  } else {
    ol(sx - 2, sy - 7, 4, 7, '#dc2626');
    g.fillStyle = '#f8fafc';
    g.fillRect(sx - 2, sy - 5, 4, 1);
  }
}

const ROCK_PAL = { ice: ['#7d8da3', '#aebdd0', '#f1f6fb', '#56667c'], dark: ['#3a3036', '#574a52', '#8a7480', '#1c1418'] };
function canyonRock(sx, sy, r) {
  const w = r.w, h = r.h, pl = ROCK_PAL[r.pal] || ['#a84a22', '#c96232', '#e0824d', '#7c3214'];
  g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(sx - w / 2, sy - 1, w + 2, 3);
  ol(sx - w / 2, sy - h, w, h, pl[0]);
  ol(sx - w / 2 + 3, sy - h - 5, w - 6, 5, pl[1]);
  g.fillStyle = pl[2];
  g.fillRect(sx - w / 2 + 4, sy - h - 4, w - 8, 2);
  g.fillStyle = pl[3];
  g.fillRect(sx - w / 2 + 2, sy - Math.floor(h / 2), w - 4, 2);
}

function cactus(sx, sy, c) {
  const h = c.h;
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(sx - 4, sy - 1, 8, 2);
  ol(sx - 2, sy - h, 4, h, '#15803d');
  ol(sx - 6, sy - Math.floor(h * 0.65), 4, 2, '#15803d');
  ol(sx - 6, sy - Math.floor(h * 0.8), 2, 4, '#15803d');
  ol(sx + 2, sy - Math.floor(h * 0.55), 4, 2, '#15803d');
  ol(sx + 4, sy - Math.floor(h * 0.72), 2, 4, '#15803d');
  g.fillStyle = c.c;
  g.fillRect(sx - 1, sy - h - 2, 2, 2);
}

function container(sx, sy, it) {
  const w = 30, st = it.stack || 1, h = 12 * st;
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(sx - w / 2 - 2, sy - 2, w + 6, 5);
  ol(sx - w / 2, sy - h, w, h, it.c);
  g.fillStyle = sh(it.c, .72); g.fillRect(sx + w / 2 - 5, sy - h, 5, h);
  g.fillStyle = sh(it.c, .85);
  for (let q = 3; q < w - 7; q += 4) g.fillRect(sx - w / 2 + q, sy - h + 2, 1, h - 3);
  g.fillStyle = '#14110f';
  for (let q = 0; q < st; q++) g.fillRect(sx - w / 2, sy - h + q * 12, w, 1);
}

function lavaPool(sx, sy, it) {
  const w = it.w, f = .5 + .5 * Math.sin(T * 2 + it.ph);
  const dia = (rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(sx - rx, sy); g.lineTo(sx, sy - ry); g.lineTo(sx + rx, sy); g.lineTo(sx, sy + ry); g.closePath(); g.fill(); };
  dia(w + 3, (w + 3) / 2, '#2a0d06'); dia(w, w / 2, '#c2410c'); dia(w * .7, w * .35, '#f97316'); dia(w * .35, w * .18, f > .5 ? '#fde047' : '#fbbf24');
}

function rampSign(sx, sy) {
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(sx - 5, sy - 1, 10, 2);
  ol(sx - 1, sy - 15, 2, 15, '#374151');
  ol(sx - 8, sy - 27, 16, 13, '#facc15');
  g.fillStyle = '#1f1a10';
  g.fillRect(sx - 1, sy - 25, 2, 1); g.fillRect(sx - 2, sy - 24, 4, 1); g.fillRect(sx - 3, sy - 23, 6, 1); g.fillRect(sx - 1, sy - 22, 2, 6);
}

function bush(sx, sy, b, i) {
  g.fillStyle = '#0f4a14'; g.fillRect(sx - 9, sy - 7, 18, 9); g.fillRect(sx - 7, sy - 10, 14, 3);
  g.fillStyle = '#1f8a26'; g.fillRect(sx - 8, sy - 7, 16, 7); g.fillRect(sx - 6, sy - 9, 12, 3);
  g.fillStyle = '#35b03a'; g.fillRect(sx - 6, sy - 8, 5, 2);
  for (let q = 0; q < 9; q++) {
    const fx = sx - 7 + (q * 5 + i * 3) % 13, fy = sy - 9 + (q * 7 + i) % 8;
    g.fillStyle = b.c; g.fillRect(fx, fy, 3, 3);
    g.fillStyle = '#7a1010'; g.fillRect(fx + 1, fy + 1, 1, 1);
  }
}

function tower(sx, sy) {
  ol(sx - 9, sy - 10, 4, 10, '#a83030'); ol(sx + 6, sy - 10, 4, 10, '#a83030');
  ol(sx - 12, sy - 30, 24, 20, '#e04040'); g.fillStyle = '#b82828'; g.fillRect(sx - 12, sy - 14, 24, 4);
  ol(sx - 9, sy - 27, 18, 10, '#d8f0f4'); ol(sx - 3, sy - 26, 6, 6, '#f5c9a0');
  g.fillStyle = '#222'; g.fillRect(sx - 3, sy - 26, 6, 2);
  ol(sx - 14, sy - 34, 28, 5, '#f4f4f4'); g.fillStyle = '#d03030'; g.fillRect(sx - 14, sy - 31, 28, 2);
}

function loc(c, dz) { iso(-dz); g.translate(c.x, c.y); g.rotate(c.a); }

const KS = 32, spr = {}, KC = { w: '#2c2c36', hb: '#c8c8d4', ex: '#8a8a96', wh: '#f4f4f4', vz: '#1f5f98', vl: '#8fd0ff',
  gs: '#25405f', gh: '#7fc4f0', ch: '#dcdce8', bk: '#1a1a22', rl: '#ff2d2d', hl: '#fff6b8', am: '#ffae1a', ca: '#2a2a34' };
const DR = [
  ['#f5c9a0','#7a1010','#ffffff','#222222'],
  ['#c98a5a','#16505c','#ffe040','#ffffff'],
  ['#e8a878','#1c5a30','#ffffff','#222222'],
  ['#ffd9b8','#142a64','#ff5040','#ffffff'],
  ['#8a5a3a','#6a5008','#222222','#222222'],
  ['#f5c9a0','#46206a','#ffe040','#ffffff']
];
// araç modelleri vehicles.js içinde (VEH / vmodel); kart = 0. Seçili araç: vehIdx
function kmodel(vm) { return vmodel(vm | 0); }

// Menü / sonuç ekranı için aracın yandan piksel resmi (data URL, önbellekli)
const vimg = {};
function vside(vm, body, dk, helm, ck) {
  ck = ck | 0;
  const key = vm + '_' + body + '_' + dk + '_' + helm + '_' + ck;
  if (vimg[key]) return vimg[key];
  const M = kmodel(vm), cols = { ...KC, b: body, dk, h: helm, sk: DR[ck][0], st: DR[ck][1], hs: DR[ck][2], gl: DR[ck][3] };
  const rgb = h => [1, 3, 5].map(j => parseInt(h.substr(j, 2), 16));
  let x0 = 1e9, x1 = -1e9, z1 = 0;
  const best = new Map();
  for (const [k, v] of M) {
    const [x, y, z] = k.split(',').map(Number), bk = x + ',' + z, o = best.get(bk);
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); z1 = Math.max(z1, z);
    if (!o || y > o.y) best.set(bk, { y, v, x, z });
  }
  const PW = x1 - x0 + 1, PH = z1 + 1, c0 = document.createElement('canvas');
  c0.width = PW + 2; c0.height = PH + 2;
  const g0 = c0.getContext('2d');
  for (const o of best.values()) {
    const top = !best.has(o.x + ',' + (o.z + 1)), col = rgb(cols[o.v]), m = top ? 1.22 : (o.z === 0 ? .8 : 1);
    g0.fillStyle = 'rgb(' + col.map(c => Math.min(255, Math.round(c * m))).join(',') + ')';
    g0.fillRect(o.x - x0 + 1, PH - 1 - o.z + 1, 1, 1);
  }
  const c1 = document.createElement('canvas'); c1.width = c0.width + 2; c1.height = c0.height + 2;
  const g1 = c1.getContext('2d');
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => g1.drawImage(c0, 1 + d[0], 1 + d[1]));
  g1.globalCompositeOperation = 'source-in'; g1.fillStyle = '#14110f'; g1.fillRect(0, 0, c1.width, c1.height);
  g1.globalCompositeOperation = 'source-over'; g1.drawImage(c0, 1, 1);
  return vimg[key] = c1.toDataURL();
}

function kspr(c, i) {
  const ck = c.ck != null ? c.ck : c.idx, vm = c.vm | 0, key = vm + '_' + ck + '_' + i;
  if (spr[key]) return spr[key];
  const M = kmodel(vm), a = i * Math.PI * 2 / KS, ca = Math.cos(a), sa = Math.sin(a);
  const cols = { ...KC, b: c.body, dk: c.dk, h: c.helm, sk: DR[ck][0], st: DR[ck][1], hs: DR[ck][2], gl: DR[ck][3] };
  const rgb = h => [1, 3, 5].map(j => parseInt(h.substr(j, 2), 16)), SW = 56, SH = 56, OXs = 28, OYs = 40;
  const img = new ImageData(SW, SH), zb = new Float32Array(SW * SH).fill(-1e9);
  const F = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1]];
  for (const [k, v] of M) {
    const [x, y, z] = k.split(',').map(Number), col = rgb(cols[v]);
    for (const [nx, ny, nz] of F) {
      if (M.has((x + nx) + ',' + (y + ny) + ',' + (z + nz))) continue;
      const NX = nx * ca - ny * sa, NY = nx * sa + ny * ca;
      if (!nz && NX + NY <= .01) continue;
      const m = nz ? 1.28 : 1.02 - .16 * (NX - NY);
      for (let u = 0; u < 4; u++) for (let w = 0; w < 4; w++) {
        const f = (u + .5) / 4, h = (w + .5) / 4;
        let px, py, pz;
        if (nx) { px = x + (nx > 0 ? 1 : 0); py = y + f; pz = z + h; }
        else if (ny) { px = x + f; py = y + (ny > 0 ? 1 : 0); pz = z + h; }
        else { px = x + f; py = y + h; pz = z + 1; }
        const hk = .88 + Math.min(pz, 16) * .014, q = Math.round(m * hk * 6) / 6;
        const X = px * ca - py * sa, Y = px * sa + py * ca;
        const sx = Math.round(X - Y + OXs), sy = Math.round((X + Y) * .5 - pz + OYs), d = X + Y + pz * 1.2;
        if (sx < 0 || sy < 0 || sx >= SW || sy >= SH) continue;
        const o = sy * SW + sx;
        if (d <= zb[o]) continue;
        zb[o] = d;
        img.data[o * 4] = Math.min(255, col[0] * q);
        img.data[o * 4 + 1] = Math.min(255, col[1] * q);
        img.data[o * 4 + 2] = Math.min(255, col[2] * q);
        img.data[o * 4 + 3] = 255;
      }
    }
  }
  const c0 = document.createElement('canvas'); c0.width = SW; c0.height = SH; c0.getContext('2d').putImageData(img, 0, 0);
  const o = document.createElement('canvas'); o.width = SW; o.height = SH; const og = o.getContext('2d');
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => og.drawImage(c0, d[0], d[1]));
  og.globalCompositeOperation = 'source-in'; og.fillStyle = '#14110f'; og.fillRect(0, 0, SW, SH);
  og.globalCompositeOperation = 'source-over'; og.drawImage(c0, 0, 0);
  return spr[key] = o;
}

function car(c) {
  const gz = c.gz || 0, hz = Math.max(0, (c.z || 0) - gz);
  loc(c, gz); g.fillStyle = 'rgba(0,0,0,' + Math.max(.12, .3 - hz * .012).toFixed(2) + ')'; g.fillRect(-14, -9, 28, 18); scr();
  const [a0, b0] = P2S(c.x, c.y, c.z || 0), sx = Math.round(a0), sy = Math.round(b0);
  const i = ((Math.round(c.a / (Math.PI * 2) * KS) % KS) + KS) % KS;
  g.drawImage(kspr(c, i), sx - 28, sy - 40);
  const vh = (VEH[c.vm | 0] || VEH[0]).h;
  if (c.nick && !c.p) tx_(c.nick, sx, sy - vh - 13, '#fff', 6, 'center');                 // online oyuncu etiketi
  if (c.p) {
    const u = Math.round(Math.sin(T * 8));
    const my = sy - vh - 9 - u;
    g.fillStyle = '#14110f'; g.fillRect(sx - 4, my, 9, 3);
    g.fillStyle = '#ffe040'; g.fillRect(sx - 3, my + 1, 7, 1);
    g.fillRect(sx - 2, my + 2, 5, 1);
    g.fillRect(sx - 1, my + 3, 3, 1);
  }
}

function arch() {
  const th = MAPS[mapIdx].theme;
  const [a, b] = [1, -1].map(s => P2S(LP[0] + nx * s * (TW / 2 + 12), LP[1] + ny * s * (TW / 2 + 12)));
  const ax = a[0], ay = a[1], bx = b[0], by = b[1], hh = 62, mx = (ax + bx) / 2, my = (ay + by) / 2 - hh - 26;
  const arc = (ox, oy) => {
    g.beginPath(); g.moveTo(ax + ox, ay + oy); g.lineTo(ax + ox, ay - hh + oy);
    g.quadraticCurveTo(mx + ox, my + oy, bx + ox, by - hh + oy); g.lineTo(bx + ox, by + oy); g.stroke();
  };
  g.lineCap = 'butt'; g.lineJoin = 'round';
  g.strokeStyle = '#0c0c10'; g.lineWidth = 17; arc(0, 0);
  g.strokeStyle = '#34343c'; g.lineWidth = 13; arc(0, 0);
  g.strokeStyle = '#52525c'; g.lineWidth = 8; arc(-1, -1);
  g.strokeStyle = '#8a8a98'; g.lineWidth = 2; arc(-3, -3);
  g.fillStyle = th.banner;
  g.beginPath();
  g.moveTo(ax + 10, ay - hh + 6); g.quadraticCurveTo(mx, my + 14, bx - 10, by - hh + 6);
  g.lineTo(bx - 10, by - hh + 12); g.quadraticCurveTo(mx, my + 22, ax + 10, ay - hh + 12);
  g.fill();
  g.save();
  g.translate(mx, (ay + by) / 2 - hh - 10);
  g.rotate(Math.atan2(by - ay, bx - ax) * .9);
  g.font = 'bold 10px monospace'; g.textAlign = 'center';
  g.fillStyle = '#0c0c10'; g.fillText(th.bannerText, 1, 1);
  g.fillStyle = '#fff'; g.fillText(th.bannerText, 0, 0);
  g.restore();
}

const tx_ = (s, x, y, c = '#fff', sz = 8, al = 'left') => {
  g.font = 'bold ' + sz + 'px monospace'; g.textAlign = al;
  g.fillStyle = '#000'; g.fillText(s, x + 1, y + 1);
  g.fillStyle = c; g.fillText(s, x, y);
};
const fmt = t => {
  t = Math.max(0, t);
  return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(Math.floor(t % 60)).padStart(2, '0') + '.' + String(Math.floor(t * 100 % 100)).padStart(2, '0');
};
const box = (x, y, w, h) => {
  g.fillStyle = 'rgba(20,24,34,.82)'; g.fillRect(x, y, w, h);
  g.strokeStyle = '#e8e8e8'; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, h - 1);
};

function mini() {
  if (!mm) {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    S.forEach(p => {
      const u = p[0] - p[1], v = p[0] + p[1];
      a = Math.min(a, u); b = Math.max(b, u); c = Math.min(c, v); d = Math.max(d, v);
    });
    mm = { a, c, s: Math.min(66 / (b - a), 34 / (d - c)) * 1 };
  }
  const f = (x, y) => [W - 82 + (x - y - mm.a) * mm.s, 12 + (x + y - mm.c) * mm.s];
  box(W - 88, 4, 82, 46);
  g.strokeStyle = '#bbb'; g.lineWidth = 3; g.beginPath();
  S.forEach((p, i) => { const q = f(p[0], p[1]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); });
  g.closePath(); g.stroke();
  g.strokeStyle = '#444'; g.lineWidth = 1; g.stroke();
  RAMPS.forEach(r => { const q = f(r.x, r.y); g.fillStyle = '#ffe040'; g.fillRect(q[0] - 1, q[1] - 1, 3, 3); });
  cars.forEach(c => {
    const q = f(c.x, c.y);
    g.fillStyle = c.body; g.fillRect(q[0] - 1, q[1] - 1, c.p ? 4 : 3, c.p ? 4 : 3);
  });
}

function hud() {
  const pl = cars[2], rk = [...cars].sort((a, b) => (b.fin ? 1e9 - b.ft : b.tot) - (a.fin ? 1e9 - a.ft : a.tot)), pos = rk.indexOf(pl) + 1;
  box(W / 2 - 42, 3, 84, 26);
  const n = state == 'count' ? Math.min(3, Math.floor(cd) + 1) : 0, go = state == 'race' && goT < 1.3;
  for (let i = 0; i < 3; i++) {
    g.fillStyle = go ? '#30e050' : i < n ? '#ff2a22' : '#2a2a2e';
    g.beginPath(); g.arc(W / 2 - 24 + i * 24, 16, 8, 0, 7); g.fill();
    g.strokeStyle = '#000'; g.stroke();
    if (go || i < n) { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(W / 2 - 27 + i * 24, 12, 3, 3); }
  }
  box(4, 4, 96, 50);
  tx_('TUR ' + Math.min(LAPS, Math.max(1, pl.lap)) + '/' + LAPS, 10, 15, '#ffe040', 8);
  tx_('SIRA ' + pos + '/6 · ' + MAPS[mapIdx].name.split(' ')[0], 10, 26, '#fff', 7);
  tx_('HIZ ' + Math.round(Math.hypot(pl.v, pl.lat || 0) * .6) + ' km/h', 10, 38, '#8fe0ff', 8);
  box(104, 4, 30, 30); tx_('VİTES', 119, 13, '#94a3b8', 6, 'center');
  tx_(String(pl.gear + 1), 119, 29, pl.shiftT > 0 ? '#ffa020' : '#fff', 14, 'center');
  g.fillStyle = '#222'; g.fillRect(10, 44, 84, 5);
  g.fillStyle = pl.v > 170 ? '#ff4030' : '#40e060';
  g.fillRect(10, 44, Math.min(84, Math.abs(pl.v) / pl.max * 84), 5);
  mini();
  tx_(fmt(state == 'done' ? pl.ft : rt), W - 7, 64, '#fff', 11, 'right');
  if (best) tx_('EN İYİ ' + fmt(best), W - 7, 76, '#ffe040', 7, 'right');
  if (state == 'race' && pl.d > TW / 2 + 3) tx_('PİST DIŞI!', W / 2, H - 16, '#ff6050', 9, 'center');
  if (pl.air && state == 'race') tx_('HAVADA!', W / 2, 44, '#ffe040', 9, 'center');
  else if (pl.jumpT > 0 && state == 'race') tx_('ATLAYIŞ ' + Math.round(pl.jumpD * .6) + ' m', W / 2, 44, '#8fe0ff', 9, 'center');
  if (state == 'race' && pl.dft) {
    const lv = pl.dc >= DL2 ? 2 : pl.dc >= DL1 ? 1 : 0, col = ['#9aa4b2', '#5ab8ff', '#ffa020'][lv];
    g.fillStyle = '#14110f'; g.fillRect(W / 2 - 31, H - 54, 62, 7);
    g.fillStyle = '#2a3140'; g.fillRect(W / 2 - 30, H - 53, 60, 5);
    g.fillStyle = col; g.fillRect(W / 2 - 30, H - 53, Math.round(60 * Math.min(1, pl.dc / DL2)), 5);
    g.fillStyle = '#fff'; g.fillRect(W / 2 - 30 + Math.round(60 * DL1 / DL2), H - 54, 1, 7);
    tx_(lv == 2 ? 'DRİFT · MAX!' : 'DRİFT', W / 2, H - 58, col, 8, 'center');
  } else if (state == 'race' && pl.bt > 0) tx_('TURBO!', W / 2, H - 52, '#ffe040', 10, 'center');
  if (pl.v < -1 && state == 'race') tx_('GERİ', W / 2, H - 28, '#ff9050', 8, 'center');
}

function overlay() {
  if (state == 'menu') { drawMenu(); return; }
  if (state == 'ready' || state == 'done') {
    g.fillStyle = 'rgba(0,0,0,.52)';
    g.fillRect(0, H / 2 - 58, W, 116);
  }
  if (state == 'ready') {
    const mp = MAPS[mapIdx];
    tx_('TURBO GP KART', W / 2, H / 2 - 36, '#ffe040', 18, 'center');
    tx_(LAPS + ' tur · 6 kart · ↑ gaz  ↓ fren  ←→ direksiyon', W / 2, H / 2 - 18, '#fff', 8, 'center');
    const pTxt = 'PİST: ' + mp.name + ' (' + (mapIdx + 1) + '/' + MAPS.length + ')  ZORLUK ', sr = 5, sw2 = 5 * (sr * 2 + 2);
    g.font = 'bold 9px monospace';
    const px0 = Math.round(W / 2 - (g.measureText(pTxt).width + sw2) / 2);
    tx_(pTxt, px0, H / 2 - 2, '#4ade80', 9, 'left');
    drawStars(mp.ai.stars, px0 + g.measureText(pTxt).width, H / 2 - 5, sr);

    box(W / 2 - 86, H / 2 + 28, 36, 16);
    tx_('◀ M', W / 2 - 68, H / 2 + 39, '#ffe040', 8, 'center');
    box(W / 2 + 50, H / 2 + 28, 36, 16);
    tx_('M ▶', W / 2 + 68, H / 2 + 39, '#ffe040', 8, 'center');

    if (RAMPS.length) tx_('RAMPALI PİST · ' + RAMPS.length + ' atlayış', W / 2, H / 2 + 8, '#ffe040', 7, 'center');
    tx_('ENTER veya DOKUN: yarışı başlat', W / 2, H / 2 + 18, '#8fe0ff', 8, 'center');
    tx_('M: pist değiştir · ESC: menü', W / 2, H / 2 + 57, '#cbd5e1', 7, 'center');
  } else if (state == 'done') {
    const rk = [...cars].sort((a, b) => (b.fin ? 1e9 - b.ft : b.tot) - (a.fin ? 1e9 - a.ft : a.tot));
    tx_('YARIŞ BİTTİ! (' + MAPS[mapIdx].name + ')', W / 2, H / 2 - 42, '#ffe040', 12, 'center');
    rk.slice(0, 4).forEach((c, i) => tx_((i + 1) + '. ' + (c.p ? 'SEN' : 'Rakip ' + (c.idx < 2 ? c.idx + 1 : c.idx)) + '  ' + (c.fin ? fmt(c.ft) : '--'), W / 2, H / 2 - 22 + i * 11, c.p ? '#ffe040' : '#fff', 8, 'center'));
    tx_('ENTER: yeniden · ESC: menü', W / 2, H / 2 + 36, '#8fe0ff', 8, 'center');
  } else if (state == 'count' && cd < 3) {
    tx_(String(3 - Math.floor(cd)), W / 2, H / 2 + 60 - 52, '#fff', 32, 'center');
  }
}

function render() {
  OX = W / 2 - (cam.x - cam.y);
  OY = H / 2 - (cam.x + cam.y) * .5;
  if (shake > .05) { OX += Math.round((Math.random() - .5) * shake * 2); OY += Math.round((Math.random() - .5) * shake * 2); }
  world();
  scr();
  g.fillStyle = 'rgba(14,14,20,.42)';
  for (let i = 0; i < skids.length; i += 2) {
    const sx = Math.round(skids[i] - skids[i + 1] + OX), sy = Math.round((skids[i] + skids[i + 1]) * .5 + OY);
    if (sx > -4 && sx < W + 4 && sy > -4 && sy < H + 4) g.fillRect(sx, sy, 2, 1);
  }
  const L = [];
  for (let idx = 0; idx < items.length; idx++) {
    const it = items[idx];
    const [sx, sy] = P2S(it.x, it.y, it.z || 0);
    if (sx < -80 || sx > W + 80 || sy < -80 || sy > H + 100) continue;
    L.push({
      d: it.x + it.y + (it.t === 'stand' ? -12 : 0),
      f: () => {
        if (it.t == 'stand') drawStand(it);
        else if (it.t == 'p') person(Math.round(sx), Math.round(sy), it);
        else if (it.t == 'palm') palm(Math.round(sx), Math.round(sy), it);
        else if (it.t == 'forestTree') forestTree(Math.round(sx), Math.round(sy), it);
        else if (it.t == 'forestDetail') forestDetail(Math.round(sx), Math.round(sy), it);
        else if (it.t == 'building') building(Math.round(sx), Math.round(sy), it);
        else if (it.t == 'streetProp') streetProp(Math.round(sx), Math.round(sy), it);
        else if (it.t == 'canyonRock') canyonRock(Math.round(sx), Math.round(sy), it);
        else if (it.t == 'cactus') cactus(Math.round(sx), Math.round(sy), it);
        else if (it.t == 'tower') tower(Math.round(sx), Math.round(sy));
        else if (it.t == 'rampSign') rampSign(Math.round(sx), Math.round(sy));
        else if (it.t == 'container') container(Math.round(sx), Math.round(sy), it);
        else if (it.t == 'lavaPool') lavaPool(Math.round(sx), Math.round(sy), it);
        else if (it.t == 'ad') ad(it);
        else bush(Math.round(sx), Math.round(sy), it, idx);
      }
    });
  }
  cars.forEach(c => L.push({ d: c.x + c.y, f: () => car(c) }));
  L.sort((a, b) => a.d - b.d);
  L.forEach(o => o.f());
  scr();
  for (const p of parts) {
    const [sx, sy] = P2S(p.x, p.y, p.z);
    g.globalAlpha = Math.min(1, p.l * 2.5);
    g.fillStyle = p.c;
    g.fillRect(Math.round(sx), Math.round(sy), p.s, p.s);
  }
  g.globalAlpha = 1;
  arch();
  if (window.DOM_UI) return;      // arayüz ui.js (DOM/CSS) tarafından çiziliyor
  if (state != 'menu') hud();
  overlay();
  if (state != 'menu' && state != 'count') {
    box(4, H - 20, 46, 15); tx_('≡ MENÜ', 27, H - 9, '#ffe040', 7, 'center');
    box(54, H - 20, 40, 15); tx_(SFX.on ? '♪ SES' : '♪ KAPALI', 74, H - 9, SFX.on ? '#8fe0ff' : '#ff9050', 7, 'center');
  }
}

// Ana menü arka planı: kamera pist boyunca süzülür
let flyT = 0, flyMap = -1;
function menuFly(dt) {
  if (flyMap !== mapIdx) { flyMap = mapIdx; flyT = S0 + 8; cam.x = S[S0][0]; cam.y = S[S0][1]; }
  flyT += dt * 26;
  const i = Math.floor(flyT) % N, a = flyT % 1, p = S[i], q = S[(i + 1) % N];
  cam.x += (p[0] + (q[0] - p[0]) * a - cam.x) * Math.min(1, 4 * dt);
  cam.y += (p[1] + (q[1] - p[1]) * a - cam.y) * Math.min(1, 4 * dt);
}

let last = performance.now();
function loop(n) {
  const dt = Math.min(.05, (n - last) / 1000); last = n; T += dt;
  if (state == 'count') { const pc = Math.floor(cd); cd += dt; if (cd >= 3) { state = 'race'; goT = 0; rt = 0; SFX.beep(1); } else if (Math.floor(cd) != pc) SFX.beep(0); }
  else if (state == 'race' || state == 'done') rt += state == 'race' ? dt : 0;
  if (state == 'race') goT += dt;
  if (!(state == 'menu' && resumeRace)) step(dt);
  if (state == 'menu' && !resumeRace && window.DOM_UI) menuFly(dt);   // ana menüde sinematik kamera turu
  render();
  SFX.update(cars[2], state, inp().up);
  requestAnimationFrame(loop);
}

buildTrackAndScenery(savedMap);
reset(true);
state = 'menu';
requestAnimationFrame(loop);