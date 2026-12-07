(() => {
const vw = window.virtualWorld;

let personNumber = 0;
let taskNumber = 0;

function letterName(index) {
  let n = index;
  let name = "";
  while (n > 0) {
    n -= 1;
    name = String.fromCharCode(65 + (n % 26)) + name;
    n = Math.floor(n / 26);
  }
  return name;
}

function takePerson() {
  personNumber += 1;
  return { values: vw.generatePerson(), number: personNumber, name: letterName(personNumber) };
}

function takeTask() {
  taskNumber += 1;
  return { values: vw.generateTaskValues(), number: taskNumber, name: letterName(taskNumber) };
}

let cooperationPairs = [];

const state = {
  people: [takePerson()],
  tasks: [],
  assigned: [],
};

function cycle(list) {
  if (list.length < 2) return;
  list.push(list.shift());
}

function invite(list, values) {
  list.unshift(values);
}

function discard(list) {
  if (!list.length) return;
  list.shift();
}

function renderPile(card, empty, button, drop, around, label, noun, emptyTitle, list, mode) {
  const hasCards = list.length > 0;
  card.hidden = !hasCards;
  empty.hidden = hasCards;
  button.classList.toggle("can-cycle", list.length > 1);
  drop.disabled = !hasCards;
  around.disabled = list.length < 2;
  label.textContent = hasCards
    ? noun + " " + list[0].name + " из " + list.length
    : emptyTitle;
  if (hasCards) vw.renderOpenCard(card, list[0].values, mode);
}

function render() {
  renderPile(
    document.getElementById("people-card"),
    document.getElementById("people-empty"),
    document.getElementById("people-pile"),
    document.getElementById("drop-person"),
    document.getElementById("cycle-person"),
    document.getElementById("people-label"),
    "человек",
    "Люди: 0",
    state.people,
    "person"
  );
  renderPile(
    document.getElementById("tasks-card"),
    document.getElementById("tasks-empty"),
    document.getElementById("tasks-pile"),
    document.getElementById("drop-task"),
    document.getElementById("cycle-task"),
    document.getElementById("task-label"),
    "задача",
    "Задачи: 0",
    state.tasks,
    "task"
  );
  document.getElementById("pile-hint").hidden = state.people.length < 2 && state.tasks.length < 2;
  const both = state.people.length > 0 && state.tasks.length > 0;
  const delta = both
    ? vw.calculateOutcome(state.people[0].values, state.tasks[0].values).delta
    : null;
  const result = document.getElementById("pair-result");
  result.hidden = !both;
  const assignButton = document.getElementById("assign");
  assignButton.hidden = !both;
  assignButton.disabled = delta === null || delta <= 0;
  if (both) document.getElementById("pair-score").textContent = String(delta);
  renderAssigned();
}

function collectCooperation() {
  const seen = new Set();
  const people = [];
  state.assigned.forEach((item) => {
    if (seen.has(item.person.number)) return;
    seen.add(item.person.number);
    people.push(item.person);
  });
  people.sort((a, b) => a.number - b.number);
  const pairs = [];
  people.forEach((left, index) => {
    people.slice(index + 1).forEach((right) => {
      const report = vw.personPairReport(left.values, right.values);
      pairs.push({
        left,
        right,
        delta: report.delta,
        lines: report.lines,
      });
    });
  });
  return pairs;
}

function renderAssigned() {
  const wrap = document.getElementById("assigned-wrap");
  const list = document.getElementById("assigned-list");
  wrap.hidden = state.assigned.length === 0;
  const total = state.assigned.reduce((sum, item) => sum + item.delta, 0);
  document.getElementById("assigned-total").textContent = String(total);
  cooperationPairs = collectCooperation();
  const cooperation = cooperationPairs.reduce((sum, pair) => sum + pair.delta, 0);
  document.getElementById("cooperation-score").textContent = String(cooperation);
  list.replaceChildren();
  state.assigned.forEach((item, index) => {
    const row = document.createElement("li");
    row.className = "assigned-row";
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.index = String(index);
    button.textContent = "(человек " + item.person.name + ", задача " + item.task.name + ", результат " + item.delta + ")";
    const explain = document.createElement("button");
    explain.type = "button";
    explain.dataset.explain = String(index);
    explain.textContent = "Объяснить";
    row.append(button, explain);
    list.appendChild(row);
  });
}

function assignPair() {
  if (!state.people.length || !state.tasks.length) return;
  const delta = vw.calculateOutcome(state.people[0].values, state.tasks[0].values).delta;
  if (delta <= 0) return;
  state.assigned.push({
    person: state.people.shift(),
    task: state.tasks.shift(),
    delta,
  });
  render();
}

function explainLines(lines) {
  const body = document.getElementById("team-explain-body");
  body.replaceChildren();
  lines.forEach((line) => {
    const paragraph = document.createElement("p");
    paragraph.textContent = line;
    body.appendChild(paragraph);
  });
  return body;
}

function explainCooperation() {
  document.getElementById("team-explain-title").textContent = "Кооперация";
  const body = document.getElementById("team-explain-body");
  body.replaceChildren();
  if (!cooperationPairs.length) {
    const paragraph = document.createElement("p");
    paragraph.textContent = "Назначенных людей меньше двух.";
    body.appendChild(paragraph);
  }
  cooperationPairs.forEach((pair, index) => {
    const row = document.createElement("div");
    row.className = "explain-row";
    const text = document.createElement("p");
    text.textContent = "человек " + pair.left.name + ", человек " + pair.right.name + ": " + pair.delta;
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.pair = String(index);
    button.textContent = "Объяснить";
    row.append(text, button);
    body.appendChild(row);
  });
  const dialog = document.getElementById("team-explain");
  if (!dialog.open) dialog.showModal();
}

function explainCooperationPair(index) {
  const pair = cooperationPairs[index];
  if (!pair) return;
  document.getElementById("team-explain-title").textContent =
    "человек " + pair.left.name + ", человек " + pair.right.name;
  const body = explainLines(pair.lines);
  const back = document.createElement("button");
  back.type = "button";
  back.id = "cooperation-back";
  back.textContent = "К парам";
  body.appendChild(back);
}

function explainAssignment(index) {
  const item = state.assigned[index];
  if (!item) return;
  const outcome = vw.calculateOutcome(item.person.values, item.task.values);
  document.getElementById("team-explain-title").textContent =
    "человек " + item.person.name + ", задача " + item.task.name;
  explainLines(outcome.lines.filter((line) => line.indexOf("Серые клетки") !== 0));
  const dialog = document.getElementById("team-explain");
  if (!dialog.open) dialog.showModal();
}

function cancelAssignment(index) {
  const item = state.assigned[index];
  if (!item) return;
  state.assigned.splice(index, 1);
  state.people.unshift(item.person);
  state.tasks.unshift(item.task);
  render();
}

function restart() {
  personNumber = 0;
  taskNumber = 0;
  state.people = [takePerson()];
  state.tasks = [];
  state.assigned = [];
  render();
}

function takeStored(card, kind) {
  const number = kind === "person" ? (personNumber += 1) : (taskNumber += 1);
  const values = {};
  vw.CELLS.forEach((cell) => {
    const value = card.values[cell.key];
    values[cell.key] = value === 1 || value === 0 || value === -1 ? value : 0;
  });
  return { values, number, name: card.name };
}

function storedCard(selectId) {
  const select = document.getElementById(selectId);
  if (!select || !window.namedCards || !select.value) return null;
  const card = window.namedCards.get(select.value);
  select.value = "";
  return card;
}

function fillTeamNamed(select, type, blank) {
  if (!select || !window.namedCards) return;
  const current = select.value;
  select.replaceChildren();
  const empty = document.createElement("option");
  empty.value = "";
  empty.textContent = blank;
  select.appendChild(empty);
  window.namedCards.list(type).forEach((card) => {
    const option = document.createElement("option");
    option.value = card.id;
    option.textContent = card.name;
    select.appendChild(option);
  });
  if ([...select.options].some((option) => option.value === current)) select.value = current;
}

document.getElementById("invite-person").addEventListener("click", () => {
  const card = storedCard("named-person");
  invite(state.people, card ? takeStored(card, "person") : takePerson());
  render();
});
document.getElementById("invite-task").addEventListener("click", () => {
  const card = storedCard("named-task");
  invite(state.tasks, card ? takeStored(card, "task") : takeTask());
  render();
});
const namedPerson = document.getElementById("named-person");
const namedTask = document.getElementById("named-task");
fillTeamNamed(namedPerson, "person", "случайный");
fillTeamNamed(namedTask, "task", "случайная");
namedPerson.addEventListener("focus", () => fillTeamNamed(namedPerson, "person", "случайный"));
namedTask.addEventListener("focus", () => fillTeamNamed(namedTask, "task", "случайная"));
document.getElementById("drop-person").addEventListener("click", () => {
  discard(state.people);
  render();
});
document.getElementById("drop-task").addEventListener("click", () => {
  discard(state.tasks);
  render();
});
document.getElementById("cycle-person").addEventListener("click", () => {
  cycle(state.people);
  render();
});
document.getElementById("cycle-task").addEventListener("click", () => {
  cycle(state.tasks);
  render();
});
document.getElementById("assign").addEventListener("click", assignPair);
document.getElementById("cooperation-explain").addEventListener("click", explainCooperation);
document.getElementById("assigned-list").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.explain !== undefined) {
    explainAssignment(Number(button.dataset.explain));
    return;
  }
  cancelAssignment(Number(button.dataset.index));
});
const teamExplain = document.getElementById("team-explain");
document.getElementById("team-explain-close").addEventListener("click", () => teamExplain.close());
document.getElementById("team-explain-body").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.pair !== undefined) explainCooperationPair(Number(button.dataset.pair));
  if (button.id === "cooperation-back") explainCooperation();
});
teamExplain.addEventListener("cancel", (event) => {
  event.preventDefault();
  teamExplain.close();
});
document.getElementById("team-restart").addEventListener("click", restart);
document.getElementById("people-pile").addEventListener("click", () => {
  cycle(state.people);
  render();
});
document.getElementById("tasks-pile").addEventListener("click", () => {
  cycle(state.tasks);
  render();
});

const teamPopup = document.getElementById("team-popup");
document.getElementById("team-help").addEventListener("click", () => {
  if (!teamPopup.open) teamPopup.showModal();
});
document.getElementById("team-popup-close").addEventListener("click", () => teamPopup.close());
teamPopup.addEventListener("cancel", (event) => {
  event.preventDefault();
  teamPopup.close();
});

render();
})();
