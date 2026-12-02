# Jemish & Dakshina — Wedding Invitation Website

A ready-to-host static website for **free GitHub Pages**. No build step, no server code.

## Addresses

| Address | What guests see |
|---|---|
| `/` | Welcome page: *Bride's side or Groom's side?* |
| `/bride/` | Bride's-side invitation (Dakshina & the Asthana family first) |
| `/groom/` | Groom's-side invitation (Jemish & the Mayani family first) |

Add `?lang=hi` or `?lang=gu` to open in Hindi or Gujarati, e.g. `/groom/?lang=gu`.

## Put it online (about 5 minutes)

1. Sign in at **github.com** → **New repository** → name it **`wedding`** → keep it **Public** → **Create repository**.
2. Click **uploading an existing file** and drag in **everything inside this folder**
   (`index.html`, `README.md`, and the `assets`, `bride`, `groom` folders). Click **Commit changes**.
3. **Settings → Pages** → *Source:* **Deploy from a branch** → *Branch:* **main**, folder **/ (root)** → **Save**.
4. After 1–2 minutes your site is live at `https://jemishmayani.github.io/jd-wedding/`.

## Make the WhatsApp preview work (important)

WhatsApp needs the full web address of the preview picture. This package currently uses:

`https://jemishmayani.github.io/jd-wedding`

If that isn't your real address, edit these three files on GitHub (pencil icon) and replace that text
with your real address (for example `https://priya123.github.io/wedding`):
`index.html`, `bride/index.html`, `groom/index.html`.
(Or tell Claude your GitHub username and repository name and it will rebuild the package for you.)

WhatsApp caches previews: if you shared a link before fixing this, add `?v=2` to the end of the link.

## Change the music

Replace `assets/audio/wedding-music.mp3` with any MP3 you have the rights to use (keep the same file name).
The included music is "Intimate Indian Instrumental", made for this wedding in Google Flow Music.

## Good to know

- The site is public: anyone with the link can see it, including the family addresses and phone numbers.
- Text in all three languages lives in `assets/component.js`.
- Invitation cards (image + PDF, per side and language) are in `assets/cards/`.
