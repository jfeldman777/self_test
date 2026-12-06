const SETTINGS = {
  tasksAtStart: 15,
  startScore: 150,
  revealCost: 1,
  refusePoints: 1,
  openAllCost: 10,
  strongWeakPenalty: 4,
  strongStrongReward: 10,
  weakStrongPenalty: 2,
};

const SERIES_ID = window.VIRTUAL_WORLD_SERIES === "community" ? "community" : "task";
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
      "Сильный слева и слабый справа: −4. Сильный и сильный: +10. Слабый слева и сильный справа: −2.",
      "Этот расчёт делается только если сообщество берёте. Отказ списывает 1 монету и пары не считает.",
      "Каждое открытие клетки списывает 1 монету. Кнопка «Открыть все клетки» списывает 10 монет и открывает оставшиеся серые клетки.",
      "Под кошельком видна сумма этих списаний и отказа по текущему сообществу.",
      "Если кошелёк пуст или сообщества кончились, игра кончается.",
      "В начале игры 150 монет и 15 сообществ.",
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
      "Сильный слева и слабый справа: −4. Сильный и сильный: +10. Слабый слева и сильный справа: −2.",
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
  return SERIES.levelsOnly ? CELLS.filter(isLevel) : CELLS;
}

function calculateOutcome(person, task) {
  const strongWeak = [];
  const strongStrong = [];
  const weakStrong = [];
  scoredCells().forEach((cell) => {
    const left = person[cell.key];
    const right = task[cell.key];
    if (left === 1 && right === -1) strongWeak.push(cell);
    else if (left === 1 && right === 1) strongStrong.push(cell);
    else if (left === -1 && right === 1) weakStrong.push(cell);
  });
  const delta = strongWeak.length * -SETTINGS.strongWeakPenalty
    + strongStrong.length * SETTINGS.strongStrongReward
    + weakStrong.length * -SETTINGS.weakStrongPenalty;
  const lines = [];
  if (SERIES.levelsOnly) lines.push("Считаются только уровни С1 и С2.");
  lines.push("Серые клетки учтены так же, как открытые.");
  if (strongWeak.length) {
    lines.push("Сильный слева, слабый справа (−" + SETTINGS.strongWeakPenalty + "): " + strongWeak.map(pairName).join(", ") + ".");
  }
  if (strongStrong.length) {
    lines.push("Сильный слева, сильный справа (+" + SETTINGS.strongStrongReward + "): " + strongStrong.map(pairName).join(", ") + ".");
  }
  if (weakStrong.length) {
    lines.push("Слабый слева, сильный справа (−" + SETTINGS.weakStrongPenalty + "): " + weakStrong.map(pairName).join(", ") + ".");
  }
  if (!strongWeak.length && !strongStrong.length && !weakStrong.length) {
    lines.push("Таких пар нет.");
  }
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

function generateRight() {
  const values = {};
  CELLS.forEach((cell) => {
    values[cell.key] = SERIES.levelsOnly && !isLevel(cell)
      ? 0
      : [1, 0, -1][Math.floor(Math.random() * 3)];
  });
  return values;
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
  task: null,
  taskNumber: 0,
  revealed: {},
  pendingKey: null,
  pendingAdvance: null,
  scoreNote: "",
  explanation: null,
  openedThisTask: 0,
  spentThisTask: 0,
};

function valueClass(value, hidden) {
  if (hidden) return "hidden";
  if (value === 1) return "v1";
  if (value === 0) return "v0";
  return "vm";
}

function renderCard(root, values, mode) {
  root.classList.toggle("task-card", mode === "task");
  root.innerHTML = ROWS.map((row) => {
    const cells = row.cells.map(([id]) => {
      const key = row.id + "-" + id;
      const cell = CELLS.find((item) => item.key === key);
      const hidden = mode === "task" && !state.revealed[key];
      const caption = `<span class="caption">${cell.label}</span>`;
      const face = mode === "task" && state.playing && hidden
        ? `<button type="button" class="face" data-key="${key}">${cell.icon}${caption}</button>`
        : `<div class="face">${cell.icon}${caption}</div>`;
      return `<div class="cell ${valueClass(values[key], hidden)}">${face}</div>`;
    }).join("");
    return `<div class="row"><div class="row-name">${row.name}</div><div class="cells ${row.cells.length === 3 ? "cols-3" : ""}">${cells}</div></div>`;
  }).join("");
}

function render() {
  document.getElementById("games-left").textContent = SERIES.leftLabel + state.tasksLeft;
  document.getElementById("take-task").textContent = SERIES.takeLabel;
  document.getElementById("score").textContent = "Кошелёк: " + state.score + " " + coinsWord(state.score);
  const note = document.getElementById("score-note");
  note.hidden = !state.scoreNote;
  document.getElementById("score-delta").textContent = state.scoreNote;
  const toggle = document.getElementById("game-toggle");
  toggle.textContent = state.playing ? "Завершить игру" : "Начать игру";
  toggle.disabled = false;

  document.getElementById("task-title").textContent = state.playing ? SERIES.rightNumber(state.taskNumber) : SERIES.rightTitle;
  document.getElementById("task-hint").hidden = !state.playing;
  document.getElementById("person-card").innerHTML = state.person ? "" : "<p class=\"status\">Паспорт появится в начале игры.</p>";
  document.getElementById("task-card").innerHTML = state.task ? "" : "<p class=\"status\">" + SERIES.rightEmpty + "</p>";
  if (state.person) renderCard(document.getElementById("person-card"), state.person, "person");
  if (state.task) renderCard(document.getElementById("task-card"), state.task, "task");

  const busy = Boolean(state.pendingAdvance);
  const hiddenLeft = Boolean(state.task) && CELLS.some((cell) => !state.revealed[cell.key]);
  document.getElementById("take-task").disabled = !state.playing || busy;
  document.getElementById("refuse-task").disabled = !state.playing || busy;
  document.getElementById("reveal-all").disabled = !state.playing || busy || !hiddenLeft || state.score < SETTINGS.openAllCost;
}

function startGame() {
  if (state.playing || state.pendingAdvance) return;
  state.score = SETTINGS.startScore;
  state.tasksLeft = SETTINGS.tasksAtStart;
  state.scoreNote = "";
  state.explanation = null;
  state.openedThisTask = 0;
  state.spentThisTask = 0;
  state.playing = true;
  state.person = generatePerson();
  state.taskNumber = 1;
  state.task = generateRight();
  state.revealed = freshRevealed();
  state.pendingKey = null;
  saveMeta();
  render();
}

function finishGame() {
  state.pendingAdvance = null;
  state.playing = false;
  state.person = null;
  state.task = null;
  state.pendingKey = null;
  state.revealed = {};
  state.score = SETTINGS.startScore;
  state.tasksLeft = SETTINGS.tasksAtStart;
  state.scoreNote = "";
  state.explanation = null;
  state.openedThisTask = 0;
  state.spentThisTask = 0;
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

function nextTask() {
  state.taskNumber += 1;
  state.task = generateRight();
  state.revealed = freshRevealed();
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
  state.task = null;
  state.pendingKey = null;
  state.revealed = {};
  const lines = state.explanation.lines.concat(endReasons());
  state.explanation = { title: state.explanation.title, lines };
  saveMeta();
  render();
  return true;
}

function takeTask() {
  if (!state.playing || state.pendingAdvance) return;
  const outcome = calculateOutcome(state.person, state.task);
  state.score += outcome.delta;
  state.tasksLeft -= 1;
  state.pendingKey = null;
  rememberResult(outcome.delta, outcome.title, outcome.lines);
  state.openedThisTask = 0;
  state.spentThisTask = 0;
  saveMeta();
  if (!stopIfSpent()) nextTask();
}

function refuseTask() {
  if (!state.playing || state.pendingAdvance) return;
  state.score -= SETTINGS.refusePoints;
  state.tasksLeft -= 1;
  state.pendingKey = null;
  const total = state.spentThisTask + SETTINGS.refusePoints;
  rememberResult(-total, "Отказ", [
    "За открытия: −" + state.spentThisTask + ".",
    "Отказ: −1.",
    "Вместе: −" + total + ".",
  ]);
  saveMeta();
  if (!stopIfSpent()) nextTask();
}

function closePopup() {
  const popup = document.getElementById("popup");
  if (popup.open) popup.close();
}

document.getElementById("game-toggle").addEventListener("click", () => {
  if (state.pendingAdvance) return;
  if (state.playing) finishGame();
  else startGame();
});

document.getElementById("help-button").addEventListener("click", () => {
  if (state.pendingAdvance) return;
  openPopup("Правила", SERIES.rules);
});

document.getElementById("explain-button").addEventListener("click", () => {
  if (!state.explanation) return;
  openPopup(state.explanation.title, state.explanation.lines);
});

document.getElementById("popup-close").addEventListener("click", closePopup);
document.getElementById("popup").addEventListener("cancel", (event) => {
  event.preventDefault();
  closePopup();
});

document.getElementById("task-card").addEventListener("click", (event) => {
  const face = event.target.closest("[data-key]");
  if (!face || !state.playing || state.revealed[face.dataset.key]) return;
  reveal(face.dataset.key);
});

document.getElementById("take-task").addEventListener("click", takeTask);
document.getElementById("refuse-task").addEventListener("click", refuseTask);
document.getElementById("reveal-all").addEventListener("click", revealAll);
render();

window.virtualWorld = {
  generatePerson,
  CELLS,
  calculateOutcome,
  SETTINGS,
  startGame,
  finishGame,
  reveal,
  revealAll,
  takeTask,
  refuseTask,
  render,
  getState: () => state,
};
