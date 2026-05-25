let videoEl = null;
let rateChangeCallback = null;

function getVideo() {
  return document.querySelector('video.html5-main-video');
}

function isAdPlaying() {
  const player = document.querySelector('.html5-video-player');
  return player && player.classList.contains('ad-showing');
}

function applySpeed(speed) {
  const video = getVideo();
  if (!video || isAdPlaying()) return;
  if (video.playbackRate !== speed) {
    video.playbackRate = speed;
  }
}

function onRateChange(callback) {
  rateChangeCallback = callback;
}

function attachRateListener(video) {
  if (!video) return;
  videoEl = video;
  video.addEventListener('ratechange', () => {
    if (isAdPlaying()) return;
    if (rateChangeCallback) rateChangeCallback(video.playbackRate);
  });
}

// Wait for <video> to appear then call cb with it.
// Re-fires if YouTube replaces the element (SPA navigation).
let videoObserver = null;

function watchForVideo(cb) {
  if (videoObserver) videoObserver.disconnect();

  const existing = getVideo();
  if (existing) {
    cb(existing);
  }

  videoObserver = new MutationObserver(() => {
    const v = getVideo();
    if (v && v !== videoEl) {
      cb(v);
    }
  });

  const container = document.querySelector('#movie_player, ytd-player, #player');
  videoObserver.observe(container || document.body, { childList: true, subtree: true });
}
