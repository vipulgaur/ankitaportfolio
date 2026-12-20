// Ankita Desktop's folders. Names, punctuation and order are the written list in
// "Landing Page content"; what each one opens is decided in AnkitaDesktop.
export type AppIcon = 'person' | 'bulb' | 'phone' | 'star' | 'chat' | 'heart' | 'mic' | 'page' | 'globe' | 'camera' | 'jar'

export type DesktopApp = { id: string; title: string; icon: AppIcon; tint: 'aqua' | 'lemon' | 'cream' | 'ink' }

export const PROFILE = { name: 'Ankita Pahwa' }

export const DESKTOP_APPS: DesktopApp[] = [
  { id: 'about', title: 'About Ankita', icon: 'person', tint: 'aqua' },
  { id: 'brand', title: 'Brand Thinking', icon: 'bulb', tint: 'lemon' },
  { id: 'social', title: 'Social Media Strategy & Management', icon: 'phone', tint: 'lemon' },
  { id: 'strategy', title: 'Communication & Creative Strategy', icon: 'star', tint: 'aqua' },
  { id: 'hosting', title: 'Hosting & Interviews', icon: 'chat', tint: 'cream' },
  { id: 'creator', title: 'UGC, With Strategy', icon: 'heart', tint: 'aqua' },
  { id: 'podcasts', title: 'Podcast Production', icon: 'mic', tint: 'ink' },
  { id: 'resume', title: 'My Resume', icon: 'page', tint: 'cream' },
  { id: 'online', title: 'Find me online', icon: 'globe', tint: 'aqua' },
  { id: 'roll', title: 'Camera roll', icon: 'camera', tint: 'cream' },
  { id: 'lore', title: 'The Ankita Lore', icon: 'jar', tint: 'lemon' },
]

export const appById = (id: string) => DESKTOP_APPS.find((a) => a.id === id)

/** Ask the desktop to open a folder (from the site's header). */
export const openDesktopApp = (id: string) => window.dispatchEvent(new CustomEvent('desktop:open', { detail: id }))
