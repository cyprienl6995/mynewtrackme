export const THEMES = {
  LIGHT: 'corporate',
  DARK: 'halloween',
}

export function getSystemTheme() {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return THEMES.LIGHT
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? THEMES.DARK
    : THEMES.LIGHT
}

export function applyTheme(theme) {
  const html = document.documentElement
  if (!html) return

  html.setAttribute('data-theme', theme)

  const metaThemeColor = document.querySelector('meta[name="theme-color"]')
  if (metaThemeColor) {
    const color = theme === THEMES.DARK ? '#3f0e41' : '#3b82f6'
    metaThemeColor.setAttribute('content', color)
  }
}

export function initTheme() {
  const stored = localStorage.getItem('trackme-theme')
  const theme = stored || getSystemTheme()
  applyTheme(theme)

  if (typeof window !== 'undefined' && window.matchMedia) {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

    const handler = (event) => {
      if (localStorage.getItem('trackme-theme')) {
        return
      }
      applyTheme(event.matches ? THEMES.DARK : THEMES.LIGHT)
    }

    mediaQuery.addEventListener('change', handler)

    return () => {
      mediaQuery.removeEventListener('change', handler)
    }
  }
}

export function setTheme(theme) {
  localStorage.setItem('trackme-theme', theme)
  applyTheme(theme)
}

export function resetToSystem() {
  localStorage.removeItem('trackme-theme')
  applyTheme(getSystemTheme())
}

export function getCurrentTheme() {
  return document.documentElement?.getAttribute('data-theme') || THEMES.LIGHT
}
