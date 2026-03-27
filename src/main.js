import { getCurrentWindow } from "@tauri-apps/api/window";
import { LogicalPosition } from "@tauri-apps/api/dpi";

// ── State ──
const STORAGE_KEY = "klok-settings";
const defaults = {
  font: "'Orbitron', sans-serif",
  color: "#00ffa2",
  format24: true,
  showSeconds: true,
  showDate: true,
  alwaysOnTop: true,
  lightMode: false,
};

let settings = loadSettings();
const appWindow = getCurrentWindow();

// ── DOM refs ──
const timeEl = document.getElementById("time");
const dateEl = document.getElementById("date");
const ampmEl = document.getElementById("ampm");
const settingsPanel = document.getElementById("settings-panel");
const fontSelect = document.getElementById("font-select");
const colorPicker = document.getElementById("color-picker");
const formatToggle = document.getElementById("format-toggle");
const secondsToggle = document.getElementById("seconds-toggle");
const dateToggle = document.getElementById("date-toggle");
const ontopToggle = document.getElementById("ontop-toggle");
const themeToggle = document.getElementById("theme-toggle");

// ── Buttons ──
document.getElementById("settings-btn").addEventListener("click", () => {
  settingsPanel.classList.toggle("hidden");
});

document.getElementById("settings-close-btn").addEventListener("click", () => {
  settingsPanel.classList.add("hidden");
});

document.getElementById("close-btn").addEventListener("click", async () => {
  await saveWindowPosition();
  await appWindow.hide();
});

document.getElementById("minimize-btn").addEventListener("click", async () => {
  await appWindow.minimize();
});

// ── Settings controls ──
fontSelect.addEventListener("change", (e) => {
  settings.font = e.target.value;
  applySettings();
  saveSettings();
});

colorPicker.addEventListener("input", (e) => {
  settings.color = e.target.value;
  applySettings();
  saveSettings();
});

formatToggle.addEventListener("change", (e) => {
  settings.format24 = e.target.checked;
  applySettings();
  saveSettings();
});

secondsToggle.addEventListener("change", (e) => {
  settings.showSeconds = e.target.checked;
  applySettings();
  saveSettings();
});

dateToggle.addEventListener("change", (e) => {
  settings.showDate = e.target.checked;
  applySettings();
  saveSettings();
});

ontopToggle.addEventListener("change", async (e) => {
  settings.alwaysOnTop = e.target.checked;
  await appWindow.setAlwaysOnTop(settings.alwaysOnTop);
  saveSettings();
});

themeToggle.addEventListener("change", (e) => {
  settings.lightMode = e.target.checked;
  applySettings();
  saveSettings();
});

// ── Clock update ──
function updateClock() {
  const now = new Date();

  let hours = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();
  let ampm = "";

  if (!settings.format24) {
    ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;
  }

  const h = String(hours).padStart(2, "0");
  const m = String(minutes).padStart(2, "0");
  const s = String(seconds).padStart(2, "0");

  timeEl.textContent = settings.showSeconds ? `${h}:${m}:${s}` : `${h}:${m}`;

  if (!settings.format24) {
    ampmEl.textContent = ampm;
    ampmEl.classList.remove("hidden");
  } else {
    ampmEl.classList.add("hidden");
  }

  const options = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  dateEl.textContent = now.toLocaleDateString(undefined, options);
}

// ── Apply settings to DOM ──
function applySettings() {
  document.documentElement.style.setProperty("--clock-color", settings.color);
  document.documentElement.style.setProperty("--font-clock", settings.font);
  document.documentElement.classList.toggle("light", settings.lightMode);
  timeEl.style.fontFamily = settings.font;
  ampmEl.style.fontFamily = settings.font;

  fontSelect.value = settings.font;
  colorPicker.value = settings.color;
  formatToggle.checked = settings.format24;
  secondsToggle.checked = settings.showSeconds;
  dateToggle.checked = settings.showDate;
  ontopToggle.checked = settings.alwaysOnTop;
  themeToggle.checked = settings.lightMode;

  dateEl.classList.toggle("hidden", !settings.showDate);

  updateClock();
}

// ── Persistence ──
function loadSettings() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return { ...defaults, ...JSON.parse(stored) };
    }
  } catch {
    // ignore
  }
  return { ...defaults };
}

function saveSettings() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

// ── Window position persistence ──
const POS_KEY = "klok-window-pos";

async function saveWindowPosition() {
  try {
    const pos = await appWindow.outerPosition();
    const size = await appWindow.outerSize();
    localStorage.setItem(POS_KEY, JSON.stringify({
      x: pos.x, y: pos.y,
      width: size.width, height: size.height,
    }));
  } catch {
    // ignore
  }
}

async function restoreWindowPosition() {
  try {
    const stored = localStorage.getItem(POS_KEY);
    if (stored) {
      const { x, y } = JSON.parse(stored);
      await appWindow.setPosition(new LogicalPosition(x, y));
    }
  } catch {
    // ignore
  }
}

// Periodically save position so it persists even on unexpected close
setInterval(saveWindowPosition, 5000);

// ── Init ──
async function init() {
  await restoreWindowPosition();
  applySettings();
  await appWindow.setAlwaysOnTop(settings.alwaysOnTop);

  // Update clock every second
  updateClock();
  setInterval(updateClock, 1000);
}

init();
