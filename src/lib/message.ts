// The WhatsApp message, from what the visitor picked on the page.
export const hello = (biz: string) => (biz ? `Hi WeFore, I run ${biz} and I want to start.` : "Hi WeFore, I want to start with my business.");
export const picked = (needs: string[], all: string[]) => (needs.length ? `I need: ${all.filter((n) => needs.includes(n)).join(", ")}.` : "");
