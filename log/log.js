document.addEventListener('DOMContentLoaded', async () => {
  const logList = document.getElementById('logList');
  const entryCount = document.getElementById('entryCount');
  const clearLogBtn = document.getElementById('clearLog');

  const PLATFORM_LABELS = { twitter: 'Twitter/X', instagram: 'Instagram' };

  function formatTime(ts) {
    const d = new Date(ts);
    const now = new Date();
    const diffMs = now - d;
    const diffMin = Math.floor(diffMs / 60000);

    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;

    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;

    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function highlightTerm(text, term) {
    if (!term) return escapeHtml(text);
    const escaped = escapeHtml(text);
    const escapedTerm = escapeHtml(term);
    const regex = new RegExp('(' + escapedTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
    return escaped.replace(regex, '<span class="highlight">$1</span>');
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function renderLog(log) {
    if (!log || log.length === 0) {
      logList.innerHTML = '<div class="empty-state">No content has been blocked yet. Browse Twitter or Instagram to start filtering.</div>';
      entryCount.textContent = '0 entries';
      return;
    }

    entryCount.textContent = `${log.length} ${log.length === 1 ? 'entry' : 'entries'}`;

    logList.innerHTML = log.map(entry => {
      const platformClass = entry.platform === 'twitter' ? 'twitter' : 'instagram';
      const tierClass = entry.tier === 'severe' ? 'severe' : 'moderate';
      const platformName = PLATFORM_LABELS[entry.platform] || entry.platform;

      return `
        <div class="log-entry">
          <div class="log-entry-header">
            <div style="display:flex;gap:6px;align-items:center">
              <span class="log-platform ${platformClass}">${platformName}</span>
              <span class="log-tier ${tierClass}">${entry.tier}</span>
            </div>
            <span class="log-time">${formatTime(entry.timestamp)}</span>
          </div>
          <div class="log-text">${highlightTerm(entry.text, entry.matchedTerm)}</div>
          <div class="log-matched">Flagged: "${escapeHtml(entry.matchedTerm)}"</div>
        </div>
      `;
    }).join('');
  }

  async function loadLog() {
    const data = await chrome.storage.local.get('blockedLog');
    renderLog(data.blockedLog || []);
  }

  clearLogBtn.addEventListener('click', async () => {
    await chrome.storage.local.set({ blockedLog: [] });
    renderLog([]);
  });

  await loadLog();
});
