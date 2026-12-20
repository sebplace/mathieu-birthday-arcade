import { questions, secretCode, advanceCode, readProgress } from "./game.mjs?v=2";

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
  portraitTimer = setTimeout(() => portrait.classList.remove("reacting"), 1200);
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
  const replies = ["Attention, star du jour en approche !", "Mathieu : un anniversaire, zéro brocoli !", "Souriez, le héros de la fête est là !"];
  portrait.dataset.reply = String((Number(portrait.dataset.reply ?? -1) + 1) % replies.length);
  $("#portrait-feedback").textContent = replies[Number(portrait.dataset.reply)];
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
let decorations = decorationData.map(() => ({ missing: false }));
let target = null;
let lastTarget = null;
let gamePaused = false;
let gameRunning = false;
let defenses = 0;
let slowGame = false;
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
        if (!gameRunning || gamePaused || document.hidden) return;
        if (decorations[index].missing) {
          decorations[index].missing = false;
          $("#mission-message").textContent = "Décoration remise ! Surveille la prochaine cible.";
          renderDecorations();
        } else if (target === index) {
          defendTarget();
        } else {
          $("#mission-message").textContent = "Vite, protège la décoration entourée de jaune !";
        }
      });
      container.append(button);
    }
    const missing = decorations[index].missing;
    button.className = `decoration${missing ? " missing" : ""}${target === index ? " targeted" : ""}`;
    button.textContent = missing ? "+" : item.icon;
    button.setAttribute("aria-label", missing ? `Remettre la décoration ${index + 1}` : `Protéger la décoration ${index + 1}`);
  });
  const stolen = decorations.filter(item => item.missing).length;
  $("#mission-progress").textContent = `Défenses : ${defenses} / 12 · Décos volées : ${stolen} / 4`;
  $("#score").textContent = `${progress.score} sauvetage${progress.score > 1 ? "s" : ""} au total`;
}
function endGame(won) {
  gameRunning = false;
  clearTimeout(approachTimer);
  clearTimeout(theftTimer);
  target = null;
  $("#pause").disabled = true;
  $("#slow-game").disabled = false;
  $("#start-game").textContent = "Rejouer";
  $("#mission-message").textContent = won ? "Victoire ! Mathieu a sauvé la fête des griffes du grincheux !" : "Le grincheux a volé 4 décorations. Rejoue pour prendre ta revanche !";
  renderDecorations();
  if (won) { reactPortrait(); tune([523, 659, 784, 1047]); }
}
function defendTarget() {
  if (target === null || !gameRunning || gamePaused) return;
  clearTimeout(theftTimer);
  target = null;
  defenses++;
  progress.score = Math.min(progress.score + 1, 999999);
  $("#mission-message").textContent = "Bien joué ! Le grincheux change de cible.";
  tune([659, 784]);
  reactPortrait();
  save();
  renderDecorations();
  if (defenses >= 12) endGame(true);
  else scheduleApproach();
}
function scheduleApproach() {
  clearTimeout(approachTimer);
  clearTimeout(theftTimer);
  if (document.hidden || gamePaused || !gameRunning) return;
  const available = decorations.map((value, index) => !value.missing ? index : -1).filter(index => index >= 0);
  const candidates = available.length > 1 ? available.filter(index => index !== lastTarget) : available;
  target = candidates[Math.floor(Math.random() * candidates.length)];
  lastTarget = target;
  const chosen = target;
  renderDecorations();
  approachTimer = setTimeout(() => {
    const stage = $("#stage").getBoundingClientRect();
    const decoration = $("#decorations").children[chosen].getBoundingClientRect();
    const position = decoration.left + decoration.width / 2 - stage.left - mascot.offsetWidth / 2;
    mascot.style.left = `${Math.max(0, Math.min(stage.width - mascot.offsetWidth, position))}px`;
    theftTimer = setTimeout(() => {
      if (!document.hidden && gameRunning && target === chosen && !decorations[chosen].missing) {
        decorations[chosen].missing = true;
        $("#mission-message").textContent = "Une déco volée ! Clique sur + pour la remettre.";
        if (decorations.filter(item => item.missing).length >= 4) {
          endGame(false);
          return;
        }
      }
      target = null;
      renderDecorations();
      scheduleApproach();
    }, slowGame ? 1200 : 400);
  }, slowGame ? 1000 : 450);
}
$("#start-game").addEventListener("click", () => {
  clearTimeout(approachTimer);
  clearTimeout(theftTimer);
  decorations = decorationData.map(() => ({ missing: false }));
  defenses = 0;
  target = null;
  lastTarget = null;
  gamePaused = false;
  gameRunning = true;
  $("#pause").disabled = false;
  $("#pause").setAttribute("aria-pressed", "false");
  $("#pause").textContent = "Mettre en pause";
  $("#slow-game").disabled = true;
  $("#start-game").textContent = "Recommencer";
  $("#mission-message").textContent = "La chasse commence ! Protège les décos entourées.";
  renderDecorations();
  scheduleApproach();
});
$("#pause").addEventListener("click", () => {
  gamePaused = !gamePaused;
  target = null;
  renderDecorations();
  $("#pause").setAttribute("aria-pressed", String(gamePaused));
  $("#pause").textContent = gamePaused ? "Reprendre" : "Mettre en pause";
  $("#mission-message").textContent = gamePaused ? "Le grincheux fait une pause. Reprends quand tu veux !" : "La chasse aux décorations reprend !";
  scheduleApproach();
});
$("#slow-game").addEventListener("click", () => {
  slowGame = !slowGame;
  $("#slow-game").setAttribute("aria-pressed", String(slowGame));
  $("#slow-game").textContent = `Mode tranquille : ${slowGame ? "oui" : "non"}`;
  mascot.style.setProperty("--travel-duration", slowGame ? "1200ms" : "400ms");
});
mascot.addEventListener("click", () => {
  mascot.classList.add("wink");
  clearTimeout(glassesTimer);
  glassesTimer = setTimeout(() => mascot.classList.remove("wink"), 700);
  if (target !== null && gameRunning && !gamePaused) defendTarget();
  else $("#mission-message").textContent = "Hé ! Pas les lunettes !";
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
  $("#secret-status").textContent = progress.secret ? "Secret débloqué !" : "";
  $("#open-secret").hidden = !progress.secret;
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
const secretRoom = $("#secret-room");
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
  const previousLength = code.length;
  const result = advanceCode(code, key);
  code = result.sequence;
  if (result.unlocked) {
    progress.secret = true;
    code = [];
    save();
    renderInventory();
    $("#secret-progress").textContent = "Secret débloqué !";
    reactPortrait();
    tune([392, 523, 659, 784, 1047]);
    setKeyboardCapture(false);
    openSecretRoom();
  } else if (code.length === previousLength + 1) {
    $("#secret-progress").textContent = `Combinaison : ${code.length} / ${secretCode.length}`;
  } else {
    $("#secret-progress").textContent = code.length
      ? `Raté ! Nouvelle tentative : ${code.length} / ${secretCode.length}.`
      : "Raté ! Recommence la combinaison depuis le début.";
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
const seals = ["Gâteau", "Cadeau", "Étoile"];
let bossWins = 0;
let bossLives = 3;
let bossSeal;
let secretReturnFocus;
function nextSeal() {
  const choices = seals.filter(seal => seal !== bossSeal);
  bossSeal = choices[Math.floor(Math.random() * choices.length)];
  $("#boss-message").textContent = `La machine réclame : choisis ${bossSeal} !`;
}
function resetBoss() {
  bossWins = 0;
  bossLives = 3;
  bossSeal = null;
  $("#boss-progress").textContent = "Sceaux : 0 / 5 · Vies : 3 / 3";
  $("#boss-controls").hidden = false;
  $("#boss-replay").hidden = true;
  $(".boss").classList.remove("defeated", "hit");
  nextSeal();
}
function openSecretRoom() {
  secretReturnFocus = document.activeElement;
  resetBoss();
  secretRoom.showModal();
  $("#boss-controls button").focus();
}
$("#open-secret").addEventListener("click", openSecretRoom);
$("#boss-controls").addEventListener("click", event => {
  const button = event.target.closest("button[data-seal]");
  if (!button) return;
  const correct = button.dataset.seal === bossSeal;
  if (correct) bossWins++;
  else bossLives--;
  $("#boss-progress").textContent = `Sceaux : ${bossWins} / 5 · Vies : ${bossLives} / 3`;
  $(".boss").classList.remove("hit");
  void $(".boss").offsetWidth;
  $(".boss").classList.add("hit");
  if (bossWins === 5 || bossLives === 0) {
    const won = bossWins === 5;
    $(".boss").classList.add("defeated");
    $("#boss-message").textContent = won ? "Victoire, Mathieu ! Le gâteau est sauvé et la fête peut continuer. Joyeux anniversaire !" : "Oh non, la machine a transformé le gâteau en brocoli ! Retente ta chance.";
    $("#boss-controls").hidden = true;
    $("#boss-replay").hidden = false;
    $("#boss-replay").focus();
    tune(won ? [523, 659, 784, 1047] : [392, 330, 294]);
  } else {
    if (correct) nextSeal();
    else $("#boss-message").textContent = `Raté ! La machine réclame toujours : choisis ${bossSeal} !`;
    tune(correct ? [523, 659] : [330, 294]);
  }
});
$("#boss-replay").addEventListener("click", () => { resetBoss(); $("#boss-controls button").focus(); });
$("#secret-close").addEventListener("click", () => secretRoom.close());
secretRoom.addEventListener("close", () => {
  if (secretReturnFocus instanceof HTMLElement && secretReturnFocus.isConnected) secretReturnFocus.focus();
});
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
  clearTimeout(approachTimer);
  clearTimeout(theftTimer);
  decorations = decorationData.map(() => ({ missing: false }));
  gameRunning = false;
  gamePaused = false;
  defenses = 0;
  target = null;
  lastTarget = null;
  $("#pause").disabled = true;
  $("#pause").setAttribute("aria-pressed", "false");
  $("#pause").textContent = "Mettre en pause";
  $("#slow-game").disabled = false;
  $("#start-game").textContent = "Démarrer la partie";
  questionIndex = 0;
  code = [];
  $("#secret-progress").textContent = "À toi de découvrir la combinaison.";
  save();
  renderDecorations();
  renderInventory();
  renderQuestion();
  $("#mission-message").textContent = "Progression effacée. Lance la partie quand tu veux !";
});
renderDecorations();
renderInventory();
renderQuestion();
