(function () {
  "use strict";

  const CONCEPTS = [
    "bicicletta", "libro", "caffè", "robot", "musica", "cibo", "scuola", "acqua",
    "telefono", "pianta", "treno", "medicina", "moda", "sport", "cinema", "libreria",
    "giardino", "fotografia", "viaggio", "lavoro", "amore", "tempo", "luce", "suono",
    "colore", "memoria", "sogno", "energia", "animale", "città", "montagna", "mare",
    "fuoco", "aria", "terra", "metallo", "legno", "vetro", "plastica", "tessuto",
    "profumo", "sapore", "tatto", "voce", "silenzio", "rumore", "ombra", "riflesso",
    "ponte", "porta", "finestra", "specchio", "orologio", "chiave", "scatola", "nodo",
    "rete", "catena", "ruota", "molla", "magnete", "batteria", "schermo", "tastiera",
    "fotocamera", "stampante", "frigorifero", "forno", "lavatrice", "ascensore", "semaforo",
    "bicchiere", "piatto", "forchetta", "coltello", "cucchiaio", "bottiglia", "scopa",
    "ombrello", "zaino", "cappello", "scarpa", "guanto", "orologio", "gioiello", "moneta"
  ];

  const STORAGE_KEY = "allenatore_creativita_idee";

  const conceptAEl = document.getElementById("conceptA");
  const conceptBEl = document.getElementById("conceptB");
  const timerEl = document.getElementById("timer");
  const startBtn = document.getElementById("startBtn");
  const pauseBtn = document.getElementById("pauseBtn");
  const resetBtn = document.getElementById("resetBtn");
  const durationSel = document.getElementById("duration");
  const newPairBtn = document.getElementById("newPairBtn");
  const ideaInput = document.getElementById("ideaInput");
  const saveBtn = document.getElementById("saveBtn");
  const archiveList = document.getElementById("archiveList");
  const clearBtn = document.getElementById("clearBtn");

  let currentA = null;
  let currentB = null;
  let timerId = null;
  let remaining = 0;
  let running = false;

  function pickPair() {
    const idxA = Math.floor(Math.random() * CONCEPTS.length);
    let idxB = Math.floor(Math.random() * CONCEPTS.length);
    while (idxB === idxA) {
      idxB = Math.floor(Math.random() * CONCEPTS.length);
    }
    currentA = CONCEPTS[idxA];
    currentB = CONCEPTS[idxB];
    conceptAEl.textContent = currentA;
    conceptBEl.textContent = currentB;
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function setTimerDisplay(sec) {
    timerEl.textContent = formatTime(sec);
    if (sec <= 10) {
      timerEl.style.color = "#ef4444";
    } else {
      timerEl.style.color = "";
    }
  }

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
    running = false;
  }

  function startTimer() {
    if (running) return;
    if (remaining <= 0) {
      remaining = parseInt(durationSel.value, 10);
    }
    running = true;
    timerId = setInterval(function () {
      remaining -= 1;
      setTimerDisplay(remaining);
      if (remaining <= 0) {
        stopTimer();
        timerEl.textContent = "00:00";
        timerEl.style.color = "#ef4444";
      }
    }, 1000);
  }

  function pauseTimer() {
    stopTimer();
  }

  function resetTimer() {
    stopTimer();
    remaining = parseInt(durationSel.value, 10);
    setTimerDisplay(remaining);
  }

  function loadArchive() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveArchive(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function renderArchive() {
    const items = loadArchive();
    archiveList.innerHTML = "";
    if (items.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty";
      empty.textContent = "Nessuna idea salvata. Inizia una sfida!";
      archiveList.appendChild(empty);
      return;
    }
    items.slice().reverse().forEach(function (item) {
      const div = document.createElement("div");
      div.className = "archive-item";
      const pair = document.createElement("div");
      pair.className = "pair";
      pair.textContent = item.a + " + " + item.b;
      const idea = document.createElement("div");
      idea.className = "idea";
      idea.textContent = item.idea;
      const meta = document.createElement("div");
      meta.className = "meta";
      const date = document.createElement("span");
      date.textContent = new Date(item.date).toLocaleString("it-IT");
      const del = document.createElement("button");
      del.className = "delete";
      del.type = "button";
      del.textContent = "Elimina";
      del.addEventListener("click", function () {
        const updated = loadArchive().filter(function (x) { return x.id !== item.id; });
        saveArchive(updated);
        renderArchive();
      });
      meta.appendChild(date);
      meta.appendChild(del);
      div.appendChild(pair);
      div.appendChild(idea);
      div.appendChild(meta);
      archiveList.appendChild(div);
    });
  }

  function saveIdea() {
    const idea = ideaInput.value.trim();
    if (!idea) {
      alert("Scrivi prima un'idea da salvare.");
      return;
    }
    if (!currentA || !currentB) {
      alert("Genera prima una coppia di concetti.");
      return;
    }
    const items = loadArchive();
    items.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      a: currentA,
      b: currentB,
      idea: idea,
      date: Date.now()
    });
    saveArchive(items);
    ideaInput.value = "";
    renderArchive();
  }

  // Event listeners
  newPairBtn.addEventListener("click", function () {
    pickPair();
    resetTimer();
  });

  startBtn.addEventListener("click", startTimer);
  pauseBtn.addEventListener("click", pauseTimer);
  resetBtn.addEventListener("click", resetTimer);

  durationSel.addEventListener("change", resetTimer);

  saveBtn.addEventListener("click", saveIdea);

  clearBtn.addEventListener("click", function () {
    if (confirm("Vuoi davvero svuotare l'archivio?")) {
      saveArchive([]);
      renderArchive();
    }
  });

  // Init
  pickPair();
  remaining = parseInt(durationSel.value, 10);
  setTimerDisplay(remaining);
  renderArchive();
})();
