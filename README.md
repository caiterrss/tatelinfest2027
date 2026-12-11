# Tatelinfest 2027

The Tatelinfest wedding website, rebuilt as a plain static site from the original Wix site, styled with the Tatelinfest design system. No build step: just HTML, CSS and a little JavaScript.

```
index.html                 About Tatelinfest 2027
rsvp.html                  Get your tickets (RSVP), with the RSVP form
useful-information.html    Useful information
css/styles.css             design tokens + all styles
js/config.js               where the RSVP form sends answers (paste your URL here)
js/rsvp.js                 the RSVP form's behaviour
apps-script/Code.gs        saves RSVPs into the "Tatelin fest 2027" Google Sheet
fonts/, images/            Horizon Bold, Bugaki, and the site's images and blob shapes
```

## Preview it on your computer

From this folder, run `python3 -m http.server` and open http://localhost:8000. (Opening the HTML files directly by double-clicking won't load the fonts.)

## Connect the RSVP form to the spreadsheet

The form saves each RSVP as a row in a new **RSVPs** tab of the "Tatelin fest 2027" spreadsheet. The tab is created on the first RSVP, with columns that match the Guest list tab (First name, Last name, Email address), plus Coming?, Also on the invite, Dietary requirements, Song request and Message for us.

1. Open the spreadsheet, then **Extensions → Apps Script**.
2. Delete what's in `Code.gs`, paste in everything from `apps-script/Code.gs`, and save.
3. **Deploy → New deployment**, choose type **Web app**, set *Execute as* **Me** and *Who has access* **Anyone**, then **Deploy**. Approve the permissions it asks for: it needs your spreadsheet, and Gmail for the confirmation emails.
4. Copy the **Web app URL** (it ends in `/exec`) into `js/config.js`:
   ```js
   window.TATELINFEST_RSVP_ENDPOINT = 'https://script.google.com/macros/s/…/exec';
   ```
5. Send yourself a test RSVP, check the row appears, then delete it.

In `Code.gs` you can switch off the guest confirmation email (`SEND_CONFIRMATION_EMAIL = false`) or the email to you on each RSVP (`NOTIFY_EMAIL = ''`). If you change `Code.gs` later, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.

Guests never get access to the spreadsheet: the script writes on your behalf, and the web address only accepts new RSVPs.

## Publish with GitHub Pages (free)

1. Push this folder to a GitHub repository.
2. In the repository: **Settings → Pages → Build and deployment → Deploy from a branch**, then pick `main` and `/ (root)`.
3. The site will be live at `https://<your-username>.github.io/<repo-name>/` within a minute or two. To use your own domain (e.g. tatelinfest.com), add it under **Custom domain** on the same page.

## Notes

- Colours and type come from the Tatelinfest design system. Text on the mustard, lilac and tomato blobs is dark ink rather than the cream used on Wix, because cream on those colours is hard to read (under 2:1 contrast). The ticket button uses ink too; set `--button-ink: var(--green)` in `css/styles.css` to get the Wix look back.
- Fonts: Horizon Bold (Fontense) and Bugaki (Kulokale Studio) are the files from the Wix site. Bugaki is licensed for personal use, which covers a wedding site.
- The hotel map on the Useful information page is a Google Maps embed searching for hotels near The Depot.
