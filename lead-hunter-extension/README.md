# Lead Hunter for Facebook Groups (Chrome extension)

While you scroll a Facebook group, this extension reads the posts already loaded on the page, picks out people looking to hire (eBay, Amazon, VA, customer support, marketing, web development), and shows them in a side panel with a ready reply. You click **Copy comment**, then paste it under the post yourself.

It never clicks, types, comments or messages on Facebook for you. That keeps your account safe.

## Install

1. Download this folder (or the zip) and unzip it.
2. In Chrome, open `chrome://extensions`.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and choose the `lead-hunter-extension` folder.
5. Pin the extension, click its icon and fill in your company name, website, name, email, phone and WhatsApp. Click **Save**.

## Use

1. Log in to Facebook as normal and open a group you have joined.
2. Scroll the group feed. Client posts appear in the **Lead Hunter** panel on the right, marked Hot or Warm.
3. For each lead: **Show post** jumps to it, **Copy comment** copies the reply, then paste it in the comment box and post. **Copy DM** copies a private message. If the poster wrote an email or phone number, it shows in red on the card with its own **Copy** button. **Done** hides the lead.
4. For replies written fresh by Claude: click **Copy all for Claude**, paste into the Lead Hunter page on claude.ai, and press **Write all replies with Claude**.

## Notes

- Click "See more" on long posts so the extension reads the full text.
- Facebook changes its page layout often. If leads stop showing up, the reading code in `content.js` may need an update.
- Reply to a handful of posts a day and follow each group's rules.
