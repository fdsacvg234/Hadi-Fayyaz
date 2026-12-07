# Group Lead Hunter

A single-page tool for finding client posts in Facebook groups, scoring them, writing replies and tracking leads.

## Features

- **Check posts:** paste posts copied from groups (put `---` on its own line between posts). Each post is scored as Hot, Warm or Skip, the service it asks for is detected, and freelancers selling their own services are flagged.
- **Replies:** a public comment and a direct message are drafted for every lead, using your company name, website, name and WhatsApp.
- **Find posts & groups:** builds Facebook and Google search links for the services and market (UK, USA, Worldwide) you pick.
- **My leads:** status, notes and follow-up dates, with due follow-ups highlighted, and CSV export.

## Run it

Open `index.html` in any browser. No install or server needed.

To host it free on GitHub Pages: upload `index.html` to a repository, then go to Settings → Pages, choose the `main` branch, and save.

## Notes

- Leads and settings are saved in your browser (localStorage) only. Export to CSV regularly.
- The "Write unique reply with Claude" button only works when the page is opened as a Claude artifact on claude.ai. Anywhere else the button stays hidden, and the built-in reply templates are used.
- The tool does not log in to Facebook or post anything. You paste and send each reply yourself, which keeps your account safe.
