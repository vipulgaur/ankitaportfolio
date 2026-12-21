// The photo viewer loads when a photo is first opened; App fetches it earlier, once
// the browser is quiet, so that first photo opens straight away.
export const loadPhotoViewer = () => import('./PhotoViewer')
