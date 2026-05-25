// Depends on: constants.js, storage.js, channel.js, speed.js, chips.js
// (all loaded before this file via manifest content_scripts order)

let currentChannel = null;
let currentSpeed = DEFAULT_SPEED;
let chipsMountRetryTimer = null;

function onChipClick(speed) {
  currentSpeed = speed;
  applySpeed(speed);
  updateChipHighlight(speed);

  getSettings().then((s) => {
    if (!s.saveOnClick) return;
    if (currentChannel) {
      setChannelSpeed(currentChannel, speed);
    } else {
      setGlobalDefault(speed);
    }
  });
}

function tryMountChips() {
  clearTimeout(chipsMountRetryTimer);
  if (!mountChips(SPEEDS, currentSpeed, onChipClick)) {
    chipsMountRetryTimer = setTimeout(tryMountChips, 300);
  }
}

async function initForCurrentPage() {
  if (!location.pathname.startsWith('/watch')) {
    removeChips();
    return;
  }

  const settings = await getSettings();
  currentChannel = getChannelHandle();

  // Channel link may not be in the DOM yet on fast navigations — retry once
  if (!currentChannel) {
    await new Promise((r) => setTimeout(r, 800));
    currentChannel = getChannelHandle();
  }

  currentSpeed =
    (currentChannel && settings.channels[currentChannel]) || settings.globalDefault;

  tryMountChips();

  watchForVideo((video) => {
    attachRateListener(video);
    applySpeed(currentSpeed);

    onRateChange((rate) => {
      updateChipHighlight(rate);
      getSettings().then((s) => {
        if (!s.saveOnNativeChange) return;
        const matched = SPEEDS.find((sp) => Math.abs(sp - rate) < 0.001);
        if (!matched) return;
        if (currentChannel) {
          setChannelSpeed(currentChannel, matched);
        } else {
          setGlobalDefault(matched);
        }
      });
    });
  });
}

// Re-mount chips when YouTube re-renders the controls bar (theater, fullscreen, etc.)
const controlsObserver = new MutationObserver(() => {
  if (location.pathname.startsWith('/watch') && !chipsAreMounted()) {
    tryMountChips();
  }
});
controlsObserver.observe(document.body, { childList: true, subtree: true });

// Sync chip highlight and speed when storage changes in another tab
chrome.storage.onChanged.addListener((changes) => {
  if (!changes[STORAGE_KEY]) return;
  const updated = Object.assign(
    { globalDefault: DEFAULT_SPEED, channels: {} },
    changes[STORAGE_KEY].newValue || {}
  );
  const newSpeed =
    (currentChannel && updated.channels[currentChannel]) || updated.globalDefault;
  if (Math.abs(newSpeed - currentSpeed) > 0.001) {
    currentSpeed = newSpeed;
    applySpeed(currentSpeed);
    updateChipHighlight(currentSpeed);
  }
});

// Boot
initForCurrentPage();
window.addEventListener('yt-navigate-finish', () => initForCurrentPage());
