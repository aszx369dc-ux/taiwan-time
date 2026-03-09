const STORAGE_KEYS = {
  theme: "taiwan-clock-theme",
  hourFormat: "taiwan-clock-hour-format",
};

const TAIPEI_TIMEZONE = "Asia/Taipei";

const elements = {
  time: document.getElementById("time"),
  date: document.getElementById("date"),
  themeToggle: document.getElementById("themeToggle"),
  formatToggle: document.getElementById("formatToggle"),
  fullscreenToggle: document.getElementById("fullscreenToggle"),
};

const state = {
  theme: loadThemePreference(),
  hour12: loadHourFormatPreference(),
};

const formatters = {
  time: new Intl.DateTimeFormat("zh-TW", {
    timeZone: TAIPEI_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: state.hour12,
  }),
  date: new Intl.DateTimeFormat("zh-TW", {
    timeZone: TAIPEI_TIMEZONE,
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  }),
};

let clockTimerId = null;

applyTheme(state.theme);
updateThemeButtonLabel();
updateFormatButtonLabel();
updateFullscreenButtonLabel();
syncClock();

elements.themeToggle.addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  localStorage.setItem(STORAGE_KEYS.theme, state.theme);
  applyTheme(state.theme);
  updateThemeButtonLabel();
});

elements.formatToggle.addEventListener("click", () => {
  state.hour12 = !state.hour12;
  localStorage.setItem(STORAGE_KEYS.hourFormat, state.hour12 ? "12" : "24");
  formatters.time = createTimeFormatter();
  updateFormatButtonLabel();
  syncClock();
});

elements.fullscreenToggle.addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (error) {
    console.error("Fullscreen toggle failed:", error);
  } finally {
    updateFullscreenButtonLabel();
  }
});

document.addEventListener("fullscreenchange", updateFullscreenButtonLabel);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    syncClock();
  }
});

function updateClock() {
  const now = new Date();
  elements.time.textContent = formatters.time.format(now);
  elements.date.textContent = formatters.date.format(now);
}

function syncClock() {
  window.clearTimeout(clockTimerId);
  updateClock();
  scheduleNextTick();
}

function scheduleNextTick() {
  const now = Date.now();
  const delay = 1000 - (now % 1000) || 1000;
  clockTimerId = window.setTimeout(syncClock, delay);
}

function createTimeFormatter() {
  return new Intl.DateTimeFormat("zh-TW", {
    timeZone: TAIPEI_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: state.hour12,
  });
}

function applyTheme(theme) {
  document.body.dataset.theme = theme;
}

function updateThemeButtonLabel() {
  elements.themeToggle.textContent = state.theme === "dark" ? "淺色模式" : "深色模式";
}

function updateFormatButtonLabel() {
  elements.formatToggle.textContent = state.hour12 ? "12 小時制" : "24 小時制";
}

function updateFullscreenButtonLabel() {
  elements.fullscreenToggle.textContent = document.fullscreenElement ? "退出全螢幕" : "全螢幕";
}

function loadThemePreference() {
  const saved = localStorage.getItem(STORAGE_KEYS.theme);
  if (saved === "light" || saved === "dark") {
    return saved;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function loadHourFormatPreference() {
  const saved = localStorage.getItem(STORAGE_KEYS.hourFormat);
  if (saved === "12") {
    return true;
  }
  if (saved === "24") {
    return false;
  }
  return false;
}
