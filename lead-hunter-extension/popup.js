const TEXT = ['agency', 'web', 'name', 'email', 'phone', 'wa'];
const CHECK = ['showWarm', 'numInComment', 'autoAi'];
const DEF = { agency: 'Support Edge Solutions', web: 'supportedgesolutions.com', name: '', email: '', phone: '', wa: '', showWarm: true, numInComment: true, autoAi: true, aiOn: false };
const $ = id => document.getElementById(id);
chrome.storage.sync.get(DEF, s => {
  TEXT.forEach(k => ($(k).value = s[k]));
  CHECK.forEach(k => ($(k).checked = s[k]));
});
chrome.storage.local.get({ apiKey: '', model: 'claude-haiku-5-5' }, l => { $('apiKey').value = l.apiKey; $('model').value = l.model; });
$('save').addEventListener('click', () => {
  const key = $('apiKey').value.trim();
  const s = { aiOn: !!key };
  TEXT.forEach(k => (s[k] = $(k).value.trim()));
  CHECK.forEach(k => (s[k] = $(k).checked));
  chrome.storage.local.set({ apiKey: key, model: $('model').value }, () => {
    chrome.storage.sync.set(s, () => { $('ok').textContent = key ? 'Saved. AI is on.' : 'Saved. AI is off (no API key).'; });
  });
});
