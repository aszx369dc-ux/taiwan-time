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

applyTheme(state.theme);
updateThemeButtonLabel();
updateFormatButtonLabel();
updateFullscreenButtonLabel();
updateClock();
setInterval(updateClock, 1000);

elements.themeToggle.addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  localStorage.setItem(STORAGE_KEYS.theme, state.theme);
  applyTheme(state.theme);
  updateThemeButtonLabel();
});

elements.formatToggle.addEventListener("click", () => {
  state.hour12 = !state.hour12;
  localStorage.setItem(STORAGE_KEYS.hourFormat, state.hour12 ? "12" : "24");
  updateFormatButtonLabel();
  updateClock();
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

function updateClock() {
  const now = new Date();

  const timeFormatter = new Intl.DateTimeFormat("zh-TW", {
    timeZone: TAIPEI_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: state.hour12,
  });

  const dateFormatter = new Intl.DateTimeFormat("zh-TW", {
    timeZone: TAIPEI_TIMEZONE,
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });

  elements.time.textContent = timeFormatter.format(now);
  elements.date.textContent = dateFormatter.format(now);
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
