// Scoring rules and reply templates, shared by the panel.
var LH = (function () {
  const SVC = [
    { id: 'ebay', label: 'eBay account management', kw: ['ebay', 'ebay store', 'ebay listings', 'ebay account'], pitch: 'manage eBay stores end to end: listings, orders, buyer messages and account health' },
    { id: 'amazon', label: 'Amazon account management', kw: ['amazon', 'fba', 'fbm', 'seller central', 'amazon ppc'], pitch: 'run Amazon Seller Central accounts: listings, PPC, inventory and case handling' },
    { id: 'stores', label: 'Etsy / Shopify / TikTok Shop', kw: ['etsy', 'shopify', 'tiktok shop', 'walmart', 'woocommerce', 'online store'], pitch: 'manage Etsy, Shopify and TikTok Shop stores, from product uploads to order handling' },
    { id: 'va', label: 'Virtual assistant', kw: ['virtual assistant', 'va', 'admin', 'assistant', 'data entry', 'product listing', 'inbox', 'email management'], pitch: 'provide trained virtual assistants for admin, data entry, product listing and inbox management' },
    { id: 'support', label: 'Customer support / call centre', kw: ['customer service', 'customer support', 'call centre', 'call center', 'live chat', 'answer calls', 'answering calls', 'receptionist', 'telesales', 'outbound', 'inbound', 'lead generation', 'appointment setting'], pitch: 'provide customer support in your business hours: calls, live chat, email and outbound campaigns' },
    { id: 'mkt', label: 'Digital marketing', kw: ['social media', 'marketing', 'facebook ads', 'meta ads', 'google ads', 'seo', 'instagram', 'social media manager'], pitch: 'handle social media, paid ads and SEO with a dedicated team' },
    { id: 'dev', label: 'Website / app development', kw: ['website', 'web developer', 'web designer', 'developer', 'wordpress', 'landing page', 'app developer'], pitch: 'build and maintain websites, online stores and web apps' }
  ];
  const INTENT = ['looking for', 'need someone', 'need a', 'need an', 'need help', 'needed', 'hiring', 'iso', 'in search of', 'recommend', 'recommendations', 'can anyone', 'anyone know', 'does anyone', 'who can', 'seeking', 'want someone', 'require', 'urgent', 'asap', 'budget', 'quote', 'quotes', 'dm me', 'pm me', 'inbox me', 'outsource', 'struggling with'];
  const MARKET = ['uk', '£', 'london', 'manchester', 'birmingham', 'usa', 'us based', '$', 'united kingdom'];
  const NEG = ["i am a va", "i'm a va", "im a va", 'offering', 'available for work', 'available for hire', 'hire me', 'my services', 'we provide', 'we offer', 'i can help you', 'open for projects', 'looking for work', 'looking for a job', 'looking for clients', 'dm for services', 'years of experience as'];

  const rx = w => new RegExp('(^|[^a-z0-9])' + w.replace(/[.*+?^${}()|[\]\\£$]/g, '\\$&') + '($|[^a-z0-9])', 'i');
  const hits = (t, list) => list.filter(w => rx(w).test(t));
  const hash = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };

  function analyse(text) {
    const t = text.toLowerCase(), it = hits(t, INTENT), mk = hits(t, MARKET), ng = hits(t, NEG);
    let svc = null, bh = [];
    SVC.forEach(s => { const h = hits(t, s.kw); if (h.length > bh.length) { svc = s; bh = h; } });
    let sc = Math.min(it.length, 3) * 2 + Math.min(bh.length, 2) * 2 + (mk.length ? 1 : 0) + (/\?/.test(t) ? 1 : 0) - ng.length * 4;
    sc = Math.max(0, Math.min(10, sc));
    const lvl = ng.length ? 'cold' : (sc >= 6 && svc ? 'hot' : sc >= 3 ? 'warm' : 'cold');
    return { sc, lvl, svc, it, ng, urgent: /urgent|asap|this week|today/i.test(t), budget: /budget|£|\$|pay/i.test(t) };
  }

  // Several openings and closings, picked from the post itself, so no two replies read the same.
  function drafts(r, text, author, group, set) {
    const first = (author || '').split(' ')[0] || 'there';
    const ag = set.agency || 'our team';
    const pitch = r.svc ? r.svc.pitch : 'help businesses like yours with day-to-day work';
    const need = r.svc ? r.svc.label.toLowerCase() : 'the help you need';
    const h = hash(text);
    const open = [`Hi ${first}, happy to help with this.`, `Hi ${first}, we can take this off your hands.`, `Hello ${first}, this is right up our street.`, `Hi ${first}, we look after this kind of work every day at ${ag}.`, `Hi ${first}, sounds like something we can sort out for you.`][h % 5];
    const mid = `We ${pitch}.`;
    const extra = r.urgent ? ' We can start this week.' : r.budget ? ' We can work to your budget.' : '';
    const close = ["I'll send you a quick message with details.", "Messaging you now with how we'd handle it.", 'Sending you a short plan by DM.', "I'll drop you a message so we can talk it through."][(h >> 3) % 4];
    const num = set.wa || set.phone;
    const comment = `${open} ${mid}${extra} ${close}` + (set.numInComment !== false && num ? ` WhatsApp/Call: ${num}` : '');
    const sig = [set.name, ag + (set.web ? ' · ' + set.web : ''), set.phone ? 'Phone: ' + set.phone : '', set.wa ? 'WhatsApp: ' + set.wa : '', set.email ? 'Email: ' + set.email : ''].filter(Boolean).join('\n');
    const dmOpen = [`I saw your post${group ? ' in ' + group : ''} about ${need}.`, `Just saw your post${group ? ' in ' + group : ''} asking about ${need}.`, `Following up on your post${group ? ' in ' + group : ''} about ${need}.`][h % 3];
    const dm = `Hi ${first},\n\n${dmOpen} At ${ag} we ${pitch}, mainly for UK and US businesses.${extra}\n\nIf it helps, I can send a short plan for your account and a cost estimate. No obligation.\n\nWould a quick 10-minute call this week work?\n\n${sig}`;
    return { comment, dm };
  }

  // Emails and phone numbers the poster wrote in the post.
  function contacts(text) {
    const em = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || [];
    const ph = (text.match(/(?:\+|00)?\d[\d\s\-().]{7,}\d/g) || []).map(p => p.trim()).filter(p => { const n = p.replace(/\D/g, '').length; return n >= 10 && n <= 15; });
    return [...new Set(em.concat(ph))];
  }

  return { analyse, drafts, contacts };
})();
