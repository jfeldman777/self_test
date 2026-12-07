(() => {
const KEY = "named-cards-v1";
const TYPES = { person: "человек", task: "задача", community: "сообщество" };

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(data)) return [];
    return data.filter((card) => card && TYPES[card.type] && typeof card.name === "string" && card.name.trim() && card.values && typeof card.values === "object");
  } catch (error) {
    return [];
  }
}

function write(cards) {
  localStorage.setItem(KEY, JSON.stringify(cards));
}

function copy(card) {
  return {
    id: card.id,
    type: card.type,
    name: card.name,
    values: Object.assign({}, card.values),
  };
}

window.namedCards = {
  types: TYPES,
  list(type) {
    return load()
      .filter((card) => !type || card.type === type)
      .map(copy)
      .sort((a, b) => a.name.localeCompare(b.name, "ru"));
  },
  get(id) {
    const card = load().find((item) => item.id === id);
    return card ? copy(card) : null;
  },
  save(card) {
    const name = String(card.name || "").trim().slice(0, 40);
    if (!TYPES[card.type] || !name) return null;
    const saved = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      type: card.type,
      name,
      values: Object.assign({}, card.values),
    };
    const cards = load();
    cards.push(saved);
    write(cards);
    return copy(saved);
  },
  remove(id) {
    write(load().filter((card) => card.id !== id));
  },
  update(id, values) {
    const cards = load();
    const found = cards.find((card) => card.id === id);
    if (!found) return null;
    found.values = Object.assign({}, values);
    write(cards);
    return copy(found);
  },
};

const draftCard = document.getElementById("draft-card");
if (!draftCard || !window.virtualWorld) return;

const vw = window.virtualWorld;
let draftType = "person";

function blankValues() {
  const values = {};
  vw.CELLS.forEach((cell) => { values[cell.key] = 0; });
  return values;
}

let draftValues = blankValues();

function nextValue(value) {
  if (value === 1) return 0;
  if (value === 0) return -1;
  return 1;
}

function tally(cells, values) {
  const count = { strong: 0, medium: 0, weak: 0 };
  cells.forEach((cell) => {
    if (values[cell.key] === 1) count.strong += 1;
    else if (values[cell.key] === 0) count.medium += 1;
    else count.weak += 1;
  });
  return count;
}

function rowIds() {
  const ids = [];
  vw.CELLS.forEach((cell) => {
    if (ids[ids.length - 1] !== cell.rowId) ids.push(cell.rowId);
  });
  return ids;
}

function brokenPersonRows(values) {
  const broken = new Set();
  ["m1", "m2", "m3"].forEach((rowId) => {
    const count = tally(vw.CELLS.filter((cell) => cell.rowId === rowId), values);
    if (count.strong !== 1 || count.medium !== 1 || count.weak !== 1) broken.add(rowId);
  });
  const temperament = vw.CELLS.filter((cell) => cell.rowId === "t");
  const count = tally(temperament, values);
  if (count.strong !== 1 || count.medium !== 1 || count.weak !== 2) broken.add("t");
  const strongT = temperament.filter((cell) => values[cell.key] === 1);
  const mediumT = temperament.filter((cell) => values[cell.key] === 0);
  const levels = vw.CELLS.filter((cell) => cell.rowId === "c1" || cell.rowId === "c2");
  const levelCount = tally(levels, values);
  const levelsFit = strongT.length === 1 && mediumT.length === 1
    && levelCount.strong === 2 && levelCount.medium === 2 && levelCount.weak === 4
    && levels.filter((cell) => values[cell.key] === 1).every((cell) => cell.half === strongT[0].half)
    && levels.filter((cell) => values[cell.key] === 0).every((cell) => cell.half === mediumT[0].half);
  if (!levelsFit) {
    broken.add("c1");
    broken.add("c2");
  }
  return broken;
}

function bindCard(root, values, type, onChange) {
  const mode = type === "task" ? "task" : type === "community" ? "community" : "person";
  vw.renderOpenCard(root, values, mode);
  root.classList.add("editable");
  if (type === "person") {
    const broken = brokenPersonRows(values);
    const ids = rowIds();
    [...root.querySelectorAll(".row")].forEach((row, index) => {
      if (broken.has(ids[index])) row.querySelector(".row-name").classList.add("row-broken");
    });
  }
  [...root.querySelectorAll(".cell")].forEach((cell, index) => {
    cell.addEventListener("click", () => {
      const key = vw.CELLS[index].key;
      values[key] = nextValue(values[key]);
      onChange();
    });
  });
}

function showFilling() {
  const names = { person: "Человек", task: "Задача", community: "Сообщество" };
  const filling = document.getElementById("filling");
  filling.textContent = names[draftType];
  filling.className = "filling filling-" + draftType;
}

function showDraft() {
  bindCard(draftCard, draftValues, draftType, showDraft);
  showFilling();
}

function renderSaved() {
  const list = document.getElementById("saved-cards");
  const cards = window.namedCards.list();
  list.replaceChildren();
  if (!cards.length) {
    const empty = document.createElement("li");
    empty.textContent = "Пока нет именных карт.";
    list.appendChild(empty);
    return;
  }
  cards.forEach((card) => {
    const item = document.createElement("li");
    item.className = "saved-card";
    const head = document.createElement("div");
    head.className = "saved-head";
    const title = document.createElement("button");
    title.type = "button";
    title.textContent = TYPES[card.type] + " " + card.name;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Удалить";
    remove.addEventListener("click", () => {
      window.namedCards.remove(card.id);
      renderSaved();
    });
    const face = document.createElement("div");
    face.className = "card";
    face.hidden = true;
    const values = Object.assign({}, card.values);
    const paint = () => bindCard(face, values, card.type, () => {
      window.namedCards.update(card.id, values);
      paint();
    });
    title.addEventListener("click", () => {
      face.hidden = !face.hidden;
      if (!face.hidden) paint();
    });
    head.append(title, remove);
    item.append(head, face);
    list.appendChild(item);
  });
}

document.querySelectorAll("[data-card-type]").forEach((button) => {
  button.addEventListener("click", () => {
    draftType = button.dataset.cardType;
    document.querySelectorAll("[data-card-type]").forEach((item) => {
      item.classList.toggle("is-on", item === button);
    });
    draftValues = blankValues();
    showDraft();
  });
});

document.getElementById("save-card").addEventListener("click", () => {
  const note = document.getElementById("save-note");
  const saved = window.namedCards.save({
    type: draftType,
    name: document.getElementById("card-name").value,
    values: draftValues,
  });
  note.hidden = false;
  if (!saved) {
    note.textContent = "Нужно имя.";
    return;
  }
  note.textContent = "Сохранено: " + saved.name + ".";
  document.getElementById("card-name").value = "";
  draftValues = blankValues();
  showDraft();
  renderSaved();
});

showDraft();
renderSaved();
})();
