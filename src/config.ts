// Edit these in one place.

// WhatsApp number (country code + number, no +). Same number as the brochure QR.
export const WHATSAPP_NUMBER = "919371525982";

// Work list: paste the Google Sheet "publish to web, CSV" link here ONCE (see HOW-TO-UPDATE-WORK.md).
// Leave it empty to show the built-in list. After this is set, edits in the sheet show on the site
// without any rebuild.
export const WORK_SHEET_CSV = "";

// Reels in which children can be recognised (marked "children: true" in src/data/work.ts).
// true  = they can be opened and played. Their stills and previews never show a child.
// false = they disappear from the whole site: the TV, the work list and the sheet.
export const SHOW_REELS_WITH_CHILDREN = true;

export const INSTAGRAM_URL = "https://www.instagram.com/weforeofficial/";
export const YOUTUBE_URL = "https://www.youtube.com/@weforemedia";

export const waLink = (text: string) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
