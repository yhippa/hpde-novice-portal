const trackNotes = {
  s1: [
    "Build speed slowly here. Priority is clean turn-in points.",
    "Brake in a straight line. Ease off before peak steering angle.",
    "If you miss one apex, reset instead of chasing the next corner."
  ],
  s2: [
    "Use eyes first: look through corner exit before throttle pickup.",
    "Beginner pace is fastest when inputs stay smooth and boring.",
    "Leave margin near curbs until laps are repeatable."
  ],
  s3: [
    "Traffic appears quickly. Check mirrors before line changes.",
    "Use one deep breath on straights to reduce overdriving.",
    "End each lap with one thing done better than the previous lap."
  ]
};

const skillInputs = [...document.querySelectorAll("[data-skill]")];
const readinessScore = document.getElementById("readinessScore");
const checklistInputs = [...document.querySelectorAll("#checklist input")];
const checklistStatus = document.getElementById("checklistStatus");
const themeToggle = document.getElementById("themeToggle");
const sectorButtons = [...document.querySelectorAll(".sector")];
const sectorNotes = document.getElementById("sectorNotes");
const exportPlanBtn = document.getElementById("exportPlan");
const copyStatus = document.getElementById("copyStatus");
const plannerSelects = [...document.querySelectorAll("#sessionPlanner select")];
const daysLeft = document.getElementById("daysLeft");

const storageKeys = {
  checklist: "hpde-checklist-v1",
  theme: "hpde-theme-v1"
};

function updateReadiness() {
  const avg = skillInputs.reduce((sum, input) => sum + Number(input.value), 0) / skillInputs.length;
  const pct = Math.round((avg / 10) * 100);
  readinessScore.textContent = `${pct}%`;
}

function updateChecklistStatus() {
  const checked = checklistInputs.filter((input) => input.checked).length;
  const total = checklistInputs.length;
  checklistStatus.textContent = `${checked}/${total} items complete`;

  const state = checklistInputs.reduce((obj, input) => {
    obj[input.dataset.item] = input.checked;
    return obj;
  }, {});
  localStorage.setItem(storageKeys.checklist, JSON.stringify(state));
}

function loadChecklist() {
  const raw = localStorage.getItem(storageKeys.checklist);
  if (!raw) return;

  try {
    const state = JSON.parse(raw);
    checklistInputs.forEach((input) => {
      input.checked = Boolean(state[input.dataset.item]);
    });
  } catch (error) {
    console.error("Failed to load checklist state", error);
  }
}

function updateSector(sectorId) {
  sectorButtons.forEach((btn) => {
    const active = btn.dataset.sector === sectorId;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });

  const notes = trackNotes[sectorId] || [];
  sectorNotes.innerHTML = notes.map((line) => `<p>${line}</p>`).join("");
}

function updateDaysLeft() {
  const eventDate = new Date("2026-03-14T08:00:00");
  const now = new Date();
  const ms = eventDate - now;
  const count = Math.max(0, Math.ceil(ms / (1000 * 60 * 60 * 24)));
  daysLeft.textContent = String(count);
}

function applyTheme(theme) {
  const dark = theme === "dark";
  document.body.classList.toggle("dark", dark);
}

function loadTheme() {
  const saved = localStorage.getItem(storageKeys.theme);
  applyTheme(saved === "dark" ? "dark" : "light");
}

function toggleTheme() {
  const nowDark = !document.body.classList.contains("dark");
  applyTheme(nowDark ? "dark" : "light");
  localStorage.setItem(storageKeys.theme, nowDark ? "dark" : "light");
}

async function copyPlan() {
  const summaryLines = plannerSelects.map((select, index) => `Session ${index + 1}: ${select.value}`);
  const text = `HPDE Session Focus Plan\n${summaryLines.join("\n")}`;

  try {
    await navigator.clipboard.writeText(text);
    copyStatus.textContent = "Plan copied to clipboard.";
  } catch (error) {
    copyStatus.textContent = "Clipboard blocked. Copy manually from console.";
    console.log(text);
  }
}

skillInputs.forEach((input) => input.addEventListener("input", updateReadiness));
checklistInputs.forEach((input) => input.addEventListener("change", updateChecklistStatus));
sectorButtons.forEach((btn) => {
  btn.addEventListener("click", () => updateSector(btn.dataset.sector));
});

themeToggle.addEventListener("click", toggleTheme);
exportPlanBtn.addEventListener("click", copyPlan);

loadTheme();
loadChecklist();
updateReadiness();
updateChecklistStatus();
updateSector("s1");
updateDaysLeft();
