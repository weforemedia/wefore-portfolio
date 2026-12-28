# How to add or hide reels and motion stories

You only use a Google Sheet. You do not touch the code after the one-time setup.

## One-time setup (done once, by you or with the web designer)

1. Open Google Sheets and make a new sheet. Name the tab **Work**.
2. In row 1, type these five column headings exactly:

   | type | link | client | title | show |
   |---|---|---|---|---|

3. Click **File → Share → Publish to web**.
4. In the first box choose the **Work** tab. In the second box choose **Comma-separated values (.csv)**. Click **Publish** and copy the link it gives you.
5. Open `src/config.ts` in the project and paste that link between the quote marks on the line `WORK_SHEET_CSV`. Save, then rebuild and redeploy the site once.

## Adding a new reel or story (every time, no code)

1. Add a new row at the top of the sheet.
2. In **type**, write `reel` (short vertical video) or `story` (motion story).
3. In **link**, paste the YouTube link (a normal link or a Shorts link both work).
4. In **client**, write the business name. It shows under the reel and joins the client filter.
5. In **title**, write a short name, for example `Dessert reel`. You can leave client and title blank for reels that were already on the site.
6. In **show**, write `yes`. Leave it blank also works.

Google can take a few minutes to publish sheet changes. Refresh the site after about 5 minutes to check. (In the Publish to web box, tick "Automatically republish when changes are made" so this happens by itself.)

## Hiding a reel

Change its **show** cell to `no`. The row stays in the sheet, but it disappears from the site.

## Things to know

- Posters are not in the sheet. They are added by the web designer.
- If the sheet cannot be read (no internet, or the link was removed), the site shows the built-in list instead, so the page never goes empty.
- Do not delete the header row (row 1).

- Once the sheet works, it replaces the built-in reel list, so add the older reels you want to keep as rows too.
- The reels on the old TV are short clips stored in the site. The web designer changes those.

## Reels that show children

Two Robominds reels show children: `2mGsyVlC5YQ` and `lF7nXuMr8UU`. To take both off the whole site, open `src/config.ts`, change `SHOW_REELS_WITH_CHILDREN = true` to `false`, then rebuild.

## Seeing the site on your computer

In this folder run `npm run preview`, then open http://localhost:4173/ . After changing a file, run `npm run build` first.

## Small moving previews

- `public/clips/` holds a 2 to 5 second silent clip for each built-in reel and story, named with its YouTube code. A new reel from the sheet has no clip, so it shows YouTube's still picture. To add one, save `public/clips/<code>.mp4` (360 x 640), add the reel to `videos` in `src/data/work.ts`, add its still as `public/images/reels/<code>.webp`, and rebuild.
- `public/story/` holds the clips for the three full-screen client panels (`src/components/Stories.tsx`).
- The "I run ..." choices are the `businesses` list in `src/data/work.ts`.

## The phone and the line behind it

- The reels on the phone and on the projector are the `channels` list in `src/data/work.ts`.
- The line of cards behind the phone is `ribbonOrder` in the same file: YouTube codes for reels and motion stories, `poster-1` to `poster-10` for posters.
- `public/art/hero-wide.webp` and `hero-phone.webp` are pictures of the 3D scene. They show while it loads, and on devices that cannot run 3D. Take new ones if the first reel changes.
- Scrolling turns the phone round to its cameras. The logo on the back is `public/art/logo-back.webp`; the words beside it are `pitch` in `src/components/Hero.tsx`.
- The six big pictures beside the services are `scene` in `src/components/Services.tsx`. `public/images/cards/site-long.webp` is a picture of this site: take a new one after big changes.
