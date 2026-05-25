const DEFAULT_SETTINGS = {
  globalDefault: 1,
  channels: {},
  saveOnClick: true,
  saveOnNativeChange: false,
};

function getSettings() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(STORAGE_KEY, (result) => {
      resolve(Object.assign({}, DEFAULT_SETTINGS, result[STORAGE_KEY] || {}));
    });
  });
}

function saveSettings(patch) {
  return getSettings().then((current) => {
    const updated = Object.assign({}, current, patch);
    return new Promise((resolve) => {
      chrome.storage.sync.set({ [STORAGE_KEY]: updated }, resolve);
    });
  });
}

function setGlobalDefault(speed) {
  return saveSettings({ globalDefault: speed });
}

function setChannelSpeed(handle, speed) {
  return getSettings().then((s) => {
    const channels = Object.assign({}, s.channels, { [handle]: speed });
    return saveSettings({ channels });
  });
}

function removeChannelSpeed(handle) {
  return getSettings().then((s) => {
    const channels = Object.assign({}, s.channels);
    delete channels[handle];
    return saveSettings({ channels });
  });
}

function setSaveOnClick(val) {
  return saveSettings({ saveOnClick: val });
}

function setSaveOnNativeChange(val) {
  return saveSettings({ saveOnNativeChange: val });
}
