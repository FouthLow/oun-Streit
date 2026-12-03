(() => {

console.log("[AutoSkip] Aktif di:", location.href);

  const DEFAULT_SETTINGS = {
    enabled: true,
    delaySeconds: 0
  };

  const SKIP_SELECTORS = [
    "[id^='skip-button:']",
    "button.ytp-skip-ad-button",
    ".ytp-skip-ad-button",
    ".ytp-ad-skip-button",
    ".ytp-ad-skip-button-modern",
    "button.ytp-ad-skip-button-slot",
    ".ytmusic-skip-ad-renderer button",
    ".ytmusic-skip-ad-renderer tp-yt-paper-button",
    "ytmusic-player-bar .skip-ad-button",
    "button[aria-label*='Skip' i]",
    "button[aria-label*='Lewati' i]"
  ];

  const AD_INDICATORS = [
    ".ad-showing",
    ".ytp-ad-player-overlay",
    ".ytp-ad-player-overlay-layout",
    ".ytp-ad-skip-button-container",
    ".ytmusic-skip-ad-renderer",
    "ytmusic-player-bar .ad-badge",
    "[class*='ad-showing']",
    "[class*='skip-ad']"
  ];

  let settings = { ...DEFAULT_SETTINGS };
  let adStartedAtMs = null;
  let lastClickMs = 0;

  chrome.storage.local.get(DEFAULT_SETTINGS, (loaded) => {
    settings = { ...DEFAULT_SETTINGS, ...loaded };
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local") return;
    if (changes.enabled) {
      settings.enabled = Boolean(changes.enabled.newValue);
    }
    if (changes.delaySeconds) {
      settings.delaySeconds = Number(changes.delaySeconds.newValue) || 0;
    }
  });

  function isElementVisible(el) {
    if (!el) return false;

    let current = el;
    while (current && current !== document.documentElement) {
      const style = window.getComputedStyle(current);
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        Number(style.opacity) === 0
      ) {
        return false;
      }
      current = current.parentElement;
    }

    const rect = el.getBoundingClientRect();
    return rect.width > 5 && rect.height > 5;
  }

  function isSkipButtonReady(el) {
    if (!el || el.disabled || !isElementVisible(el)) return false;

    // Pastikan bukan tombol "Daftar" / info / iklan lain
    const text = (el.innerText || el.textContent || "").trim().toLowerCase();
    const aria = (el.getAttribute("aria-label") || "").trim().toLowerCase();
    const combined = `${text} ${aria}`;

    // Jika ada teks hitungan mundur seperti "Lewati dalam 5" atau "Skip in 5", tunggu sampai hilang
    if (/\d+/.test(text) && (combined.includes("lew") || combined.includes("skip"))) {
      return false;
    }

    return true;
  }

  function findSkipButton() {
    for (const selector of SKIP_SELECTORS) {
      const candidates = Array.from(document.querySelectorAll(selector));
      for (const btn of candidates) {
        if (isSkipButtonReady(btn)) {
          return btn;
        }
      }
    }
    return null;
  }

  function isAdPlaying() {
    for (const selector of AD_INDICATORS) {
      const el = document.querySelector(selector);
      if (el && isElementVisible(el)) {
        return true;
      }
    }
    return Boolean(findSkipButton());
  }

  function fireClickSequence(target) {
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const clientX = rect.left + rect.width / 2;
    const clientY = rect.top + rect.height / 2;

    const eventInit = {
      bubbles: true,
      cancelable: true,
      view: window,
      clientX,
      clientY,
      button: 0,
      buttons: 1
    };

    try {
      target.focus({ preventScroll: true });
    } catch (_) {}

    target.dispatchEvent(new PointerEvent("pointerdown", { ...eventInit, pointerId: 1, pointerType: "mouse" }));
    target.dispatchEvent(new MouseEvent("mousedown", eventInit));
    target.dispatchEvent(new PointerEvent("pointerup", { ...eventInit, pointerId: 1, pointerType: "mouse", buttons: 0 }));
    target.dispatchEvent(new MouseEvent("mouseup", { ...eventInit, buttons: 0 }));
    target.click();
  }

  function triggerSkip(btn) {
    const now = Date.now();
    if (now - lastClickMs < 1000) return;
    if (!isSkipButtonReady(btn)) return;

    lastClickMs = now;
    adStartedAtMs = null;

    // Klik pada elemen teks/ikon di dalam tombol jika ada, lalu klik tombol utamanya
    const innerTarget = btn.querySelector(".ytp-skip-ad-button__text") || btn;
    fireClickSequence(innerTarget);
    if (innerTarget !== btn) {
      fireClickSequence(btn);
    }
  }

  function evaluateAdSkip() {
    if (!settings.enabled) {
      adStartedAtMs = null;
      return;
    }

    const adNow = isAdPlaying();
    const skipBtn = findSkipButton();
    const now = Date.now();

    if (!adNow && !skipBtn) {
      adStartedAtMs = null;
      return;
    }

    if (adStartedAtMs === null) {
      adStartedAtMs = now;
    }

    const elapsedSeconds = (now - adStartedAtMs) / 1000;
    const delayReached = elapsedSeconds >= settings.delaySeconds;

    if (skipBtn && delayReached) {
      triggerSkip(skipBtn);
    }
  }

  function startObserver() {
    if (!document.body) return;

    const observer = new MutationObserver(() => {
      evaluateAdSkip();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style", "disabled", "aria-hidden"]
    });
  }

  if (document.body) {
    startObserver();
  } else {
    window.addEventListener("DOMContentLoaded", startObserver, { once: true });
  }

  setInterval(evaluateAdSkip, 400);
})();