/* 🔊 Custom Audio System */
const audioFiles = {
  beep: new Audio("https://pixabay.com/path/to/beep.mp3"),
  suspense: new Audio("https://pixabay.com/path/to/suspense.mp3"),
  cheer: new Audio("https://pixabay.com/path/to/cheer_applause.mp3"),
  boo: new Audio("https://pixabay.com/path/to/boo_sound.mp3")
};
audioFiles.suspense.loop = true;


const questions = [
  { question: "Which of the following is not a factor of production?", options: ["Land", "Labour", "Capital", "Raw materials"], correct: "Raw materials" },
  { question: "A force that can slow moving objects is called __", options: ["Tension", "Friction", "Gravity", "Air"], correct: "Friction" },
  { question: "All these are measuring tools except _________", options: ["Divider", "Caliper", "Metric rule", "Table"], correct: "Table" },
  { question: "Animals with large stomachs, divided into four parts are called _______", options: ["Goat", "Non-ruminant", "Ruminant animals", "Sheep"], correct: "Ruminant animals" },
  { question: "All these are dangers of drug abuse except", options: ["Violence", "Peace", "Madness", "Health risk"], correct: "Peace" },
  { question: "The way of life peculiar to Nigerians which differentiates Nigeria and its citizens from other countries of the world is ____", options: ["National identity", "National passport", "National symbols", "National consciousness"], correct: "National identity" },
  { question: "The substance present in food which enables it to perform its function is referred to as ____", options: ["Food let", "Nutrition", "Nutrient", "Energy"], correct: "Nutrient" },
  { question: "Which is the closest planet to the sun?", options: ["Pluto", "Mercury", "Earth", "Saturn"], correct: "Mercury" },
  { question: "Evaluate –2 – 4 + 5", options: ["–11", "–1", "1"], correct: "–1" }
];

let current = 0, score = 0, used = { half: false, ally: false, spec: false };
const home = document.getElementById("home"),
  quiz = document.getElementById("quiz"),
  end = document.getElementById("end"),
  playNow = document.getElementById("playNow"),
  restart = document.getElementById("restart"),
  questionEl = document.getElementById("question"),
  optionsEl = document.getElementById("options"),
  nextBtn = document.getElementById("next"),
  halfBtn = document.getElementById("half"),
  allyBtn = document.getElementById("ally"),
  specBtn = document.getElementById("spec"),
  finalScore = document.getElementById("finalScore"),
  popup = document.getElementById("popup"),
  scoresList = document.getElementById("scoresList");

function loadScores() {
  const saved = JSON.parse(localStorage.getItem("quizScores") || "[]");
  scoresList.innerHTML = "";
  saved.slice(0, 5).forEach(s => {
    const li = document.createElement("li");
    li.textContent = `${s.name} — ${s.score}/${questions.length}`;
    scoresList.appendChild(li);
  });
}
loadScores();

playNow.onclick = () => { home.style.display = "none"; quiz.style.display = "block"; startQuiz(); audioFiles.cheer.play(); };
restart.onclick = () => { end.style.display = "none"; home.style.display = "block"; loadScores(); };

function startQuiz() {
  current = 0; score = 0; used = { half: false, ally: false, spec: false };
  nextBtn.classList.add("hide");
  showQuestion();
}

function showQuestion() {
  const q = questions[current];
  questionEl.innerHTML = `<h2>Q${current + 1}: ${q.question}</h2>`;
  optionsEl.innerHTML = "";
  q.options.forEach(opt => {
    const b = document.createElement("button");
    b.textContent = opt; b.onclick = selectAnswer;
    optionsEl.appendChild(b);
  });
  updateLifelineButtons();
  nextBtn.classList.add("hide");
}

function updateLifelineButtons() {
  [halfBtn, allyBtn, specBtn].forEach(btn => {
    if (used[btn.id]) { btn.classList.add("used"); btn.textContent = "✓ Used"; }
    else {
      btn.classList.remove("used");
      if (btn.id === "half") btn.textContent = "Half Chance (50/50)";
      if (btn.id === "ally") btn.textContent = "Bell-an-Ally";
      if (btn.id === "spec") btn.textContent = "Spectators";
    }
  });
}

function selectAnswer(e) {
  const chosen = e.target.textContent.trim().toLowerCase();
  const correct = questions[current].correct.trim().toLowerCase();
  Array.from(optionsEl.children).forEach(btn => btn.disabled = true);
  if (chosen === correct) { score++; popupMessage("✅ Correct Answer!", "correct"); audioFiles.cheer.play(); }
  else { popupMessage("❌ Wrong Answer!", "wrong"); audioFiles.boo.play(); }
  nextBtn.classList.remove("hide");
}

function popupMessage(msg, type) {
  popup.textContent = msg;
  popup.className = type;
  popup.style.display = "block";
  setTimeout(() => { popup.style.display = "none"; }, 1500);
}

nextBtn.onclick = () => {
  current++;
  if (current >= questions.length) endQuiz();
  else showQuestion();
};

function endQuiz() {
  quiz.style.display = "none";
  end.style.display = "block";
  finalScore.textContent = `You scored ${score} / ${questions.length}`;
  saveScore(score);
  audioFiles.cheer.play();
}

function saveScore(score) {
  let name = prompt("Enter your name for the leaderboard:") || "Player";
  const saved = JSON.parse(localStorage.getItem("quizScores") || "[]");
  saved.push({ name, score });
  saved.sort((a, b) => b.score - a.score);
  localStorage.setItem("quizScores", JSON.stringify(saved.slice(0, 5)));
}


halfBtn.onclick = () => {
  if (used.half) return; used.half = true; updateLifelineButtons();
  const correct = questions[current].correct.toLowerCase();
  const opts = Array.from(optionsEl.children);
  const wrong = opts.filter(b => b.textContent.toLowerCase() !== correct);
  wrong.sort(() => 0.5 - Math.random()).slice(0, 2).forEach(b => { b.disabled = true; b.style.opacity = 0.4; });
  audioFiles.beep.play();
};

allyBtn.onclick = () => {
  if (used.ally) return; used.ally = true; updateLifelineButtons();
  audioFiles.suspense.play();
  const correct = questions[current].correct.toLowerCase();
  const opts = Array.from(optionsEl.children);
  const pick = Math.random() < 0.75 ? opts.find(b => b.textContent.toLowerCase() === correct) : opts[Math.floor(Math.random() * opts.length)];
  if (pick) {
    pick.style.boxShadow = "0 0 10px 3px yellow";
    setTimeout(() => { pick.style.boxShadow = ""; audioFiles.suspense.pause(); }, 5000);
  }
};

specBtn.onclick = () => {
  if (used.spec) return; used.spec = true; updateLifelineButtons();
  const correct = questions[current].correct.toLowerCase();
  const opts = Array.from(optionsEl.children);
  const poll = document.createElement("div"); poll.style.marginTop = "10px"; poll.id = "poll";
  opts.forEach(opt => {
    const percent = (opt.textContent.toLowerCase() === correct) ? 60 : Math.floor(Math.random() * 30);
    const bar = document.createElement("div"); bar.className = "pollbar";
    bar.innerHTML = `<div class="pollfill" style="width:${percent}%">${percent}%</div>`;
    poll.appendChild(bar);
  });
  quiz.appendChild(poll);
  audioFiles.beep.play();
  setTimeout(() => poll.remove(), 5000);
};
