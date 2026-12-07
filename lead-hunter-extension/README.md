# Lead Hunter for Facebook Groups (Chrome extension)

While you scroll a Facebook group, this extension reads the posts already loaded on the page. Claude AI reads each likely post, decides if the poster is a real client, sums up what they need, and writes a unique public comment and private message. You click **Copy comment** and paste it under the post yourself.

It never clicks, types, comments or messages on Facebook for you. That keeps your account safe.

## Install

1. Download the zip and extract it (right-click → Extract All).
2. In Chrome, open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose the folder that contains `manifest.json`.
4. Click the extension icon and fill in your company name, website, name, email, phone and WhatsApp.
5. For AI: paste your Claude API key (from console.anthropic.com → API keys), pick a model, and click **Save**.

## Use

1. Log in to Facebook as normal and open a group you have joined.
2. Scroll the feed. AI checks each new post. Clients appear in the **Lead Hunter** panel, freelancers and chit-chat are skipped.
3. For each lead: **Show post** jumps to it, **Copy comment** copies the reply, then paste it and post. **Copy DM** copies a private message. **Rewrite with AI** gives a new version. **Done** hides the lead.
4. Emails or phone numbers the poster wrote show in red on the card with their own **Copy** button.

## Notes

- Without an API key the extension still works with built-in reply templates.
- AI costs a small amount per post on your Anthropic account. Haiku is the cheapest model.
- Click "See more" on long posts so AI reads the full text.
- Facebook changes its page layout often. If leads stop showing up, the reading code in `content.js` may need an update.
- Reply to a handful of posts a day and follow each group's rules.
