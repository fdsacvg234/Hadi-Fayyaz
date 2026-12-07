// Reads the group posts already loaded on the page as you scroll. It never clicks, types or posts on Facebook.
(function () {
  let set = { agency: 'Support Edge Solutions', web: 'supportedgesolutions.com', name: '', email: '', phone: '', wa: '', showWarm: true, numInComment: true, aiOn: false, autoAi: true };
  let done = new Set();
  const found = new Map(); // key -> lead
  let panel, list, countEl, open = true;

  chrome.storage.sync.get(set, s => { set = s; render(); });
  chrome.storage.local.get({ done: [] }, s => { done = new Set(s.done); render(); });
  chrome.storage.onChanged.addListener((ch, area) => {
    if (area !== 'sync') return;
    for (const k in ch) if (k in set) set[k] = ch[k].newValue;
    if (set.aiOn && set.autoAi) found.forEach(l => { if (!l.ai) queue(l); });
    render();
  });

  /* Claude AI: one post at a time */
  const q = [];
  let running = false, aiStopped = '';
  const withNum = c => { const n = set.wa || set.phone; return c && set.numInComment !== false && n && !c.includes(n) ? c + ' WhatsApp/Call: ' + n : c; };
  function queue(l, force) {
    if (!set.aiOn || (aiStopped && !force)) return;
    if (l.ai && !force && l.ai.state !== 'error') return;
    if (force) aiStopped = '';
    l.ai = { state: 'wait' }; l.editC = null;
    if (!q.includes(l)) q.push(l);
    pump();
  }
  function pump() {
    if (running || !q.length) return;
    const l = q.shift(); running = true; l.ai = { state: 'busy' }; render();
    try {
      chrome.runtime.sendMessage({ type: 'ai', post: { text: l.text, author: l.author, group: l.group } }, res => {
        running = false;
        if (chrome.runtime.lastError || !res) l.ai = { state: 'error', msg: 'Extension was reloaded. Refresh this page.' };
        else if (res.ok) l.ai = Object.assign({ state: res.data.is_client ? 'done' : 'notclient' }, res.data);
        else {
          l.ai = { state: 'error', msg: res.error };
          if (/api key|too many|credit|billing/i.test(res.error)) { aiStopped = res.error; q.forEach(x => (x.ai = null)); q.length = 0; }
        }
        render(); setTimeout(pump, 600);
      });
    } catch (e) { running = false; l.ai = { state: 'error', msg: 'Extension was reloaded. Refresh this page.' }; render(); }
  }

  const onGroup = () => location.pathname.startsWith('/groups/');
  const groupName = () => document.title.replace(/^\(\d+\)\s*/, '').replace(/\s*\|\s*Facebook\s*$/i, '').trim();

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function build() {
    panel = el('div'); panel.id = 'lh-panel';
    const head = el('div', 'lh-head');
    const title = el('strong', null, 'Lead Hunter');
    countEl = el('span', 'lh-count', '0');
    const tog = el('button', 'lh-btn lh-ghost', 'Hide');
    tog.addEventListener('click', () => { open = !open; panel.classList.toggle('lh-min', !open); tog.textContent = open ? 'Hide' : 'Show'; });
    head.append(title, countEl, tog);
    const hint = el('p', 'lh-hint', 'Scroll the group. AI reads each post, keeps only clients and writes the reply. You copy and post it.');
    list = el('div', 'lh-list');
    const foot = el('div', 'lh-foot');
    const all = el('button', 'lh-btn', 'Copy all for Claude');
    all.title = 'Paste into the Lead Hunter page on claude.ai and press "Write all replies with Claude"';
    all.addEventListener('click', () => {
      const txt = visible().map(l => l.text).join('\n---\n');
      copy(txt, all, txt ? 'Copied ' + visible().length + ' posts' : 'Nothing to copy');
    });
    const clr = el('button', 'lh-btn lh-ghost', 'Clear done');
    clr.addEventListener('click', () => { done.clear(); chrome.storage.local.set({ done: [] }); render(); });
    foot.append(all, clr);
    panel.append(head, hint, list, foot);
    document.body.appendChild(panel);
  }

  function copy(txt, btn, msg) {
    const old = btn.textContent;
    const ok = () => { btn.textContent = msg || 'Copied'; setTimeout(() => (btn.textContent = old), 1500); };
    navigator.clipboard.writeText(txt).then(ok, () => {
      const t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); ok(); } catch (e) {} t.remove();
    });
  }

  // True when this text sits in a comment, reply, comment box or the author line, not the post body.
  function notBody(d, a) {
    for (let p = d; p && p !== a; p = p.parentElement) {
      if (p.getAttribute('role') === 'article') return true;
      if (p.tagName === 'UL' || p.tagName === 'LI' || p.tagName === 'FORM' || p.tagName === 'A' || /^H[1-6]$/.test(p.tagName)) return true;
      if (p.isContentEditable || p.getAttribute('role') === 'textbox') return true;
      const lab = p.getAttribute('aria-label') || '';
      if (/comment|reply|replies/i.test(lab)) return true;
    }
    return false;
  }

  function postText(a) {
    const msg = a.querySelector('[data-ad-rendering-role="story_message"],[data-ad-comet-preview="message"],[data-ad-preview="message"]');
    const clean = t => t.replace(/…?\s*See more\s*$/i, '').trim();
    if (msg) return clean(msg.innerText);
    const parts = [];
    a.querySelectorAll('div[dir="auto"], span[dir="auto"]').forEach(d => {
      if (notBody(d, a)) return;
      if (d.parentElement && d.parentElement.closest('[dir="auto"]') && a.contains(d.parentElement.closest('[dir="auto"]'))) return; // nested, already counted
      const t = (d.innerText || '').trim();
      if (t && !parts.some(p => p.includes(t))) parts.push(t);
    });
    return clean(parts.join('\n').slice(0, 2000));
  }

  function postAuthor(a, group) {
    const ok = t => t && t.length < 60 && t !== group && !/^(see more|follow|join|like|reply|share)$/i.test(t);
    const pick = list => list.map(x => (x.innerText || '').trim().split('\n')[0]).find(ok);
    return pick([...a.querySelectorAll('a[href*="/user/"]')]) || pick([...a.querySelectorAll('h2 a, h3 a, h4 a, strong a, a strong')]) || '';
  }

  function scan() {
    if (!onGroup()) { if (panel) panel.style.display = 'none'; return; }
    if (!panel) build();
    panel.style.display = '';
    const posts = new Set();
    document.querySelectorAll('[role="feed"] > div, [role="article"]').forEach(a => {
      if (a.matches('[role="article"]') && a.parentElement && a.parentElement.closest('[role="article"]')) return;
      posts.add(a);
    });
    let changed = false;
    posts.forEach(a => {
      const text = postText(a);
      if (text.length < 25) return;
      const link = [...a.querySelectorAll('a[href]')].map(x => x.href).find(h => /\/(posts|permalink)\/|story_fbid|multi_permalinks/.test(h)) || '';
      const author = postAuthor(a, groupName());
      const key = link ? link.split('?')[0] : author + '|' + text.slice(0, 60);
      const prev = found.get(key);
      if (prev && prev.text.length >= text.length) { prev.node = a; return; }
      const r = LH.analyse(text);
      const aiMaybe = set.aiOn && !r.ng.length && (r.it.length || r.svc); // let AI judge borderline posts
      if (r.lvl === 'cold' && !aiMaybe) { found.delete(key); return; }
      const lead = { key, text, link: link.split('&__cft__')[0], author, group: groupName(), r, node: a };
      found.set(key, lead);
      if (set.aiOn && set.autoAi) queue(lead);
      changed = true;
    });
    if (changed) render();
  }

  const score = l => (l.ai && l.ai.state === 'done' ? l.ai.score : l.r.sc);
  const visible = () => [...found.values()].filter(l => !done.has(l.key) && !(l.ai && l.ai.state === 'notclient') && (l.r.lvl === 'hot' || set.showWarm || (l.ai && l.ai.state === 'done'))).sort((x, y) => score(y) - score(x));

  let pending = false;
  function render() {
    if (!panel) return;
    if (panel.contains(document.activeElement) && document.activeElement.tagName === 'TEXTAREA') { pending = true; return; }
    pending = false;
    const items = visible();
    const rej = [...found.values()].filter(l => l.ai && l.ai.state === 'notclient').length;
    countEl.textContent = items.length + ' leads' + (set.aiOn ? ' · AI on' + (rej ? ' · ' + rej + ' skipped' : '') : ' · AI off');
    if (aiStopped) { const w = el('p', 'lh-warn', 'AI stopped: ' + aiStopped); list.textContent = ''; list.append(w); } else list.textContent = '';
    if (!items.length) { list.append(el('p', 'lh-empty', 'No client posts yet. Keep scrolling.')); return; }
    items.forEach(l => {
      const d = LH.drafts(l.r, l.text, l.author, l.group, set);
      const A = l.ai || {};
      if (A.state === 'done') { d.comment = withNum(A.comment) || d.comment; d.dm = A.dm || d.dm; }
      const card = el('div', 'lh-card lh-' + l.r.lvl);
      const top = el('div', 'lh-top');
      const sc = score(l), hot = A.state === 'done' ? sc >= 6 : l.r.lvl === 'hot';
      card.className = 'lh-card ' + (hot ? 'lh-hot' : 'lh-warm');
      top.append(el('span', 'lh-pill', (A.state === 'done' ? 'AI ' : '') + (hot ? 'Hot ' : 'Warm ') + sc + '/10'), el('span', 'lh-who', l.author || 'Unknown poster'));
      const svc = el('div', 'lh-svc', A.state === 'done' && A.service ? A.service : l.r.svc ? l.r.svc.label : 'No clear service');
      const st = el('div', 'lh-ai');
      if (A.state === 'done') st.textContent = 'Need: ' + A.need;
      else if (A.state === 'busy') st.textContent = 'AI is reading this post…';
      else if (A.state === 'wait') st.textContent = 'Waiting for AI…';
      else if (A.state === 'error') st.textContent = 'AI error: ' + A.msg;
      else st.textContent = set.aiOn ? '' : 'Template reply. Add an API key in settings for AI replies.';
      const body = el('div', 'lh-text', l.text.length > 240 ? l.text.slice(0, 240) + '…' : l.text);
      const ct = LH.contacts(l.text);
      let ctRow = null;
      if (ct.length) {
        ctRow = el('div', 'lh-contact');
        ctRow.append(el('span', null, 'Contact in post: ' + ct.join(', ')));
        const cb = el('button', 'lh-btn lh-ghost', 'Copy');
        cb.addEventListener('click', () => copy(ct.join(', '), cb));
        ctRow.append(cb);
      }
      const cm = el('textarea', 'lh-ta'); cm.value = l.editC != null ? l.editC : d.comment; cm.rows = 5;
      cm.addEventListener('input', () => { l.editC = cm.value; });
      cm.addEventListener('blur', () => { if (pending) setTimeout(render, 50); });
      const row = el('div', 'lh-row');
      const b1 = el('button', 'lh-btn', 'Copy comment');
      b1.addEventListener('click', () => copy(cm.value, b1));
      const b2 = el('button', 'lh-btn lh-ghost', 'Copy DM');
      b2.addEventListener('click', () => copy(d.dm, b2));
      const b3 = el('button', 'lh-btn lh-ghost', 'Show post');
      b3.addEventListener('click', () => {
        if (l.node && l.node.isConnected) { l.node.scrollIntoView({ behavior: 'smooth', block: 'center' }); l.node.classList.add('lh-flash'); setTimeout(() => l.node.classList.remove('lh-flash'), 2000); }
        else if (/^https:\/\//.test(l.link)) location.href = l.link;
      });
      const b4 = el('button', 'lh-btn lh-ghost', 'Done');
      b4.addEventListener('click', () => { done.add(l.key); chrome.storage.local.set({ done: [...done].slice(-2000) }); render(); });
      row.append(b1, b2, b3, b4);
      if (set.aiOn && A.state !== 'busy' && A.state !== 'wait') {
        const b5 = el('button', 'lh-btn lh-red', A.state === 'done' ? 'Rewrite with AI' : 'Write with AI');
        b5.addEventListener('click', () => queue(l, true));
        row.append(b5);
      }
      card.append(top, svc, st, body); if (ctRow) card.append(ctRow); card.append(cm, row);
      list.append(card);
    });
  }

  let t;
  new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 1200); }).observe(document.body, { childList: true, subtree: true });
  setInterval(scan, 4000); // also catches page changes inside Facebook
  scan();
})();
