import { SHOW_REELS_WITH_CHILDREN } from "../config";

// Built-in work list. Used when the Google Sheet is not set or cannot be read.
// The code in each line is the part after "watch?v=" or "shorts/" in the YouTube link.

export type WorkType = "reel" | "story" | "poster";

export interface WorkItem {
  key: string;
  type: WorkType;
  title: string;
  client: string;
  ytId?: string; // reels and stories
  image: string; // small picture in the grid
  full?: string; // posters: the big picture
  ratio?: number; // height / width of the small picture
  clip?: string; // short silent preview
}

interface Video { id: string; type: "reel" | "story"; client: string; title: string; children?: boolean }

const TD = "Tumbledry", TS = "Treat Studio";
export const videos: Video[] = [
  { id: "2mGsyVlC5YQ", type: "reel", client: "Robominds", title: "Robotics classes", children: true },
  { id: "lF7nXuMr8UU", type: "reel", client: "Robominds", title: "Meet the coach", children: true },
  { id: "AUUN9XBbomY", type: "reel", client: TD, title: "No time to do laundry?" },
  { id: "k8oQpPCAg0o", type: "reel", client: TD, title: "How a stain comes out" },
  { id: "R3reWdTUN5w", type: "reel", client: TD, title: "We do everything" },
  { id: "E2x9nOA9aJ8", type: "reel", client: "Komal Electronics", title: "Inside the showroom" },
  { id: "hPR9dWNg5fY", type: "reel", client: "Prajay Builders", title: "A new home tour" },
  { id: "ewwpMy_vgHQ", type: "reel", client: "Platinum Events", title: "Plan your event" },
  { id: "OmSKEzFk1rI", type: "reel", client: "Tekhook", title: "RCS messaging" },
  { id: "RRo91F2oL8k", type: "reel", client: TD, title: "Professional laundry" },
  { id: "K3pbWMIJ6kI", type: "reel", client: TS, title: "Cold coffee" },
  { id: "aYlzD_M2G5k", type: "reel", client: TS, title: "Pizza time" },
  { id: "ZAc8Z8GvWrI", type: "reel", client: TS, title: "Sizzling brownie" },
  { id: "wYK7CSKS0No", type: "reel", client: TS, title: "Order from the desk" },
  { id: "n90V4QBGvYo", type: "reel", client: TS, title: "Mango season" },
  { id: "ovEs2MUNOHM", type: "reel", client: TS, title: "Potato twister game" },
  { id: "kREXc8ugivE", type: "reel", client: TS, title: "Inside the cafe" },
  { id: "l34XZQglpck", type: "reel", client: TS, title: "Brownie, out of the phone" },
  { id: "PWCiQ74lygc", type: "reel", client: TS, title: "Combo offer" },
  { id: "Sd-AEeR6wII", type: "reel", client: TS, title: "The fries line-up" },
  { id: "AQc2poamT2M", type: "reel", client: TS, title: "Mango pull-up" },
  { id: "Gq1hGUvYuVY", type: "reel", client: TS, title: "Mango with cream" },
  { id: "vT_1c9h5PJE", type: "reel", client: TS, title: "Me and you" },
  { id: "s3gJzYhFJhk", type: "reel", client: TS, title: "Evening at the cafe" },
  { id: "4h04aFuogI4", type: "story", client: TS, title: "Potato twister" },
  { id: "9zLl6utV1FM", type: "story", client: TS, title: "Korean fries" },
  { id: "HvS2UGCIDfY", type: "story", client: TS, title: "Mini pancakes" },
  { id: "zbpn4acLlwU", type: "story", client: TS, title: "Nachos" },
  { id: "2UNPsl5BVaM", type: "story", client: TS, title: "Honey chilli potato" },
  { id: "wrjZ9fLaasI", type: "story", client: TS, title: "Garlic potato pops" },
  { id: "qix6kDJsHYM", type: "story", client: TS, title: "Pink pasta" },
  { id: "5kePkrCacPY", type: "story", client: TS, title: "French fries" },
  { id: "aCkIZgEcVKg", type: "story", client: TS, title: "Honey chilli, close up" },
  // CdAM4FyCv0A is left out: it is a second upload of the nachos story.
];

const posters: [number, string, string, number][] = [
  [2, TD, "Christmas offer", 1024 / 819],
  [8, TD, "Pick up and delivery", 1024 / 819],
  [7, "WeFore", "Production poster", 1024 / 819],
  [6, TD, "Independence Day", 1024 / 819],
  [3, TD, "Ganesh Chaturthi", 1024 / 724],
  [4, TS, "Drinks menu", 1024 / 741],
  [5, TS, "Fries menu", 1024 / 744],
  [9, TS, "Honey chilli potato", 1024 / 576],
  [1, TS, "French fries", 1024 / 576],
  [10, TS, "Pink pasta", 1024 / 576],
];

export const knownVideo = (id: string) => videos.find((v) => v.id === id);
export const isHidden = (id: string) => !SHOW_REELS_WITH_CHILDREN && !!knownVideo(id)?.children;
// Our own small pictures for videos we know (never a child's face); YouTube's picture for new ones.
export const videoImage = (id: string) => (knownVideo(id) ? `/images/reels/${id}.webp` : `https://i.ytimg.com/vi/${id}/oardefault.jpg`);

// Short silent previews in public/clips. These have none.
const noClip = ["OmSKEzFk1rI", "AQc2poamT2M", "s3gJzYhFJhk"];
export const videoClip = (id: string) => (knownVideo(id) && !noClip.includes(id) ? `/clips/${id}.mp4` : undefined);

// "I run ..." in the hero: what the visitor picks, and the clip the projector jumps to.
export const businesses: { name: string; clip?: string }[] = [
  { name: "a cafe or restaurant", clip: "coffee" },
  { name: "a laundry", clip: "stain" },
  { name: "an electronics store", clip: "showroom" },
  { name: "coaching classes", clip: "robot" },
  { name: "a construction business", clip: "house" },
  { name: "an event company", clip: "events" },
  { name: "another local business" },
];

// The first tiles under "All": a different business in each, with a poster among the reels.
const lead = ["k8oQpPCAg0o", "E2x9nOA9aJ8", "2mGsyVlC5YQ", "hPR9dWNg5fY", "ewwpMy_vgHQ", "OmSKEzFk1rI", "poster-9", "lF7nXuMr8UU"];
export const leadFirst = (items: WorkItem[]) => [
  ...lead.map((k) => items.find((w) => w.key === k)).filter((w): w is WorkItem => !!w),
  ...items.filter((w) => !lead.includes(w.key)),
];

export const builtInWork: WorkItem[] = [
  ...videos.filter((v) => !isHidden(v.id)).map((v) => ({ key: v.id, type: v.type, title: v.title, client: v.client, ytId: v.id, image: videoImage(v.id), clip: videoClip(v.id) })),
  ...posters.map(([n, client, title, ratio]) => ({ key: `poster-${n}`, type: "poster" as const, title, client, ratio, image: `/images/work/poster-${n}-480.webp`, full: `/images/work/poster-${n}.webp` })),
];

// The curved line behind the phone. Left out: reels without a preview clip.
export const ribbonOrder = [
  "2mGsyVlC5YQ", "qix6kDJsHYM", "AUUN9XBbomY", "poster-8", "E2x9nOA9aJ8", "4h04aFuogI4", "hPR9dWNg5fY", "K3pbWMIJ6kI", "poster-6", "ewwpMy_vgHQ",
  "HvS2UGCIDfY", "k8oQpPCAg0o", "aYlzD_M2G5k", "poster-2", "lF7nXuMr8UU", "9zLl6utV1FM", "RRo91F2oL8k", "OmSKEzFk1rI", "ZAc8Z8GvWrI", "R3reWdTUN5w", "2UNPsl5BVaM", "poster-3",
  "n90V4QBGvYo", "wrjZ9fLaasI", "ovEs2MUNOHM", "kREXc8ugivE", "zbpn4acLlwU", "vT_1c9h5PJE", "poster-9", "l34XZQglpck", "5kePkrCacPY", "Gq1hGUvYuVY",
];

// The phone and the projector: short silent 9:16 clips cut from the reels. Order matters.
const story = (n: string) => ({ src: `/story/${n}.mp4`, still: `/story/${n}.webp` });
const small = (id: string) => ({ src: `/clips/${id}.mp4`, still: `/images/reels/${id}.webp` });
export const channels = [
  { id: "k8oQpPCAg0o", clip: "stain", ...story("td-stain") },
  { id: "E2x9nOA9aJ8", clip: "showroom", ...story("ko-b") },
  { id: "2mGsyVlC5YQ", clip: "robot", ...small("2mGsyVlC5YQ") },
  { id: "hPR9dWNg5fY", clip: "house", ...story("house") },
  { id: "ewwpMy_vgHQ", clip: "events", ...story("events") },
  { id: "lF7nXuMr8UU", clip: "coach", ...small("lF7nXuMr8UU") },
  { id: "AUUN9XBbomY", clip: "salon", ...story("td-visit") },
  { id: "K3pbWMIJ6kI", clip: "coffee", ...story("coffee") },
]
  .filter((c) => !isHidden(c.id))
  .map((c) => ({ ...c, ...knownVideo(c.id)! }));
