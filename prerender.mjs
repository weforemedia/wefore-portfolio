import fs from "node:fs";
const { render } = await import("./.ssr/entry-server.js");
const f = "dist/index.html";
let html = fs.readFileSync(f, "utf8").replace('<div id="root"></div>', () => `<div id="root">${render()}</div>`);
// Put the stylesheet in the page itself: one request fewer before the first paint.
html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/, (_, h) => `<style>${fs.readFileSync("dist" + h, "utf8")}</style>`);
fs.writeFileSync(f, html);
fs.rmSync(".ssr", { recursive: true });
console.log("prerendered", (html.length / 1024).toFixed(0), "KB");
