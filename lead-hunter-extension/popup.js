const DEF = { agency: 'Support Edge Solutions', web: 'supportedgesolutions.com', name: '', email: '', phone: '', wa: '', showWarm: true, numInComment: true };
chrome.storage.sync.get(DEF, s => {
  for (const k of ['agency', 'web', 'name', 'email', 'phone', 'wa']) document.getElementById(k).value = s[k];
  document.getElementById('showWarm').checked = s.showWarm;
  document.getElementById('numInComment').checked = s.numInComment;
});
document.getElementById('save').addEventListener('click', () => {
  const s = { showWarm: document.getElementById('showWarm').checked, numInComment: document.getElementById('numInComment').checked };
  for (const k of ['agency', 'web', 'name', 'email', 'phone', 'wa']) s[k] = document.getElementById(k).value.trim();
  chrome.storage.sync.set(s, () => { document.getElementById('ok').textContent = 'Saved'; });
});
