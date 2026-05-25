const SPEEDS = [1, 1.25, 1.5];
const STORAGE_KEY = 'ytSpeedChips';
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

// --- Global default picker ---
function renderGlobalPicker(current) {
  document.querySelectorAll('#globalPicker .speed-btn').forEach((btn) => {
    const isActive = parseFloat(btn.dataset.speed) === current;
    btn.classList.toggle('is-active', isActive);
  });
}

document.querySelectorAll('#globalPicker .speed-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const speed = parseFloat(btn.dataset.speed);
    saveSettings({ globalDefault: speed }).then(() => renderGlobalPicker(speed));
  });
});

// --- Toggles ---
function wire(id, key) {
  const el = document.getElementById(id);
  el.addEventListener('change', () => saveSettings({ [key]: el.checked }));
  return el;
}

const saveOnClickEl = wire('saveOnClick', 'saveOnClick');
const saveOnNativeEl = wire('saveOnNativeChange', 'saveOnNativeChange');

// --- Channel overrides list ---
function renderChannelList(channels) {
  const list = document.getElementById('channelList');
  const empty = document.getElementById('emptyState');

  // Remove existing rows (keep the empty state node)
  list.querySelectorAll('.channel-row').forEach((r) => r.remove());

  const handles = Object.keys(channels);
  empty.style.display = handles.length ? 'none' : '';

  handles.forEach((handle) => {
    const speed = channels[handle];
    const row = document.createElement('div');
    row.className = 'channel-row';
    row.dataset.handle = handle;

    const label = document.createElement('span');
    label.className = 'channel-handle';
    label.textContent = handle;

    const picker = document.createElement('div');
    picker.className = 'channel-speed-picker';

    SPEEDS.forEach((s) => {
      const btn = document.createElement('button');
      btn.className = 'channel-speed-btn' + (s === speed ? ' is-active' : '');
      btn.dataset.speed = s;
      btn.textContent = s + 'x';
      btn.addEventListener('click', () => {
        getSettings().then((settings) => {
          const updated = Object.assign({}, settings.channels, { [handle]: s });
          saveSettings({ channels: updated }).then(() => {
            picker.querySelectorAll('.channel-speed-btn').forEach((b) => {
              b.classList.toggle('is-active', parseFloat(b.dataset.speed) === s);
            });
          });
        });
      });
      picker.appendChild(btn);
    });

    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove-btn';
    removeBtn.textContent = '×';
    removeBtn.setAttribute('title', 'Remove override for ' + handle);
    removeBtn.addEventListener('click', () => {
      getSettings().then((settings) => {
        const updated = Object.assign({}, settings.channels);
        delete updated[handle];
        saveSettings({ channels: updated }).then(() => renderChannelList(updated));
      });
    });

    row.appendChild(label);
    row.appendChild(picker);
    row.appendChild(removeBtn);
    list.appendChild(row);
  });
}

// --- Initial render ---
getSettings().then((s) => {
  renderGlobalPicker(s.globalDefault);
  saveOnClickEl.checked = s.saveOnClick;
  saveOnNativeEl.checked = s.saveOnNativeChange;
  renderChannelList(s.channels);
});

// Live-update if another tab changes storage
chrome.storage.onChanged.addListener((changes) => {
  if (!changes[STORAGE_KEY]) return;
  const s = Object.assign({}, DEFAULT_SETTINGS, changes[STORAGE_KEY].newValue || {});
  renderGlobalPicker(s.globalDefault);
  saveOnClickEl.checked = s.saveOnClick;
  saveOnNativeEl.checked = s.saveOnNativeChange;
  renderChannelList(s.channels);
});
