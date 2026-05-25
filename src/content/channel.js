function getChannelHandle() {
  // Primary: channel link handle from the watch page (e.g. /@MKBHD)
  const channelLink = document.querySelector(
    'ytd-watch-flexy ytd-channel-name a, ytd-video-owner-renderer a.yt-simple-endpoint'
  );
  if (channelLink) {
    const href = channelLink.getAttribute('href') || '';
    const match = href.match(/\/@([\w.-]+)/);
    if (match) return '@' + match[1];
    // Fall back to /channel/UC... style
    const idMatch = href.match(/\/channel\/(UC[\w-]+)/);
    if (idMatch) return idMatch[1];
  }

  // Fallback: meta tag
  const meta = document.querySelector('meta[itemprop="channelId"]');
  if (meta) return meta.getAttribute('content');

  return null;
}
