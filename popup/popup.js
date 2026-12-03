const DEFAULT_SETTINGS = {
  enabled: true,
  delaySeconds: 0
};

const enableToggle = document.getElementById("enableToggle");
const statusBadge = document.getElementById("statusBadge");
const delaySection = document.getElementById("delaySection");
const delayDescription = document.getElementById("delayDescription");
const adsenseNote = document.getElementById("adsenseNote");
const chips = Array.from(document.querySelectorAll(".yt-chip"));

function updateUI(settings) {
  const { enabled, delaySeconds } = settings;

  enableToggle.checked = enabled;
  statusBadge.textContent = enabled ? "Aktif" : "Nonaktif";
  statusBadge.classList.toggle("is-off", !enabled);
  delaySection.classList.toggle("disabled", !enabled);

  chips.forEach((chip) => {
    const chipDelay = Number(chip.dataset.delay);
    chip.classList.toggle("active", chipDelay === delaySeconds);
  });

  if (!enabled) {
    delayDescription.textContent = "Fitur sedang dimatikan";
    adsenseNote.textContent = "Iklan berjalan normal.";
    return;
  }

  if (delaySeconds === 0) {
    delayDescription.textContent = "Skip segera saat tombol muncul";
    adsenseNote.textContent = "Mode instan aktif.";
  } else {
    delayDescription.textContent = `Tunggu minimal ${delaySeconds} detik sebelum skip`;
    adsenseNote.textContent = delaySeconds >= 30
      ? "Membantu hitungan tayang iklan kreator."
      : "Tunda parsial sebelum tombol skip diklik.";
  }
}

function saveSettings(partial) {
  chrome.storage.local.get(DEFAULT_SETTINGS, (current) => {
    const next = { ...current, ...partial };
    chrome.storage.local.set(next, () => {
      updateUI(next);
    });
  });
}

enableToggle.addEventListener("change", () => {
  saveSettings({ enabled: enableToggle.checked });
});

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    const delaySeconds = Number(chip.dataset.delay);
    saveSettings({ delaySeconds });
  });
});

chrome.storage.local.get(DEFAULT_SETTINGS, (settings) => {
  updateUI(settings);
});