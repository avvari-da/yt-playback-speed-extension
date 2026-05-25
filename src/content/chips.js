const CHIP_CONTAINER_ID = 'ytsc-chips';

function buildChipRow(speeds, activeSpeed, onClick) {
  const row = document.createElement('div');
  row.id = CHIP_CONTAINER_ID;
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', 'Playback speed');

  speeds.forEach((speed) => {
    const btn = document.createElement('button');
    btn.className = 'ytsc-chip' + (speed === activeSpeed ? ' ytsc-chip--active' : '');
    btn.dataset.speed = speed;
    btn.textContent = speed + 'x';
    btn.setAttribute('aria-pressed', String(speed === activeSpeed));
    btn.setAttribute('title', 'Set speed to ' + speed + 'x');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onClick(speed);
    });
    row.appendChild(btn);
  });

  return row;
}

function getControlsTarget() {
  // Inject before the settings (gear) button on the right controls bar
  return document.querySelector('.ytp-right-controls');
}

function mountChips(speeds, activeSpeed, onClick) {
  removeChips();
  const target = getControlsTarget();
  if (!target) return false;

  const row = buildChipRow(speeds, activeSpeed, onClick);
  target.insertBefore(row, target.firstChild);
  return true;
}

function updateChipHighlight(speed) {
  const container = document.getElementById(CHIP_CONTAINER_ID);
  if (!container) return;
  container.querySelectorAll('.ytsc-chip').forEach((btn) => {
    const isActive = parseFloat(btn.dataset.speed) === speed;
    btn.classList.toggle('ytsc-chip--active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });
}

function removeChips() {
  const existing = document.getElementById(CHIP_CONTAINER_ID);
  if (existing) existing.remove();
}

function chipsAreMounted() {
  return !!document.getElementById(CHIP_CONTAINER_ID);
}
