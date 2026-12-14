// Ultra-lightweight entry bootstrapper:
// Immediately mounts React + OpeningMotion while streaming 2K planetary WebP
// textures in parallel in the background (zero blocking on secondary route chunks!).

let bootChunksDone = 0
const totalBootChunks = 5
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
]).then(([, , ReactMod, ReactDOMClient, AppMod]) => {
  const { StrictMode, createElement } = ReactMod
  const { createRoot } = ReactDOMClient
  const App = AppMod.default
  const rootEl = document.getElementById('root')
  if (rootEl) {
    createRoot(rootEl).render(createElement(StrictMode, null, createElement(App)))
  }
})
