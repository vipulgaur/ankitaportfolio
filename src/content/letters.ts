// The ten notes in the jar. Both ways in (the tote bag and The Ankita Lore
// folder) read this one list; a note's id is its number in her document.
export const LETTERS: { id: number; text: string }[] = [
  'I’m very emotionally attached to my camera roll.',
  'I won’t judge you if you like ketchup on your maggi',
  'I don’t trust people who think santa isn’t real',
  'If I laugh at your jokes, don’t get too excited. I laugh at everything.',
  'I’ll say I’m leaving in 5 minutes. I mean 45.',
  'I’m the friend who will convince you that you don’t need that purchase.',
  'I DO NOT share my fries. GO AWAY',
  'If you don’t hire me, I’ll need a day to emotionally process it',
  'If you get my random bollywood references, I’ll cherish you for life.',
  'Biggest Polyester hater. Biggest Patriarchy hater. Very consistent with my dislikes.',
].map((text, i) => ({ id: i + 1, text }))
