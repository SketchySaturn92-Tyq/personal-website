// Ultra-lightweight (~1.5 KB gzipped) entry bootstrapper:
// Immediately starts BOTH engine module imports AND byte-tracked 2K planetary
// WebP texture preloading at t = 0ms so planets get maximum head start!

let bootChunksDone = 0
const totalBootChunks = 6
const onBootChunk = () => {
  bootChunksDone += 1
  window.__SPACE_BOOT__?.setChunkRatio?.(bootChunksDone / totalBootChunks)
}

Promise.all([
  import('./RealisticCosmos.js').then((m) => {
    onBootChunk()
    m.preloadPlanetTextures?.((ratio) => {
      window.__SPACE_BOOT__?.setTextureRatio?.(ratio)
    })
    return m
  }),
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
  Promise.all([import('./PlanetPages.jsx'), import('./BlackHoleShaderStage.jsx')])
    .catch(() => {})
    .then(onBootChunk),
]).then(([, , ReactMod, ReactDOMClient, AppMod]) => {
  const { StrictMode, createElement } = ReactMod
  const { createRoot } = ReactDOMClient
  const App = AppMod.default
  const rootEl = document.getElementById('root')
  if (rootEl) {
    createRoot(rootEl).render(createElement(StrictMode, null, createElement(App)))
  }
})
