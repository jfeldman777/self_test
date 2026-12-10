(() => {
  const vw = window.virtualWorld;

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

  function plural(n, one, few, many) {
    const abs = Math.abs(n) % 100;
    const last = abs % 10;
    if (abs > 10 && abs < 20) return many;
    if (last === 1) return one;
    if (last >= 2 && last <= 4) return few;
    return many;
  }

  function pairIsOpen(left, right) {
    const levelsA = vw.activeLevels(left);
    const levelsB = vw.activeLevels(right);
    if (!levelsA.length || !levelsB.length) return false;
    const played = vw.playManeuvers(levelsA, levelsB);
    return played.parties.every((party) => party.settlement.type !== "war");
  }

  function bubblesOf(people) {
    const neighbors = people.map(() => []);
    let openEdges = 0;
    for (let i = 0; i < people.length; i += 1) {
      for (let j = i + 1; j < people.length; j += 1) {
        if (!pairIsOpen(people[i].values, people[j].values)) continue;
        neighbors[i].push(j);
        neighbors[j].push(i);
        openEdges += 1;
      }
    }
    const seen = new Array(people.length).fill(false);
    const groups = [];
    for (let i = 0; i < people.length; i += 1) {
      if (seen[i]) continue;
      const stack = [i];
      seen[i] = true;
      const group = [];
      while (stack.length) {
        const current = stack.pop();
        group.push(people[current]);
        neighbors[current].forEach((next) => {
          if (seen[next]) return;
          seen[next] = true;
          stack.push(next);
        });
      }
      group.sort((a, b) => a.index - b.index);
      groups.push(group);
    }
    groups.sort((a, b) => b.length - a.length || a[0].index - b[0].index);
    return {
      groups,
      openEdges,
      totalEdges: (people.length * (people.length - 1)) / 2,
    };
  }

  function readCount() {
    const input = document.getElementById("count");
    const count = Math.round(Number(input.value));
    const clamped = Math.min(20, Math.max(2, Number.isFinite(count) ? count : 6));
    input.value = String(clamped);
    return clamped;
  }

  function makePeople(count) {
    const people = [];
    for (let index = 1; index <= count; index += 1) {
      people.push({
        name: letterName(index),
        index,
        values: vw.generatePerson(),
      });
    }
    return people;
  }

  function renderPeople(people) {
    const root = document.getElementById("people");
    root.replaceChildren();
    people.forEach((person) => {
      const section = document.createElement("section");
      section.className = "bubble-person";
      const title = document.createElement("h2");
      title.textContent = person.name;
      const card = document.createElement("div");
      card.className = "card";
      vw.renderOpenCard(card, person.values, "person");
      section.append(title, card);
      root.appendChild(section);
    });
  }

  function renderBubbles(result) {
    const root = document.getElementById("bubbles");
    root.replaceChildren();
    result.groups.forEach((group, index) => {
      const article = document.createElement("article");
      article.className = "bubble";
      const title = document.createElement("h2");
      title.append(document.createTextNode("Пузырь " + (index + 1)));
      const size = document.createElement("span");
      size.textContent = group.length + " " + plural(group.length, "человек", "человека", "человек");
      title.append(size);
      const list = document.createElement("ul");
      list.className = "bubble-list";
      group.forEach((person) => {
        const item = document.createElement("li");
        item.textContent = person.name;
        list.appendChild(item);
      });
      article.append(title, list);
      root.appendChild(article);
    });
  }

  function gather() {
    const people = makePeople(readCount());
    const result = bubblesOf(people);
    const summary = document.getElementById("summary");
    summary.textContent = "Людей " + people.length
      + ". Пар " + result.totalEdges
      + ", без войны " + result.openEdges
      + ". " + result.groups.length + " "
      + plural(result.groups.length, "пузырь", "пузыря", "пузырей") + ".";
    renderBubbles(result);
    renderPeople(people);
  }

  document.getElementById("setup").addEventListener("submit", (event) => {
    event.preventDefault();
    gather();
  });

  const popup = document.getElementById("bubbles-popup");
  document.getElementById("bubbles-help").addEventListener("click", () => {
    if (!popup.open) popup.showModal();
  });
  document.getElementById("bubbles-popup-close").addEventListener("click", () => {
    if (popup.open) popup.close();
  });
  popup.addEventListener("cancel", (event) => {
    event.preventDefault();
    popup.close();
  });

  gather();
})();
