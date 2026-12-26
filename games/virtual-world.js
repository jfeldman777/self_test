const SETTINGS = {
  tasksAtStart: 15,
  startScore: 150,
  revealCost: 1,
  refusePoints: 1,
  openAllCost: 10,
};

const SERIES_ID = window.VIRTUAL_WORLD_SERIES === "community" || window.VIRTUAL_WORLD_SERIES === "person"
  ? window.VIRTUAL_WORLD_SERIES
  : "task";
const SERIES = SERIES_ID === "community"
  ? {
    storageKey: "virtual-world-community-v1",
    levelsOnly: true,
    leftLabel: "Осталось сообществ: ",
    rightTitle: "Сообщество",
    rightNumber: (n) => "Сообщество № " + n,
    rightEmpty: "Сообщество появится в начале игры.",
    takeLabel: "Взять сообщество",
    endEmpty: "Сообщества кончились. Игра закончилась.",
    rules: [
      "Слева человек, справа сообщество. Сравниваются только уровни, клетки С1 и С2, в том числе серые.",
      "Верхние клетки справа сейчас все средние и уже открыты.",
      "LS, сильный слева и слабый справа: −20. SL, слабый слева и сильный справа: −20. LL, оба сильные: +10.",
      "Кнопка «ТРИ ЧИСЛА» открывает окно: катастрофа — сильно и слабо, неудача — слабо и сильно, успех — сильно и сильно.",
      "Кнопка «Подсказка» рисует рамку на серых клетках с вкладом: зелёную у плюса, красную у минуса.",
      "После «Взять» или «Отказаться» карта остаётся. На клетках с вкладом рамка и крупное число тем же цветом. «Дальше» открывает следующую карту.",
      "Этот расчёт делается только если сообщество берёте. Отказ списывает 1 монету и пары не считает.",
      "Каждое открытие клетки списывает 1 монету. Кнопка «Открыть все клетки» списывает 10 монет и открывает оставшиеся серые клетки.",
      "Под кошельком видна сумма этих списаний и отказа по текущему сообществу.",
      "Если кошелёк пуст или сообщества кончились, игра кончается.",
      "В начале игры 150 монет и 15 сообществ.",
    ],
  }
  : SERIES_ID === "person"
  ? {
    storageKey: "virtual-world-person-v1",
    levelsOnly: false,
    maneuvers: true,
    leftLabel: "Осталось человек: ",
    rightTitle: "Человек",
    rightNumber: (n) => "Человек № " + n,
    rightEmpty: "Человек появится в начале игры.",
    takeLabel: "Взять человека",
    endEmpty: "Человек больше нет. Игра закончилась.",
    rules: [
      "Слева и справа паспорта заполняются как у человека. Клетки выше уровней сравниваются как человек с человеком, в том числе серые.",
      "LL, оба сильные: +4 левому. LS и SL: −3 левому и −3 правому. В кошелёк входит доля левого.",
      "Уровни — восемь партий, как в игре «Маневры». У каждого четыре доступных уровня: сильные и средние.",
      "Объяснение партии пишется ходом: А1 → А2Б3 | +4+5 кооперация, или А1 → А1Б4 | +2−20 война.",
      "Уровень, с которого началась партия, показывает вклад левого рамкой и числом: +2, +4, +5 или −20.",
      "Кнопка «Подсказка» рисует рамку на серых клетках с вкладом: зелёную у плюса, красную у минуса.",
      "После «Взять» или «Отказаться» карта остаётся. На клетках с вкладом рамка и крупное число тем же цветом. «Дальше» открывает следующую карту.",
      "В кошелёк идут очки левого человека. Расчёт делается, только если человека берёте.",
      "Справа все клетки серые. Каждое открытие списывает 1 монету, все сразу — 10. Отказ списывает 1 монету.",
      "Под кошельком видна сумма этих списаний и отказа по текущему человеку.",
      "Если кошелёк пуст или человек больше нет, игра кончается.",
      "В начале игры 150 монет и 15 человек.",
    ],
  }
  : {
    storageKey: "virtual-world-wallet-v2",
    levelsOnly: false,
    leftLabel: "Осталось задач: ",
    rightTitle: "Задача",
    rightNumber: (n) => "Задача № " + n,
    rightEmpty: "Задача появится в начале игры.",
    takeLabel: "Взять задачу",
    endEmpty: "Задачи кончились. Игра закончилась.",
    rules: [
      "Слева человек, справа задача. Сравниваются клетки на одном и том же месте, в том числе серые.",
      "LS, сильный слева и слабый справа: −5. LL, оба сильные: +4. SL, слабый слева и сильный справа: −3.",
      "Кнопка «ТРИ ЧИСЛА» открывает окно: катастрофа — сильно и слабо, неудача — слабо и сильно, успех — сильно и сильно.",
      "Кнопка «Подсказка» рисует рамку на серых клетках с вкладом: зелёную у плюса, красную у минуса.",
      "После «Взять» или «Отказаться» карта остаётся. На клетках с вкладом рамка и крупное число тем же цветом. «Дальше» открывает следующую карту.",
      "Этот расчёт делается только если задачу берёте. Отказ списывает 1 монету и пары не считает.",
      "Каждое открытие клетки списывает 1 монету. Кнопка «Открыть все клетки» списывает 10 монет и открывает оставшиеся серые клетки.",
      "Под кошельком видна сумма этих списаний и отказа по текущей задаче.",
      "Если кошелёк пуст или задачи кончились, игра кончается.",
      "В начале игры 150 монет и 15 задач.",
    ],
  };
const STORAGE_KEY = SERIES.storageKey;

const ROWS = [
  { id: "m1", name: "М1", cells: [
    ["ear", "Ухо"], ["eye", "Глаз"], ["hand", "Рука"],
  ]},
  { id: "m2", name: "М2", cells: [
    ["text", "Текст"], ["picture", "Картинка"], ["scheme", "Схема"],
  ]},
  { id: "m3", name: "М3", cells: [
    ["image", "Образ"], ["meaning", "Смысл"], ["scenario", "Сценарий"],
  ]},
  { id: "t", name: "Т", cells: [
    ["choleric", "Холерик"], ["sanguine", "Сангвиник"],
    ["phlegmatic", "Флегматик"], ["melancholic", "Меланхолик"],
  ]},
  { id: "c1", name: "С1", cells: [
    ["l1", "1"], ["l3", "3"], ["l2", "2"], ["l4", "4"],
  ]},
  { id: "c2", name: "С2", cells: [
    ["l5", "5"], ["l7", "7"], ["l6", "6"], ["l8", "8"],
  ]},
];

const ICONS = {
  ear: '<svg viewBox="0 0 32 24"><path d="M21 4c-6 0-10 4-10 9 0 3.5 2 6.2 5 7.4.8 2 2.6 3.1 4.6 3.1 1.2 0 2.2-.9 2.2-2.1v-2.6c2.2-.8 4-3 4-6.2C26.8 7.2 24.4 4 21 4z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M19 9.2c-1.8.8-3 2.5-3 4.6 0 1.6.8 2.8 1.8 3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  eye: '<svg viewBox="0 0 32 24"><path d="M3 12s5-7 13-7 13 7 13 7-5 7-13 7S3 12 3 12z" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="16" cy="12" r="3" fill="currentColor"/></svg>',
  hand: '<svg viewBox="0 0 32 24"><path d="M8 14V7M12 14V5M16 14V6M20 14V8M8 14c0 5 2 7 8 7s8-2 8-6v-2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  text: '<svg viewBox="0 0 32 24"><path d="M6 6h20M6 12h20M6 18h14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  picture: '<svg viewBox="0 0 32 24"><circle cx="16" cy="7" r="3.3" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="10" cy="12" r="3.3" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="22" cy="12" r="3.3" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="16" cy="17" r="3.3" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="16" cy="12" r="2.1" fill="currentColor"/></svg>',
  scheme: '<svg viewBox="0 0 32 24"><rect x="3" y="8" width="7" height="7" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="13" y="3" width="7" height="7" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="22" y="13" width="7" height="7" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 11h3M20 8l3 6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  image: '<svg viewBox="0 0 32 24"><circle cx="16" cy="8" r="3.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 20c1.5-4 4-6 8-6s6.5 2 8 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  meaning: '<svg viewBox="0 0 32 24"><circle cx="16" cy="12" r="6" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="16" cy="12" r="2" fill="currentColor"/></svg>',
  scenario: '<svg viewBox="0 0 32 24"><circle cx="6" cy="12" r="2" fill="currentColor"/><circle cx="18" cy="6" r="2" fill="currentColor"/><circle cx="18" cy="18" r="2" fill="currentColor"/><circle cx="27" cy="12" r="2" fill="currentColor"/><path d="M8 12h8M18 8l8 3M18 16l8-3" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  choleric: '<svg viewBox="0 0 40 26"><path d="M6 21V5M5 7l1-2 1 2M6 21h30M34 20l2 1-2 1" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/><polyline points="7,21 11,8 20,8 24,21 36,21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sanguine: '<svg viewBox="0 0 40 26"><path d="M6 21V5M5 7l1-2 1 2M6 21h30M34 20l2 1-2 1" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/><polyline points="7,21 13,12 24,12 31,21 36,21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  phlegmatic: '<svg viewBox="0 0 40 26"><path d="M6 21V5M5 7l1-2 1 2M6 21h30M34 20l2 1-2 1" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/><polyline points="7,21 15,15 28,15 36,21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  melancholic: '<svg viewBox="0 0 40 26"><path d="M6 21V5M5 7l1-2 1 2M6 21h30M34 20l2 1-2 1" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/><polyline points="7,21 13,18 18,18 20,6 24,6 26,18 36,21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  l1: '<svg viewBox="0 0 32 24"><circle cx="16" cy="12" r="3.1" fill="currentColor"/></svg>',
  l2: '<svg viewBox="0 0 32 24"><circle cx="16" cy="6.5" r="2.35" fill="currentColor"/><circle cx="10" cy="16.5" r="2.35" fill="currentColor"/><circle cx="22" cy="16.5" r="2.35" fill="currentColor"/></svg>',
  l3: '<svg viewBox="0 0 32 24"><path d="M8 18 L22 6M15 6H22V13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  l4: '<svg viewBox="0 0 32 24"><path d="M3 19.5 L12 9M8.2 9H12V12.8M11 19.5 L20 9M16.2 9H20V12.8M19 19.5 L28 9M24.2 9H28V12.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  l5: '<svg viewBox="0 0 32 24"><polygon points="7,17 21,17 25,10 11,10" fill="currentColor"/></svg>',
  l6: '<svg viewBox="0 0 32 24"><polygon points="2,21 16,21 22,16 8,16" fill="currentColor"/><polygon points="6,15 20,15 26,10 12,10" fill="currentColor"/><polygon points="10,9 24,9 30,4 16,4" fill="currentColor"/></svg>',
  l7: '<svg viewBox="0 0 32 24"><path d="M7 13.5h11v8H7zM7 13.5 L13 8.5h11L18 13.5M18 13.5 L24 8.5v8L18 21.5" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/></svg>',
  l8: '<svg viewBox="0 0 36 26"><g fill="none" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"><path d="M1 15h7v6H1zM1 15l3-2.4h7L8 15M8 15l3-2.4v6L8 21"/><path d="M14 16h7v6h-7zM14 16l3-2.4h7L21 16M21 16l3-2.4v6L21 22"/><path d="M23 7h7v6h-7zM23 7l3-2.4h7L30 7M30 7l3-2.4v6L30 13"/></g></svg>',
};

function coinsWord(count) {
  const abs = Math.abs(count) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return "монет";
  if (last === 1) return "монета";
  if (last >= 2 && last <= 4) return "монеты";
  return "монет";
}

function pairName(cell) {
  return cell.rowName + " " + cell.label;
}

function deltaPhrase(delta) {
  if (delta > 0) return "(плюс " + delta + ")";
  if (delta < 0) return "(минус " + Math.abs(delta) + ")";
  return "(ноль)";
}

function signedCoins(delta) {
  if (delta > 0) return "+" + delta + " " + coinsWord(delta);
  if (delta < 0) return "−" + Math.abs(delta) + " " + coinsWord(delta);
  return "0 монет";
}

function isLevel(cell) {
  return cell.rowId === "c1" || cell.rowId === "c2";
}

function scoredCells() {
  if (SERIES.levelsOnly) return CELLS.filter(isLevel);
  if (SERIES.maneuvers) return CELLS.filter((cell) => !isLevel(cell));
  return CELLS;
}

function pairScores(kind) {
  if (kind === "person") return { LS: -3, LL: 4, SL: -3, noteBoth: true };
  if (kind === "community") return { LS: -20, LL: 10, SL: -20, noteBoth: false };
  return { LS: -5, LL: 4, SL: -3, noteBoth: false };
}

function scoreKind() {
  if (SERIES.maneuvers) return "person";
  if (SERIES.levelsOnly) return "community";
  return "task";
}

function relationCode(left, right) {
  if (left === 1 && right === -1) return "LS";
  if (left === 1 && right === 1) return "LL";
  if (left === -1 && right === 1) return "SL";
  return "";
}

function collectPairs(leftValues, rightValues, cells) {
  const buckets = { LS: [], LL: [], SL: [] };
  cells.forEach((cell) => {
    const code = relationCode(leftValues[cell.key], rightValues[cell.key]);
    if (code) buckets[code].push(cell);
  });
  return buckets;
}

function pairsDelta(buckets, scores) {
  return ["LS", "LL", "SL"].reduce((sum, code) => sum + buckets[code].length * scores[code], 0);
}

function pairLines(buckets, scores) {
  const titles = {
    LS: "LS, сильный слева и слабый справа",
    LL: "LL, оба сильные",
    SL: "SL, слабый слева и сильный справа",
  };
  const lines = [];
  ["LS", "LL", "SL"].forEach((code) => {
    if (!buckets[code].length) return;
    const both = scores.noteBoth && code !== "LL";
    const text = titles[code] + (both ? ": −3 левому и −3 правому" : " (" + signedCoins(scores[code]) + ")");
    lines.push(text + " — " + buckets[code].map(pairName).join(", ") + ".");
  });
  if (scores.noteBoth && (buckets.LS.length || buckets.SL.length)) {
    lines.push("В сумму входит −3 левого за каждую такую клетку.");
  }
  return lines;
}

function threeCounts(person, task) {
  const counts = { catastrophe: 0, failure: 0, success: 0 };
  scoredCells().forEach((cell) => {
    const left = person[cell.key];
    const right = task[cell.key];
    if (left === 1 && right === -1) counts.catastrophe += 1;
    else if (left === -1 && right === 1) counts.failure += 1;
    else if (left === 1 && right === 1) counts.success += 1;
  });
  return counts;
}

function threeNumberLines(person, task) {
  const counts = threeCounts(person, task);
  return [
    "Катастрофа " + counts.catastrophe,
    "Неудача " + counts.failure,
    "Успех " + counts.success,
  ];
}

function calculateOutcome(person, task) {
  const scores = pairScores(scoreKind());
  const buckets = collectPairs(person, task, scoredCells());
  const delta = pairsDelta(buckets, scores);
  const lines = [];
  if (SERIES.levelsOnly) lines.push("Считаются только уровни С1 и С2.");
  if (SERIES.maneuvers) lines.push("Выше уровней — человек с человеком: LL +4, LS −3 левому и −3 правому.");
  lines.push("Серые клетки учтены так же, как открытые.");
  const detail = pairLines(buckets, scores);
  if (detail.length) lines.push.apply(lines, detail);
  else lines.push("Таких пар нет.");
  lines.push("Итого: " + signedCoins(delta) + ".");
  return { delta, title: "Расчёт", lines };
}

function flatCells() {
  const list = [];
  ROWS.forEach((row) => {
    row.cells.forEach(([id, label], index) => {
      list.push({
        key: row.id + "-" + id,
        rowId: row.id,
        rowName: row.name,
        label,
        icon: ICONS[id],
        index,
        wide: row.cells.length === 4,
        half: row.cells.length === 4 ? (index < 2 ? "left" : "right") : null,
      });
    });
  });
  return list;
}

const CELLS = flatCells();

function shuffle(list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const swap = copy[i];
    copy[i] = copy[j];
    copy[j] = swap;
  }
  return copy;
}

function pickDistinct(count, size) {
  return shuffle([...Array(size).keys()]).slice(0, count);
}

function generatePerson() {
  const values = {};
  ROWS.slice(0, 4).forEach((row) => {
    const [strong, medium] = pickDistinct(2, row.cells.length);
    row.cells.forEach((_, index) => {
      const key = row.id + "-" + row.cells[index][0];
      values[key] = index === strong ? 1 : index === medium ? 0 : -1;
    });
  });

  const strongHalf = CELLS.find((cell) => cell.rowId === "t" && values[cell.key] === 1).half;
  const mediumHalf = CELLS.find((cell) => cell.rowId === "t" && values[cell.key] === 0).half;
  const levelCells = CELLS.filter((cell) => cell.rowId === "c1" || cell.rowId === "c2");
  levelCells.forEach((cell) => { values[cell.key] = -1; });
  shuffle(levelCells.filter((cell) => cell.half === strongHalf)).slice(0, 2)
    .forEach((cell) => { values[cell.key] = 1; });
  shuffle(levelCells.filter((cell) => cell.half === mediumHalf && values[cell.key] !== 1)).slice(0, 2)
    .forEach((cell) => { values[cell.key] = 0; });
  return values;
}

function generateCommunityValues() {
  const values = {};
  CELLS.forEach((cell) => {
    values[cell.key] = isLevel(cell) ? [1, 0, -1][Math.floor(Math.random() * 3)] : 0;
  });
  return values;
}

function generateRight() {
  if (SERIES.maneuvers) return generatePerson();
  if (SERIES.levelsOnly) return generateCommunityValues();
  return generateTaskValues();
}

function freshRevealed() {
  const revealed = {};
  if (SERIES.levelsOnly) {
    CELLS.forEach((cell) => {
      if (!isLevel(cell)) revealed[cell.key] = true;
    });
  }
  return revealed;
}

function activeLevels(values) {
  return CELLS
    .filter((cell) => isLevel(cell) && values[cell.key] !== -1)
    .map((cell) => Number(cell.label))
    .sort((a, b) => a - b);
}

function otherSide(side) {
  return side === "A" ? "B" : "A";
}

function sideAtMoveIndex(startSide, index) {
  return index % 2 === 0 ? startSide : otherSide(startSide);
}

function maneuverPair(prevNum, prevSide, nextNum, nextSide) {
  if (prevNum === nextNum) return { scores: { A: 2, B: 2 }, type: "competition" };
  const juniorSide = prevNum < nextNum ? prevSide : nextSide;
  const seniorSide = juniorSide === "A" ? "B" : "A";
  const scores = { A: 0, B: 0 };
  if (Math.abs(prevNum - nextNum) === 1) {
    scores[juniorSide] = 3;
    scores[seniorSide] = 4;
    return { scores, type: "cooperation" };
  }
  scores[juniorSide] = 1;
  scores[seniorSide] = -20;
  return { scores, type: "war" };
}

function betterManeuver(candidate, gain, type, best) {
  if (!best) return true;
  if (gain !== best.gain) return gain > best.gain;
  const rank = { cooperation: 2, competition: 1, war: 0 };
  if (rank[type] !== rank[best.type]) return rank[type] > rank[best.type];
  return candidate < best.move;
}

function chooseManeuver(pool, side, lastNum, lastSide) {
  let best = null;
  pool.forEach((candidate) => {
    const pair = maneuverPair(lastNum, lastSide, candidate, side);
    if (betterManeuver(candidate, pair.scores[side], pair.type, best)) {
      best = { move: candidate, gain: pair.scores[side], type: pair.type };
    }
  });
  return best.move;
}

function settleParty(lastA, lastB) {
  if (lastA == null || lastB == null) return { type: "none", A: 0, B: 0, junior: null, senior: null };
  if (lastA === lastB) return { type: "competition", A: 2, B: 2, junior: null, senior: null };
  const junior = lastA < lastB ? "A" : "B";
  const senior = otherSide(junior);
  const scores = { A: 0, B: 0 };
  if (Math.abs(lastA - lastB) === 1) {
    scores[junior] = 4;
    scores[senior] = 5;
    return { type: "cooperation", junior, senior, A: scores.A, B: scores.B };
  }
  scores[junior] = 2;
  scores[senior] = -20;
  return { type: "war", junior, senior, A: scores.A, B: scores.B };
}

function playParty(startNum, startSide, poolA, poolB) {
  const moves = [startNum];
  const running = { A: 0, B: 0 };
  const seen = new Set();
  let endReason = "";
  let turn = otherSide(startSide);
  let steps = 0;
  while (!endReason && steps < 500) {
    const pool = turn === "A" ? poolA : poolB;
    const lastIdx = moves.length - 1;
    const lastNum = moves[lastIdx];
    const lastSide = sideAtMoveIndex(startSide, lastIdx);
    moves.push(chooseManeuver(pool, turn, lastNum, lastSide));
    const pair = maneuverPair(lastNum, lastSide, moves[moves.length - 1], turn);
    running.A += pair.scores.A;
    running.B += pair.scores.B;
    const last = { A: null, B: null };
    moves.forEach((move, index) => {
      last[sideAtMoveIndex(startSide, index)] = move;
    });
    const key = last.A + "," + last.B;
    if (running.A <= -20 || running.B <= -20) endReason = "war";
    else if (last.A != null && last.B != null && seen.has(key)) endReason = "repeat";
    else {
      if (last.A != null && last.B != null) seen.add(key);
      turn = otherSide(turn);
      steps += 1;
    }
  }
  const last = { A: null, B: null };
  moves.forEach((move, index) => {
    last[sideAtMoveIndex(startSide, index)] = move;
  });
  return { startNum, startSide, moves, endReason, settlement: settleParty(last.A, last.B) };
}

function playManeuvers(levelsA, levelsB) {
  const parties = [];
  levelsA.forEach((level) => parties.push(playParty(level, "A", levelsA, levelsB)));
  levelsB.forEach((level) => parties.push(playParty(level, "B", levelsA, levelsB)));
  const lines = parties.map((party) => {
    const path = party.moves.map((move, index) => (sideAtMoveIndex(party.startSide, index) === "A" ? "А" : "Б") + move);
    const shown = path.length > 1 ? path[0] + " → " + path.slice(1).join("") : path[0];
    const score = party.settlement;
    const left = signedCoins(score.A);
    if (score.type === "cooperation") return shown + " | +4+5 кооперация. Левому " + left + ".";
    if (score.type === "war") return shown + " | +2−20 война. Левому " + left + ".";
    return shown + " | +2+2 конкуренция. Левому " + left + ".";
  });
  return {
    parties,
    lines,
    totalA: parties.reduce((sum, party) => sum + party.settlement.A, 0),
    totalB: parties.reduce((sum, party) => sum + party.settlement.B, 0),
  };
}

function personPairReport(left, right) {
  const scores = pairScores("person");
  const buckets = collectPairs(left, right, CELLS.filter((cell) => !isLevel(cell)));
  const upper = pairsDelta(buckets, scores);
  const lines = ["Выше уровней — человек с человеком: LL +4, LS −3 левому и −3 правому."];
  const detail = pairLines(buckets, scores);
  if (detail.length) lines.push.apply(lines, detail);
  else lines.push("Таких пар нет.");
  const levelsA = activeLevels(left);
  const levelsB = activeLevels(right);
  let maneuversTotal = 0;
  if (levelsA.length && levelsB.length) {
    const maneuvers = playManeuvers(levelsA, levelsB);
    maneuversTotal = maneuvers.totalA;
    lines.push("Уровни — восемь партий, как в игре «Маневры».");
    lines.push.apply(lines, maneuvers.lines);
    lines.push("Маневры левому: " + signedCoins(maneuversTotal) + ".");
  }
  const delta = upper + maneuversTotal;
  lines.push("Итого: " + signedCoins(delta) + ".");
  return { delta, lines };
}

function personPairDelta(left, right) {
  return personPairReport(left, right).delta;
}

function takeOutcome(person, other) {
  const upper = calculateOutcome(person, other);
  if (!SERIES.maneuvers) return upper;
  const maneuvers = playManeuvers(activeLevels(person), activeLevels(other));
  const delta = upper.delta + maneuvers.totalA;
  const lines = upper.lines.filter((line) => line.indexOf("Итого") !== 0);
  lines.push("Уровни — восемь партий, как в игре «Маневры».");
  lines.push.apply(lines, maneuvers.lines);
  lines.push("Маневры левому: " + signedCoins(maneuvers.totalA) + ".");
  lines.push("Итого: " + signedCoins(delta) + ".");
  return { delta, title: "Расчёт", lines };
}

function loadMeta() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!data) throw new Error("empty");
    return {
      tasksLeft: Number.isFinite(data.tasksLeft) ? data.tasksLeft : SETTINGS.tasksAtStart,
      score: Number.isFinite(data.score) ? data.score : SETTINGS.startScore,
    };
  } catch (error) {
    return { tasksLeft: SETTINGS.tasksAtStart, score: SETTINGS.startScore };
  }
}

function saveMeta() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ tasksLeft: state.tasksLeft, score: state.score }));
}

const state = {
  ...loadMeta(),
  playing: false,
  person: null,
  personName: "",
  task: null,
  taskName: "",
  taskNumber: 0,
  revealed: {},
  pendingKey: null,
  pendingAdvance: null,
  scoreNote: "",
  explanation: null,
  openedThisTask: 0,
  spentThisTask: 0,
  hint: false,
  review: false,
};

function valueClass(value, hidden) {
  if (hidden) return "hidden";
  if (value === 1) return "v1";
  if (value === 0) return "v0";
  return "vm";
}

let startAmounts = null;

function resetStartAmounts() {
  startAmounts = null;
}

function startAmount(side, level) {
  if (!startAmounts) {
    startAmounts = new Map();
    if (SERIES.maneuvers && state.person && state.task) {
      const levelsA = activeLevels(state.person);
      const levelsB = activeLevels(state.task);
      if (levelsA.length && levelsB.length) {
        playManeuvers(levelsA, levelsB).parties.forEach((party) => {
          const amount = party.settlement.A;
          if (amount !== 0) startAmounts.set(party.startSide + ":" + party.startNum, amount);
        });
      }
    }
  }
  return startAmounts.get(side + ":" + level) || 0;
}

function contribution(key, values) {
  if (!state.person || !state.task) return 0;
  const cell = CELLS.find((item) => item.key === key);
  if (!cell) return 0;
  if (SERIES.maneuvers && isLevel(cell)) {
    const side = values === state.person ? "A" : values === state.task ? "B" : "";
    return side ? startAmount(side, Number(cell.label)) : 0;
  }
  if (values !== state.task) return 0;
  if (!scoredCells().some((item) => item.key === key)) return 0;
  const code = relationCode(state.person[key], state.task[key]);
  if (!code) return 0;
  return pairScores(scoreKind())[code];
}

function hintMark(amount, hidden, cell) {
  if (!amount) return "";
  if (state.review) return amount > 0 ? "hint-plus" : "hint-minus";
  if (!state.hint) return "";
  if (hidden || (SERIES.maneuvers && isLevel(cell))) return amount > 0 ? "hint-plus" : "hint-minus";
  return "";
}

function contribText(amount) {
  return (amount > 0 ? "+" : "−") + Math.abs(amount);
}

function paintCard(root, values, mode, conceal, markHint) {
  const hides = mode === "task" || mode === "community";
  root.classList.toggle("task-card", mode === "task");
  root.classList.toggle("community-card", mode === "community");
  root.innerHTML = ROWS.map((row) => {
    const cells = row.cells.map(([id]) => {
      const key = row.id + "-" + id;
      const cell = CELLS.find((item) => item.key === key);
      const hidden = conceal && hides && !state.revealed[key];
      const amount = markHint ? contribution(key, values) : 0;
      const hint = markHint ? hintMark(amount, hidden, cell) : "";
      const badge = markHint && state.review && amount ? `<span class="contrib">${contribText(amount)}</span>` : "";
      const caption = `<span class="caption">${cell.label}</span>`;
      const face = conceal && hides && state.playing && hidden && !state.review
        ? `<button type="button" class="face" data-key="${key}">${cell.icon}${caption}</button>`
        : `<div class="face">${cell.icon}${caption}</div>`;
      return `<div class="cell ${valueClass(values[key], hidden)} ${hint}">${face}${badge}</div>`;
    }).join("");
    return `<div class="row"><div class="row-name">${row.name}</div><div class="cells ${row.cells.length === 3 ? "cols-3" : ""}">${cells}</div></div>`;
  }).join("");
}

function renderCard(root, values, mode, markHint) {
  paintCard(root, values, mode, true, markHint);
}

function renderOpenCard(root, values, mode) {
  paintCard(root, values, mode, false);
}

function generateTaskValues() {
  const values = {};
  CELLS.forEach((cell) => {
    values[cell.key] = [1, 0, -1][Math.floor(Math.random() * 3)];
  });
  return values;
}

function render() {
  resetStartAmounts();
  document.getElementById("games-left").textContent = SERIES.leftLabel + state.tasksLeft;
  document.getElementById("take-task").textContent = SERIES.takeLabel;
  document.getElementById("score").textContent = "Кошелёк: " + state.score + " " + coinsWord(state.score);
  const note = document.getElementById("score-note");
  note.hidden = !state.scoreNote;
  document.getElementById("score-delta").textContent = state.scoreNote;
  const toggle = document.getElementById("game-toggle");
  toggle.textContent = state.playing ? "Завершить игру" : "Начать игру";
  toggle.disabled = false;

  const personTitle = document.getElementById("person-title");
  if (personTitle) personTitle.textContent = state.personName ? "Человек: " + state.personName : "Человек";
  document.getElementById("task-title").textContent = !state.playing
    ? SERIES.rightTitle
    : (state.taskName || SERIES.rightNumber(state.taskNumber));
  const rightNamed = document.getElementById("right-named");
  if (rightNamed) rightNamed.disabled = Boolean(state.playing && (state.spentThisTask > 0 || state.review));
  const personPick = document.getElementById("person-named");
  if (personPick) personPick.disabled = state.review;
  document.getElementById("task-hint").hidden = !state.playing || state.review;
  document.getElementById("person-card").innerHTML = state.person ? "" : "<p class=\"status\">Паспорт появится в начале игры.</p>";
  document.getElementById("task-card").innerHTML = state.task ? "" : "<p class=\"status\">" + SERIES.rightEmpty + "</p>";
  if (state.person) renderCard(document.getElementById("person-card"), state.person, "person", Boolean(SERIES.maneuvers && (state.hint || state.review)));
  if (state.task) {
    const mode = SERIES.levelsOnly ? "community" : "task";
    if (state.review) paintCard(document.getElementById("task-card"), state.task, mode, false, true);
    else renderCard(document.getElementById("task-card"), state.task, mode, state.hint);
  }

  const busy = Boolean(state.pendingAdvance) || state.review;
  const hiddenLeft = Boolean(state.task) && !state.review && CELLS.some((cell) => !state.revealed[cell.key]);
  document.getElementById("take-task").disabled = !state.playing || busy;
  document.getElementById("refuse-task").disabled = !state.playing || busy;
  document.getElementById("reveal-all").disabled = !state.playing || busy || !hiddenLeft || state.score < SETTINGS.openAllCost;
  const nextButton = document.getElementById("next-card");
  if (nextButton) nextButton.hidden = !state.review;
  const hintButton = document.getElementById("hint-button");
  if (hintButton) {
    hintButton.disabled = !state.playing || !state.task || state.review;
    hintButton.classList.toggle("is-on", state.hint);
    hintButton.setAttribute("aria-pressed", state.hint ? "true" : "false");
  }
  const threeButton = document.getElementById("three-numbers");
  if (threeButton) threeButton.disabled = !state.person || !state.task;
}

function startGame() {
  if (state.playing || state.pendingAdvance) return;
  state.score = SETTINGS.startScore;
  state.tasksLeft = SETTINGS.tasksAtStart;
  state.scoreNote = "";
  state.explanation = null;
  state.openedThisTask = 0;
  state.spentThisTask = 0;
  state.hint = false;
  state.review = false;
  state.playing = true;
  dealPerson();
  state.taskNumber = 1;
  dealRight();
  state.pendingKey = null;
  saveMeta();
  render();
}

function finishGame() {
  state.pendingAdvance = null;
  state.playing = false;
  state.person = null;
  state.personName = "";
  state.task = null;
  state.taskName = "";
  state.pendingKey = null;
  state.revealed = {};
  state.score = SETTINGS.startScore;
  state.tasksLeft = SETTINGS.tasksAtStart;
  state.scoreNote = "";
  state.explanation = null;
  state.openedThisTask = 0;
  state.spentThisTask = 0;
  state.hint = false;
  state.review = false;
  saveMeta();
  render();
  const popup = document.getElementById("popup");
  if (popup.open) popup.close();
}

function reveal(key) {
  if (!state.playing || state.pendingAdvance || state.revealed[key] || state.score < SETTINGS.revealCost) return;
  state.score -= SETTINGS.revealCost;
  state.revealed[key] = true;
  state.pendingKey = null;
  const cell = CELLS.find((item) => item.key === key);
  state.openedThisTask += 1;
  state.spentThisTask += SETTINGS.revealCost;
  rememberResult(-state.spentThisTask, "Открытие", [
    "Открыта клетка " + pairName(cell) + ".",
    "Открытий в этой задаче: " + state.openedThisTask + ". По 1 монете, вместе −" + state.spentThisTask + ".",
  ]);
  saveMeta();
  if (!stopIfSpent()) render();
}

function copyCardValues(values) {
  const copy = {};
  CELLS.forEach((cell) => {
    const value = values ? values[cell.key] : 0;
    copy[cell.key] = value === 1 || value === 0 || value === -1 ? value : 0;
  });
  return copy;
}

function chosenNamed(selectId) {
  const select = document.getElementById(selectId);
  if (!select || !window.namedCards || !select.value) return null;
  return window.namedCards.get(select.value);
}

function dealPerson() {
  const card = chosenNamed("person-named");
  if (!card) {
    state.person = generatePerson();
    state.personName = "";
    return;
  }
  state.person = copyCardValues(card.values);
  state.personName = card.name;
}

function dealRight() {
  const select = document.getElementById("right-named");
  const card = chosenNamed("right-named");
  if (!card) {
    state.task = generateRight();
    state.taskName = "";
  } else {
    state.task = copyCardValues(card.values);
    state.taskName = card.name;
    if (select) select.value = "";
  }
  state.revealed = freshRevealed();
}

function nextTask() {
  state.taskNumber += 1;
  dealRight();
  state.pendingKey = null;
  state.openedThisTask = 0;
  state.spentThisTask = 0;
  saveMeta();
  render();
}

function revealAll() {
  if (!state.playing || state.pendingAdvance || state.score < SETTINGS.openAllCost) return;
  const hidden = CELLS.filter((cell) => !state.revealed[cell.key]);
  if (!hidden.length) return;
  state.score -= SETTINGS.openAllCost;
  hidden.forEach((cell) => {
    state.revealed[cell.key] = true;
  });
  state.pendingKey = null;
  const earlier = state.spentThisTask;
  state.spentThisTask += SETTINGS.openAllCost;
  const lines = ["Открыты все клетки. За это −" + SETTINGS.openAllCost + "."];
  if (earlier) lines.push("Раньше за клетки: −" + earlier + ".");
  lines.push("Вместе: −" + state.spentThisTask + ".");
  rememberResult(-state.spentThisTask, "Открытие", lines);
  saveMeta();
  if (!stopIfSpent()) render();
}

function openPopup(title, lines) {
  document.getElementById("popup-title").textContent = title;
  const body = document.getElementById("popup-body");
  body.replaceChildren();
  lines.forEach((line) => {
    const paragraph = document.createElement("p");
    paragraph.textContent = line;
    body.appendChild(paragraph);
  });
  const popup = document.getElementById("popup");
  if (!popup.open) popup.showModal();
}

function endReasons() {
  const lines = [];
  if (state.score <= 0) lines.push("Кошелёк пуст. Игра закончилась.");
  if (state.tasksLeft <= 0) lines.push(SERIES.endEmpty);
  return lines;
}

function rememberResult(delta, title, lines) {
  state.scoreNote = deltaPhrase(delta);
  state.explanation = { title, lines };
}

function stopIfSpent() {
  if (state.score > 0 && state.tasksLeft > 0) return false;
  state.playing = false;
  state.person = null;
  state.personName = "";
  state.task = null;
  state.taskName = "";
  state.pendingKey = null;
  state.revealed = {};
  const lines = state.explanation.lines.concat(endReasons());
  state.explanation = { title: state.explanation.title, lines };
  saveMeta();
  render();
  return true;
}

function takeTask() {
  if (!state.playing || state.pendingAdvance || state.review) return;
  const outcome = takeOutcome(state.person, state.task);
  state.score += outcome.delta;
  state.tasksLeft -= 1;
  state.pendingKey = null;
  rememberResult(outcome.delta, outcome.title, outcome.lines);
  state.review = true;
  saveMeta();
  render();
}

function refuseTask() {
  if (!state.playing || state.pendingAdvance || state.review) return;
  state.score -= SETTINGS.refusePoints;
  state.tasksLeft -= 1;
  state.pendingKey = null;
  const total = state.spentThisTask + SETTINGS.refusePoints;
  rememberResult(-total, "Отказ", [
    "За открытия: −" + state.spentThisTask + ".",
    "Отказ: −1.",
    "Вместе: −" + total + ".",
  ]);
  state.review = true;
  saveMeta();
  render();
}

function advanceCard() {
  if (!state.review) return;
  state.review = false;
  state.openedThisTask = 0;
  state.spentThisTask = 0;
  if (state.score <= 0 || state.tasksLeft <= 0) {
    stopIfSpent();
    return;
  }
  nextTask();
}

function closePopup() {
  const popup = document.getElementById("popup");
  if (popup.open) popup.close();
}

const gameToggle = document.getElementById("game-toggle");
if (gameToggle) gameToggle.addEventListener("click", () => {
  if (state.pendingAdvance) return;
  if (state.playing) finishGame();
  else startGame();
});

const helpButton = document.getElementById("help-button");
if (helpButton) helpButton.addEventListener("click", () => {
  if (state.pendingAdvance) return;
  openPopup("Правила", SERIES.rules);
});

const explainButton = document.getElementById("explain-button");
if (explainButton) explainButton.addEventListener("click", () => {
  if (!state.explanation) return;
  openPopup(state.explanation.title, state.explanation.lines);
});

const popupClose = document.getElementById("popup-close");
const popup = document.getElementById("popup");
if (popupClose) popupClose.addEventListener("click", closePopup);
if (popup) popup.addEventListener("cancel", (event) => {
  event.preventDefault();
  closePopup();
});

const taskCard = document.getElementById("task-card");
if (taskCard) taskCard.addEventListener("click", (event) => {
  const face = event.target.closest("[data-key]");
  if (!face || !state.playing || state.revealed[face.dataset.key]) return;
  reveal(face.dataset.key);
});

const takeButton = document.getElementById("take-task");
if (takeButton) takeButton.addEventListener("click", takeTask);
const refuseButton = document.getElementById("refuse-task");
if (refuseButton) refuseButton.addEventListener("click", refuseTask);
const revealAllButton = document.getElementById("reveal-all");
if (revealAllButton) revealAllButton.addEventListener("click", revealAll);
const hintButton = document.getElementById("hint-button");
if (hintButton) hintButton.addEventListener("click", () => {
  if (!state.playing || !state.task || state.review) return;
  state.hint = !state.hint;
  render();
});
const threeButton = document.getElementById("three-numbers");
if (threeButton) threeButton.addEventListener("click", () => {
  if (!state.person || !state.task) return;
  openPopup("ТРИ ЧИСЛА", threeNumberLines(state.person, state.task));
});
const nextCardButton = document.getElementById("next-card");
if (nextCardButton) nextCardButton.addEventListener("click", advanceCard);
function fillNamedSelect(select, type) {
  if (!select || !window.namedCards) return;
  const current = select.value;
  select.replaceChildren();
  const blank = document.createElement("option");
  blank.value = "";
  blank.textContent = "случайная";
  select.appendChild(blank);
  window.namedCards.list(type).forEach((card) => {
    const option = document.createElement("option");
    option.value = card.id;
    option.textContent = card.name;
    select.appendChild(option);
  });
  if ([...select.options].some((option) => option.value === current)) select.value = current;
}

const RIGHT_NAMED_TYPE = SERIES.maneuvers ? "person" : SERIES.levelsOnly ? "community" : "task";
const personNamed = document.getElementById("person-named");
const rightNamedSelect = document.getElementById("right-named");
fillNamedSelect(personNamed, "person");
fillNamedSelect(rightNamedSelect, RIGHT_NAMED_TYPE);
if (personNamed) {
  personNamed.addEventListener("focus", () => fillNamedSelect(personNamed, "person"));
  personNamed.addEventListener("change", () => {
    if (!state.playing || state.pendingAdvance || state.review || !personNamed.value) return;
    dealPerson();
    render();
  });
}
if (rightNamedSelect) {
  rightNamedSelect.addEventListener("focus", () => fillNamedSelect(rightNamedSelect, RIGHT_NAMED_TYPE));
  rightNamedSelect.addEventListener("change", () => {
    if (!state.playing || state.pendingAdvance || state.review || state.spentThisTask > 0 || !rightNamedSelect.value) return;
    dealRight();
    state.pendingKey = null;
    state.openedThisTask = 0;
    state.scoreNote = "";
    state.explanation = null;
    render();
  });
}
if (gameToggle) render();

window.virtualWorld = {
  generatePerson,
  generateTaskValues,
  generateCommunityValues,
  renderOpenCard,
  CELLS,
  calculateOutcome,
  threeCounts,
  SETTINGS,
  startGame,
  finishGame,
  reveal,
  revealAll,
  playManeuvers,
  activeLevels,
  personPairDelta,
  personPairReport,
  takeTask,
  refuseTask,
  render,
  getState: () => state,
};
