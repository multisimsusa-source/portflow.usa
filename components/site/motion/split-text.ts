/*
 * Text taken apart for SiteMotion, cheaply: words are wrapped without measuring anything, and
 * lines are found with a Range (one layout read) before a single write. Both hand back an undo
 * that puts React's own text nodes back, so the page ends up exactly as it was rendered.
 */

/** Wraps every word under `el`, with whatever `wrap` makes of it. */
export function splitWords(el: Element, wrap: (word: string) => HTMLElement) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const texts: Text[] = []
  while (walker.nextNode()) texts.push(walker.currentNode as Text)
  const undo = texts.map((text) => {
    const parts = text.data.split(/(\s+)/).filter(Boolean).map((part) => (part.trim() ? wrap(part) : document.createTextNode(part)))
    if (!parts.length) return () => {}
    text.replaceWith(...parts)
    return () => {
      parts[0]!.replaceWith(text)
      for (const part of parts.slice(1)) part.remove()
    }
  })
  return () => undo.forEach((put) => put())
}

/** The text of each rendered line of a plain title, or null when it holds more than text. Reads layout, writes nothing. */
export function readLines(el: Element) {
  if (el.childElementCount) return null
  const range = document.createRange()
  const lines: string[] = []
  let top = -Infinity
  for (const node of el.childNodes) {
    if (!(node instanceof Text)) continue
    // A line can also break after a hyphen.
    for (const match of node.data.matchAll(/[^\s-]*-+\s*|[^\s-]+\s*/g)) {
      range.setStart(node, match.index)
      range.setEnd(node, match.index + match[0].trimEnd().length)
      const y = range.getBoundingClientRect().top
      if (y > top + 2) {
        lines.push(match[0])
        top = y
      } else lines[lines.length - 1] += match[0]
    }
  }
  return lines
}

/** A masked box and what moves inside it (.split-line in app/globals.css). */
export function masked(text: string, display: "block" | "inline-block") {
  const mask = document.createElement("span")
  const inner = document.createElement("span")
  mask.className = "split-line-mask"
  inner.className = "split-line"
  mask.style.cssText = `display:${display};overflow:clip`
  inner.style.cssText = `display:${display};white-space:nowrap`
  inner.textContent = text
  mask.append(inner)
  return mask
}
