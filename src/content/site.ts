// Facts, links and templates, word for word from Ankita's documents.

export const EMAIL = 'workwithankitapahwa@gmail.com'

/* The Work, in Numbers */
export const NUMBERS_TITLE = 'The Work, in Numbers'
export type Metric = { value: number; suffix: string; label: string; detail: string }
export const METRICS: Metric[] = [
  { value: 6, suffix: '+', label: 'Years of experience', detail: 'Across content, marketing & brand building' },
  { value: 100, suffix: '+', label: 'Podcasts produced', detail: 'Across formats and industries' },
  { value: 70, suffix: '+', label: 'Interviews hosted', detail: 'Founders, creators & industry voices' },
  { value: 60, suffix: 'M+', label: 'Podcast listens', detail: "Across the shows I've worked on" },
  { value: 100, suffix: '+', label: 'Brand collaborations', detail: 'Campaigns, content & creative partnerships' },
  { value: 14, suffix: 'K+', label: 'Creator community', detail: 'People across my social platforms' },
]

/* Behind the Frames: the pictures carry no captions; these words are for screen readers only */
export const PHOTOS_TITLE = 'Behind the Frames'
export const PHOTOS: { id: string; alt: string }[] = [
  'Ankita peeking out from behind a newspaper page announcing podcast award winners, with her show circled',
  'Ankita talking with a group of people beside open cardboard boxes',
  'Four women on a stage, one of them receiving a certificate',
  'Ankita in a green polo shirt and backpack speaking with two men holding collection buckets at a doorway',
  'Ankita in a red festive jumper sitting cross-legged in front of a decorated Christmas tree',
  'A team photo with balloons, everyone gathered around a cardboard picture frame',
  'Ankita holding up her certificate folder in a garden full of pink flowers',
  'A large graduating class posing in rows under a banyan tree',
  'Ankita presenting to a hall full of seated students',
  'A hand holding a mug in front of a green ReUpyog stand with posters and laptops',
  'Ankita hugging a fluffy white poodle',
  'Ankita holding up a folder outside the arches of the Indian Institute of Management Indore',
  'Two women in red armchairs recording a conversation on the GoaCast set',
  'A cheerful group selfie with event lanyards',
  'Ankita seen from behind, speaking to a room of students',
  'Ankita in a mask, pointing at the ReUpyog logo on her green shirt',
  'Ankita and a friend in a dark green dress, side by side at an event',
  'Four women greeting with folded hands in front of a purple screen',
  'Ankita writing at a desk in a lecture hall behind her name card',
  'Two women making faces for a selfie at the GoaCast set',
  'Ankita on the GoaCast set, looking down at her microphone',
].map((alt, i) => ({ id: String(i + 1).padStart(2, '0'), alt }))

/* The Idea Vault */
export const REELS_TITLE = 'RUN THE TALK'
/** The clip, its poster and its link share one number. */
export const REELS: { id: number; href: string }[] = [
  { id: 1, href: 'https://www.instagram.com/reel/DfMloAFKI5X/?jplx=OW9mMmlrOHp6NGl4' },
  { id: 2, href: 'https://www.instagram.com/reel/DcnoXPZKUF9/?knvt=MWlucGc5NWRmZXpsbw==' },
  { id: 3, href: 'https://www.instagram.com/reel/DaVMZuhKWhR/?evlk=MW9uYmd3d2NscTM5Yg==' },
  { id: 4, href: 'https://www.instagram.com/reel/DXPFr4Kq6vK/?fqnt=MXA4NzhmMWp1cGNncA==' },
  { id: 5, href: 'https://www.instagram.com/reel/DXMJyopqO7T/?dmpr=b3hhaDliYWUwenlt' },
  { id: 6, href: 'https://www.instagram.com/reel/DW4K8l5KzBp/?cnvx=MW1tYWNkczlkOHlpag==' },
]
export const VAULT_TITLE = 'Welcome to My Idea Vault'
export const IDEAS = [
  'What if IKEA made renting furniture the coolest thing ever?',
  'The most sustainable outfit is probably already in your wardrobe.',
  'A repair receipt that tells you how much waste you just avoided.',
  'What if Swiggy made ordering less wasteful, not just faster?',
  'A campaign where the packaging is the billboard. And then disappears.',
  'Can a brand make secondhand feel more exciting than a new drop?',
  'Mamaearth: Less green on the packaging. More green in the process?',
  'Book my show: What happens to all those event banners after the show?',
  'The internet has enough unboxing videos. Where are the re-boxing videos?',
  'Can we make saying "I already own this" a flex?',
  'A sustainability campaign with absolutely no green leaves in the creative',
]

/* Hosting & Interviews */
export type Episode = { title: string; platform: 'YouTube' | 'Spotify'; href: string }
/** Her two podcasts, at the addresses she gave. */
export const SHOWS = {
  thatHitDifferent: 'https://open.spotify.com/show/1Iyndq8YlsMCb36Cuwldb4?si=oZmPBpv-T9qpOeWM0UpdBw&utm_source=copy-link',
  aCircularRevolution: 'https://open.spotify.com/show/3g7HNIYigYOhiPGVf4x5cz?si=t0fGBRIuSviSqiKzg05rDA&utm_source=copy-link',
}
export const EPISODES: Episode[] = [
  { title: 'GoaCast 2024: Internet to Mainstream feat. Prajakta Koli', platform: 'YouTube', href: 'https://www.youtube.com/watch?si=9dts0T_DNH-uVtvJ&v=P0xnqyJRrdc&feature=youtu.be' },
  { title: 'GoaCast 2024: Media by Numbers feat. Shashi Sinha', platform: 'YouTube', href: 'https://www.youtube.com/watch?si=FZAQoQ-qDUtDS1HN&v=L8MZenaYRo0&feature=youtu.be' },
  { title: "GoaCast2024: Emerging trends and opportunities in Nepal's market- feat. Ujaya Shakya.", platform: 'YouTube', href: 'https://www.youtube.com/watch?v=soj8jfdx-5A&list=PLk5Un1NZpGq29UnrYdgB-HeRM-EF4wZKX&index=3' },
  { title: 'GoaCast2024: Insights from Data Revolution feat. Srinivasan Swamy.', platform: 'YouTube', href: 'https://www.youtube.com/watch?v=PT1m_9FYStg&list=PLk5Un1NZpGq29UnrYdgB-HeRM-EF4wZKX&index=4' },
  { title: 'Goacast 2024: Breaking Gender Stereotypes in Marketing with Darshana Shah', platform: 'YouTube', href: 'https://www.youtube.com/watch?v=xU9I60_wLGk&list=PLk5Un1NZpGq29UnrYdgB-HeRM-EF4wZKX&index=6' },
  { title: 'GoaCast 2024: Navigating Transitions- A conversation with with RJ Anmol', platform: 'YouTube', href: 'https://www.youtube.com/watch?v=42o2LCz44zw&list=PLk5Un1NZpGq29UnrYdgB-HeRM-EF4wZKX&index=10' },
  { title: 'GoaCast 2024: Spirit of Resilience feat. Rana Barua', platform: 'YouTube', href: 'https://www.youtube.com/watch?v=ScG9cllP3i4&list=PLk5Un1NZpGq29UnrYdgB-HeRM-EF4wZKX&index=27' },
  // her document gives these two as bare links; the names are the shows' own, and both are in her note
  { title: 'That Hit Different', platform: 'Spotify', href: SHOWS.thatHitDifferent },
  { title: 'A Circular Revolution', platform: 'Spotify', href: SHOWS.aCircularRevolution },
]
/** One place for the whole founder series. */
export const INTERVIEW_SERIES = { name: 'follow.us/startups', href: 'https://www.follow.us/messages/9' }

/* Podcast Production */
export const PODCAST_LINK = 'https://linktr.ee/ankitapahwa'

/* Find me online */
export const CHANNELS: { label: string; handle: string; href: string }[] = [
  { label: 'Instagram', handle: '@ankita.pahwa', href: 'https://www.instagram.com/ankita.pahwa/' },
  { label: 'Instagram', handle: '@ankitareimagines', href: 'https://www.instagram.com/ankitareimagines/' },
  { label: 'LinkedIn', handle: 'linkedin.com/in/ankitapahwa7', href: 'https://www.linkedin.com/in/ankitapahwa7' },
  { label: 'Email', handle: EMAIL, href: `mailto:${EMAIL}` },
  { label: 'Website', handle: 'ankitapahwa.in', href: 'https://ankitapahwa.in' },
]

/* My Resume */
export const RESUME = { href: '/media/resume/Ankita-Pahwa-Resume-2026.pdf', filename: 'Ankita-Pahwa-Resume-2026.pdf' }

/* Work with Ankita */
export const CONTACT_TITLE = 'So, what are we making together?'
export const CONTACT_INTRO = 'Different projects call for different kinds of collaboration. Pick what brings you here.'
export type Template = { id: string; label: string; subject: string; body: string }
/** Her document has no subject lines, so each starts as the option's own name. */
export const TEMPLATES: Template[] = [
  {
    id: 'full-time',
    label: 'Full-time opportunity',
    subject: 'Full-time opportunity',
    body: `Hi Ankita,
I'd love to explore a full-time opportunity with you.
I'm reaching out from [Company Name] about a [Role Title] position. Here's a little about the role and why I think we could be a great fit.
[Add details]
Would love to connect.
[Your Name]`,
  },
  {
    id: 'social-media',
    label: 'Social Media Strategy & Management',
    subject: 'Social Media Strategy & Management',
    body: `Hi Ankita,
I'd love to discuss social media strategy and management for [Brand Name].
We're looking for help with [our goals / current challenges] and would love to explore your approach.
Here's a little about us: [Link]
[Your Name]`,
  },
  {
    id: 'consulting',
    label: 'Book a Consulting/Creative Call',
    subject: 'Book a Consulting/Creative Call',
    body: `Hi Ankita,
I'd love to book a creative consultation with you.
I'm currently working on [brief context] and would love your perspective on [what you'd like help with].
Let me know how we can take this forward.
[Your Name]`,
  },
  {
    id: 'ugc',
    label: 'UGC & Creator Collaborations',
    subject: 'UGC & Creator Collaborations',
    body: `Hi Ankita,
We'd love to collaborate with you on a UGC / creator project for our brand [Brand Name].
Here's a little about the campaign, deliverables and timelines:
[Add brief / link]
Would love to explore this together.
[Your Name]`,
  },
]

/** A mail link that keeps punctuation, ampersands and line breaks intact. */
export const mailtoHref = (subject: string, body: string) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\r?\n/g, '\r\n'))}`
