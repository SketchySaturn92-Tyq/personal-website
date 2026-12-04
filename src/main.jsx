// Ultra-lightweight (~1.5 KB gzipped) entry bootstrapper:
// The user immediately enters the page (#boot-loader is painted by index.html in <2 KB!),
// and ALL heavy engine/3D/UI bundles load dynamically during the 0% -> 100% progress bar.

let bootChunksDone = 0
const totalBootChunks = 6
const onBootChunk = () => {
  bootChunksDone += 1
  const pct = 4 + Math.round((bootChunksDone / totalBootChunks) * 26)
  window.__SPACE_BOOT__?.setProgress?.(pct)
}

Promise.all([
  import('./styles.css').then(onBootChunk),
  import('react').then((m) => {
    onBootChunk()
    return m
  }),
  import('react-dom/client').then((m) => {
    onBootChunk()
    return m
  }),
  import('./App.jsx').then((m) => {
    onBootChunk()
    return m
  }),
  import('./RealisticCosmos.js').then((m) => {
    onBootChunk()
    return m
  }),
  Promise.all([import('./PlanetPages.jsx'), import('./BlackHoleShaderStage.jsx')])
    .catch(() => {})
    .then(onBootChunk),
]).then(([, ReactMod, ReactDOMClient, AppMod]) => {
  const { StrictMode, createElement } = ReactMod
  const { createRoot } = ReactDOMClient
  const App = AppMod.default
  const rootEl = document.getElementById('root')
  if (rootEl) {
    createRoot(rootEl).render(createElement(StrictMode, null, createElement(App)))
  }
})
