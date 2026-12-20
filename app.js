import { questions, secretCode, advanceCode, readProgress } from "./game.mjs";

const $ = selector => document.querySelector(selector);
const storageKey = "mathieu-arcade-v1";
let progress = readProgress(null);
let storageAvailable = true;
try {
  const raw = localStorage.getItem(storageKey);
  if (raw) {
    try { progress = readProgress(JSON.parse(raw)); }
    catch (error) {
      console.warn("La sauvegarde locale était illisible ; une nouvelle partie commence.", error);
      $("#mission-message").textContent = "La sauvegarde était illisible : une nouvelle partie commence.";
    }
  }
} catch (error) {
  storageAvailable = false;
  console.warn("La progression locale ne peut pas être lue.", error);
}
function save() {
  if (!storageAvailable) return;
  try { localStorage.setItem(storageKey, JSON.stringify(progress)); }
  catch (error) {
    storageAvailable = false;
    console.warn("La progression locale ne peut pas être enregistrée.", error);
    $("#mission-message").textContent = "La sauvegarde locale est indisponible : tu peux jouer, mais ta progression ne sera pas conservée.";
  }
}
if (!storageAvailable) $("#mission-message").textContent = "La sauvegarde locale est indisponible : tu peux jouer, mais ta progression ne sera pas conservée.";

let audio;
let soundOn = false;
const portrait = $("#portrait");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let portraitTimer;
function reactPortrait() {
  if (reducedMotion.matches || document.hidden) return;
  portrait.classList.remove("reacting");
  void portrait.offsetWidth;
  portrait.classList.add("reacting");
  clearTimeout(portraitTimer);
  portraitTimer = setTimeout(() => portrait.classList.remove("reacting"), 650);
}
portrait.addEventListener("pointermove", event => {
  if (reducedMotion.matches || event.pointerType === "touch") return;
  const bounds = portrait.getBoundingClientRect();
  portrait.style.setProperty("--tilt-x", `${(0.5 - (event.clientY - bounds.top) / bounds.height) * 10}deg`);
  portrait.style.setProperty("--tilt-y", `${((event.clientX - bounds.left) / bounds.width - 0.5) * 10}deg`);
});
portrait.addEventListener("pointerleave", () => {
  portrait.style.removeProperty("--tilt-x");
  portrait.style.removeProperty("--tilt-y");
});
reducedMotion.addEventListener("change", event => {
  if (event.matches) {
    portrait.style.removeProperty("--tilt-x");
    portrait.style.removeProperty("--tilt-y");
    portrait.classList.remove("reacting");
  }
});
portrait.addEventListener("click", () => {
  $("#portrait-feedback").textContent = "À toi de jouer, Mathieu ! ✨";
  reactPortrait();
  tune([523, 659, 784]);
});
function tune(notes = [523, 659, 784]) {
  if (!soundOn || !audio || document.hidden) return;
  const start = audio.currentTime;
  notes.forEach((frequency, index) => {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = "square";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start + index * .12);
    gain.gain.exponentialRampToValueAtTime(.035, start + index * .12 + .01);
    gain.gain.exponentialRampToValueAtTime(.0001, start + index * .12 + .11);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(start + index * .12);
    oscillator.stop(start + index * .12 + .12);
  });
}
$("#sound").addEventListener("click", async () => {
  if (soundOn) {
    soundOn = false;
    if (audio) await audio.suspend();
  } else {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) throw new Error("Web Audio indisponible");
      audio ||= new AudioContext();
      await audio.resume();
      soundOn = true;
      tune();
    } catch (error) {
      console.warn("Le son ne peut pas être activé.", error);
      $("#mission-message").textContent = "Le son est indisponible dans ce navigateur. La fête reste jouable sans lui.";
    }
  }
  $("#sound").setAttribute("aria-pressed", String(soundOn));
  $("#sound").textContent = soundOn ? "♫ Son : oui" : "♫ Son : non";
});

const decorationData = [
  { x: 50, y: 29, icon: "🌟" }, { x: 30, y: 43, icon: "🔴" }, { x: 70, y: 46, icon: "🟡" },
  { x: 15, y: 60, icon: "🔵" }, { x: 50, y: 59, icon: "🎀" }, { x: 85, y: 61, icon: "🔴" },
  { x: 25, y: 73, icon: "🟡" }, { x: 75, y: 74, icon: "🔵" }
];
let decorations = decorationData.map(() => ({ missing: false, protectedUntil: 0 }));
let target = null;
let gamePaused = false;
let approachTimer;
let theftTimer;
let glassesTimer;
const mascot = $("#mascot");
function renderDecorations() {
  const container = $("#decorations");
  decorationData.forEach((item, index) => {
    let button = container.children[index];
    if (!button) {
      button = document.createElement("button");
      button.type = "button";
      button.style.left = `${item.x}%`;
      button.style.top = `${item.y}%`;
      button.addEventListener("click", () => {
        decorations[index].missing = false;
        decorations[index].protectedUntil = Date.now() + 3000;
        progress.score = Math.min(progress.score + 1, 999999);
        $("#mission-message").textContent = target === index ? "Bien joué ! Cette décoration est protégée." : "Une décoration de plus pour la fête !";
        tune([659, 784]);
        reactPortrait();
        save();
        renderDecorations();
      });
      container.append(button);
    }
    const missing = decorations[index].missing;
    button.className = `decoration${missing ? " missing" : ""}${target === index ? " targeted" : ""}`;
    button.textContent = missing ? "+" : item.icon;
    button.setAttribute("aria-label", missing ? `Remettre la décoration ${index + 1}` : `Protéger la décoration ${index + 1}`);
  });
  $("#score").textContent = `${progress.score} sauvetage${progress.score > 1 ? "s" : ""}`;
}
function scheduleApproach() {
  clearTimeout(approachTimer);
  clearTimeout(theftTimer);
  if (document.hidden || gamePaused) return;
  approachTimer = setTimeout(() => {
    const available = decorations.map((value, index) => !value.missing ? index : -1).filter(index => index >= 0);
    if (!available.length) {
      $("#mission-message").textContent = "Oh non ! Remets les décorations pour continuer la fête.";
      scheduleApproach();
      return;
    }
    target = available[Math.floor(Math.random() * available.length)];
    const chosen = target;
    renderDecorations();
    const stage = $("#stage").getBoundingClientRect();
    const decoration = $("#decorations").children[chosen].getBoundingClientRect();
    const position = decoration.left + decoration.width / 2 - stage.left - mascot.offsetWidth / 2;
    mascot.style.left = `${Math.max(0, Math.min(stage.width - mascot.offsetWidth, position))}px`;
    theftTimer = setTimeout(() => {
      if (!document.hidden && target === chosen && !decorations[chosen].missing) {
        if (decorations[chosen].protectedUntil > Date.now()) {
          $("#mission-message").textContent = "Trop tard, grincheux : cette déco est protégée !";
        } else {
          decorations[chosen].missing = true;
          $("#mission-message").textContent = "Le grincheux a volé une déco ! Clique sur + pour la remettre.";
          renderDecorations();
        }
      }
      target = null;
      renderDecorations();
      scheduleApproach();
    }, 1000);
  }, 1600);
}
$("#pause").addEventListener("click", () => {
  gamePaused = !gamePaused;
  target = null;
  renderDecorations();
  $("#pause").setAttribute("aria-pressed", String(gamePaused));
  $("#pause").textContent = gamePaused ? "Reprendre" : "Mettre en pause";
  $("#mission-message").textContent = gamePaused ? "Le grincheux fait une pause. Reprends quand tu veux !" : "La chasse aux décorations reprend !";
  scheduleApproach();
});
$("#restore").addEventListener("click", () => {
  decorations = decorationData.map(() => ({ missing: false, protectedUntil: 0 }));
  $("#mission-message").textContent = "Les décorations sont de retour !";
  renderDecorations();
  tune([523, 659, 784]);
});
mascot.addEventListener("click", () => {
  mascot.classList.add("wink");
  clearTimeout(glassesTimer);
  glassesTimer = setTimeout(() => mascot.classList.remove("wink"), 700);
  if (target !== null) decorations[target].protectedUntil = Date.now() + 3000;
  $("#mission-message").textContent = "Hé ! Pas les lunettes ! Le grincheux perd un instant le fil.";
  tune([392, 330, 523]);
});
document.addEventListener("visibilitychange", () => {
  document.body.classList.toggle("page-hidden", document.hidden);
  if (document.hidden) {
    clearTimeout(approachTimer);
    clearTimeout(theftTimer);
    target = null;
    renderDecorations();
    if (audio && audio.state === "running") audio.suspend().catch(error => console.warn("Suspension audio impossible.", error));
  } else {
    scheduleApproach();
    if (soundOn && audio) audio.resume().catch(error => {
      console.warn("Reprise audio impossible.", error);
      soundOn = false;
      $("#sound").setAttribute("aria-pressed", "false");
      $("#sound").textContent = "♫ Son : non";
      $("#mission-message").textContent = "Le son n'a pas pu reprendre. Réactive-le si tu le souhaites.";
    });
  }
});

let questionIndex = 0;
let answered = false;
function renderInventory() {
  document.body.classList.toggle("secret-unlocked", progress.secret);
  $("#inventory").replaceChildren(...questions.map((question, index) => {
    const item = document.createElement("div");
    const found = progress.found.includes(index);
    item.className = `item${found ? "" : " locked"}`;
    item.setAttribute("role", "listitem");
    const icon = document.createElement("span");
    icon.className = "item-icon";
    icon.textContent = found ? question.icon : "✦";
    const title = document.createElement("strong");
    title.textContent = found ? question.treasure : `Trésor ${index + 1} à découvrir`;
    const description = document.createElement("small");
    description.textContent = found ? question.work : "Réponds au quiz pour le révéler.";
    item.append(icon, title, description);
    return item;
  }));
  $("#quiz-progress").textContent = `${progress.found.length} / ${questions.length} trésors découverts`;
  $("#secret-status").textContent = progress.secret ? "Secret découvert : la fête est passée en mode multivers !" : "Secret découvert : 0 / 1";
}
function renderQuestion() {
  answered = false;
  const current = questions[questionIndex];
  $("#question").textContent = current.question;
  $("#question-number").textContent = `${questionIndex + 1} / ${questions.length}`;
  $("#answer-feedback").textContent = "";
  $("#next-question").textContent = questionIndex === questions.length - 1 ? "Revenir au début du quiz" : "Question suivante";
  $("#answers").replaceChildren(...current.choices.map((choice, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = choice;
    button.addEventListener("click", () => {
      if (answered) return;
      if (index !== current.answer) {
        button.classList.add("wrong");
        $("#answer-feedback").textContent = "Pas tout à fait, essaie encore !";
        tune([330, 294]);
        return;
      }
      answered = true;
      button.classList.add("correct");
      $("#answer-feedback").textContent = `Bravo ! ${current.detail}`;
      if (!progress.found.includes(questionIndex)) progress.found.push(questionIndex);
      save();
      renderInventory();
      reactPortrait();
      tune();
    });
    return button;
  }));
}
$("#next-question").addEventListener("click", () => {
  questionIndex = (questionIndex + 1) % questions.length;
  renderQuestion();
});
let code = [];
const secretKeyboard = $("#secret-keyboard");
let keyboardCapture = false;
function setKeyboardCapture(enabled) {
  keyboardCapture = enabled;
  secretKeyboard.setAttribute("aria-pressed", String(enabled));
  secretKeyboard.textContent = enabled ? "Clavier actif · Échap pour quitter" : "Activer le clavier";
  if (enabled) secretKeyboard.focus();
}
secretKeyboard.addEventListener("click", () => setKeyboardCapture(!keyboardCapture));
secretKeyboard.addEventListener("blur", () => setKeyboardCapture(false));
function enterCode(key) {
  const result = advanceCode(code, key);
  code = result.sequence;
  $("#secret-progress").textContent = `Code : ${code.length} / ${secretCode.length}`;
  if (result.unlocked) {
    progress.secret = true;
    code = [];
    save();
    renderInventory();
    $("#secret-status").textContent = "Secret découvert : la fête est passée en mode multivers !";
    reactPortrait();
    celebrate();
    tune([392, 523, 659, 784, 1047]);
  }
}
document.addEventListener("keydown", event => {
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.target.closest("input, textarea, select, [contenteditable]:not([contenteditable='false']), [role='textbox']")) return;
  if (event.key === "Escape" && keyboardCapture) {
    setKeyboardCapture(false);
    return;
  }
  const interactive = event.target.closest("button, a, [role='button']");
  const controllerFocused = Boolean(interactive?.closest(".controller"));
  if (!(keyboardCapture && event.target === secretKeyboard) && !controllerFocused) return;
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (secretCode.includes(key)) {
    event.preventDefault();
    enterCode(key);
  }
});
document.querySelectorAll("[data-code]").forEach(button => button.addEventListener("click", () => enterCode(button.dataset.code)));
function celebrate() {
  const container = $("#confetti");
  container.replaceChildren();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    container.textContent = "✦ ★ ✦ ★ ✦";
    return;
  }
  for (let i = 0; i < 45; i++) {
    const piece = document.createElement("span");
    piece.className = "confetto";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = ["#ffe486", "#a4f7ed", "#ffffff", "#702c69"][i % 4];
    piece.style.animationDelay = `${Math.random() * .7}s`;
    container.append(piece);
  }
  setTimeout(() => container.replaceChildren(), 3500);
}
$("#celebrate").addEventListener("click", () => { celebrate(); tune([523, 659, 784, 1047]); });
$("#reset").addEventListener("click", () => {
  if (!confirm("Recommencer et effacer ta progression sur cet appareil ?")) return;
  progress = readProgress(null);
  decorations = decorationData.map(() => ({ missing: false, protectedUntil: 0 }));
  questionIndex = 0;
  code = [];
  $("#secret-progress").textContent = `Code : 0 / ${secretCode.length}`;
  save();
  renderDecorations();
  renderInventory();
  renderQuestion();
  $("#mission-message").textContent = "Une nouvelle partie commence !";
});
renderDecorations();
renderInventory();
renderQuestion();
scheduleApproach();
