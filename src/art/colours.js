// The colours in use right now, for things drawn on a canvas.
const night = matchMedia('(prefers-color-scheme: dark)')

export function readColours() {
  const body = getComputedStyle(document.body)
  const probe = document.createElement('i')
  probe.style.color = 'var(--teal)'
  document.body.append(probe)
  const teal = getComputedStyle(probe).color
  probe.remove()
  const look = document.documentElement.dataset.theme
  return { ink: body.color, paper: body.backgroundColor, teal, dark: look ? look === 'dark' : night.matches }
}

export function onColours(f) {
  const watch = new MutationObserver(f)
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  night.addEventListener('change', f)
  return () => {
    watch.disconnect()
    night.removeEventListener('change', f)
  }
}
