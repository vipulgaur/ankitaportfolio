/** Name size in % of the cover's width, so the longest word always fits whole. */
export const nameSize = (name: string) => Math.min(19, 84 / (Math.max(...name.split(' ').map((w) => w.length)) * 0.58))
