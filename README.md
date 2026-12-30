# Tatelinfest 2027

The Tatelinfest wedding website, rebuilt as a plain static site from the original Wix site, styled with the Tatelinfest design system. No build step: just HTML, CSS and a little JavaScript.

```
index.html                 About Tatelinfest 2027
rsvp.html                  Get your tickets (RSVP), with the RSVP form
useful-information.html    Useful information
lineup.html                Line-up (order of the day)
news.html                  Latest news (the front page)
news-*.html                one page per news story
css/news.css               styles for the news pages
css/styles.css             design tokens + all styles
js/config.js               where the RSVP form sends answers (paste your URL here)
js/rsvp.js                 the RSVP form's behaviour
js/queue.js                the pretend ticket queue (status lines and length at the top)
apps-script/Code.gs        saves RSVPs into the "Tatelin fest 2027" Google Sheet
fonts/, images/            Horizon Bold, Bugaki, and the site's images and blob shapes
```

## Preview it on your computer

From this folder, run `python3 -m http.server` and open http://localhost:8000. (Opening the HTML files directly by double-clicking won't load the fonts.)

## Connect the RSVP form to the spreadsheet

The form saves RSVPs in a new **RSVPs** tab of the "Tatelin fest 2027" spreadsheet, created on the first RSVP. Each RSVP can book up to 6 ticket holders, and **each ticket holder gets their own row**, so you can count heads and filter dietary requirements directly. Columns: Submitted at, First name, Last name (matching the Guest list tab), Coming?, Ticket holder (e.g. "2 of 3"), Booked by, Email address (the booker's), Dietary requirements, Song request, Agreed to T&Cs, Message for us.

1. Open the spreadsheet, then **Extensions → Apps Script**.
2. Delete what's in `Code.gs`, paste in everything from `apps-script/Code.gs`, and **save** (the disk icon, or Ctrl/Cmd+S). Deploying before saving publishes an empty script.
3. **Deploy → New deployment**, choose type **Web app**, set *Execute as* **Me** and *Who has access* **Anyone**, then **Deploy**. Approve the permissions it asks for: it needs your spreadsheet, and Gmail for the confirmation emails.
4. Copy the **Web app URL** (it ends in `/exec`) into `js/config.js`:
   ```js
   window.TATELINFEST_RSVP_ENDPOINT = 'https://script.google.com/macros/s/…/exec';
   ```
5. Send yourself a test RSVP, check the row appears, then delete it.

In `Code.gs` you can switch off the guest confirmation email (`SEND_CONFIRMATION_EMAIL = false`) or the email to you on each RSVP (`NOTIFY_EMAIL = ''`). If you change `Code.gs` later, paste and save it, then use **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy**, so the URL stays the same. Until you do this, the live form keeps running the old version.

Guests never get access to the spreadsheet: the script writes on your behalf, and the web address only accepts new RSVPs.

## Publish with GitHub Pages (free)

1. Push this folder to a GitHub repository.
2. In the repository: **Settings → Pages → Build and deployment → Deploy from a branch**, then pick `main` and `/ (root)`.
3. The site will be live at `https://<your-username>.github.io/<repo-name>/` within a minute or two. To use your own domain (e.g. tatelinfest.com), add it under **Custom domain** on the same page.

## The ticket queue

The first page someone opens in a visit shows a pretend ticket queue for about 10 seconds, then takes them to the About page. It shows once per visit; closing the browser resets it. To change the status lines or how long it lasts, edit the top of `js/queue.js`.

## Latest news

- **Fill a photo gap:** put the photo in `images/`, then search the news pages for `PHOTO GAP` and swap `<div class="photo photo--gap"></div>` for `<img class="photo" src="images/your-photo.jpg" alt="What's in the photo">`. Each story's photo appears twice: on `news.html` and on its own page.
- **Second charity:** in `news-gifts.html`, search for `ADD:`.
- **Add a story:** copy a `news-*.html` page, change the words, then copy an `<article class="news-card">` in `news.html` and link it. Add it to the "More news" lists too.

## Notes

- Colours and type come from the Tatelinfest design system. Useful information and the RSVP details sit in green boxes with a bright frame (`.box`, `.box--lilac`, `.box--tomato` in `css/styles.css`). Text on mustard and lilac is festival green (#097d4c); text on tomato is white.
- Fonts: Horizon Bold (Fontense) and Bugaki (Kulokale Studio) are the files from the Wix site. Bugaki is licensed for personal use, which covers a wedding site.
- The hotel map on the Useful information page is a Google Maps embed searching for hotels near The Depot.
