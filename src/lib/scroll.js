export function scrollToSection(selector) {
  const el = document.querySelector(selector)
  if (!el) return
  if (window.__lenis) window.__lenis.scrollTo(el)
  else el.scrollIntoView()
}
