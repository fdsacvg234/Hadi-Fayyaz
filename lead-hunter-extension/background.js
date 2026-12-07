// Sends one post at a time to Claude and returns its verdict and replies. Your API key stays in this browser.
const DEF_SYNC = { agency: 'Support Edge Solutions', web: 'supportedgesolutions.com', name: '', email: '', phone: '', wa: '' };
const DEF_LOCAL = { apiKey: '', model: 'claude-haiku-5-5' };

function buildPrompt(p, s) {
  return `You help ${s.agency || 'Support Edge Solutions'}${s.web ? ' (' + s.web + ')' : ''}, an outsourcing team serving UK and US businesses, find clients in Facebook groups. Services: eBay, Amazon, Etsy, Shopify, Temu, Walmart and TikTok Shop account management; virtual assistants; customer support and call centre; digital marketing; website development.

Read this Facebook group post. Decide if the poster is a potential client (someone who wants to hire or outsource work we offer). A freelancer or agency advertising their own services is NOT a client. A job post hiring staff for work we offer IS a client, because we can supply a managed team.

POST:
"""${p.text}"""

Poster name: ${p.author || 'unknown'}
Group: ${p.group || 'unknown'}
Sender name: ${s.name || 'not given'}
Phone: ${s.phone || 'not given'}
WhatsApp: ${s.wa || 'not given'}
Email: ${s.email || 'not given'}

Return only JSON with these keys:
"is_client": true or false.
"score": 0-10, how likely they are to buy from us soon.
"need": one short line on exactly what they want (platforms, tasks, volume, deadline, budget, location where mentioned). If not a client, say why.
"service": the one service of ours that fits best.
"comment": a public comment of 2-3 sentences in British English. Warm, human and specific: mention one or two real details from their post. No hard sell, no links, no prices, no emojis, no hashtags, no phone numbers. Use their first name if known. Vary the opening; never start with "Hi there" or "This is exactly what we do".
"dm": a private message of 70-120 words. Reflect their needs back, say in 2-3 concrete steps how we would handle it, offer a short call or a small free trial task, then sign off with the sender name, company and website, plus phone, WhatsApp and email where given.
Never invent facts: no client numbers, years in business, reviews, results or guarantees.
If is_client is false, set "comment" and "dm" to "".`;
}

async function ask(p) {
  const s = await chrome.storage.sync.get(DEF_SYNC);
  const l = await chrome.storage.local.get(DEF_LOCAL);
  if (!l.apiKey) throw new Error('Add your Claude API key in the extension settings.');
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': l.apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({ model: l.model || DEF_LOCAL.model, max_tokens: 900, messages: [{ role: 'user', content: buildPrompt(p, s) }] })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (data.error && data.error.message) || 'HTTP ' + res.status;
    if (res.status === 401) throw new Error('API key is not valid. Check it in settings.');
    if (res.status === 429) throw new Error('Too many requests. Wait a minute.');
    throw new Error(msg);
  }
  const text = (data.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
  const json = text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1);
  const out = JSON.parse(json);
  return {
    is_client: !!out.is_client,
    score: Math.max(0, Math.min(10, Number(out.score) || 0)),
    need: String(out.need || ''),
    service: String(out.service || ''),
    comment: String(out.comment || ''),
    dm: String(out.dm || '')
  };
}

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg && msg.type === 'ai') {
    ask(msg.post).then(data => reply({ ok: true, data }), e => reply({ ok: false, error: String(e.message || e) }));
    return true; // answer comes later
  }
});
