import { createFilmPicture, type FilmPicture } from "@/components/site/motion/film-scene"

/**
 * The scroll film's own thread. Loading three, building the scene, compiling its shaders and
 * drawing every frame all happen here, so none of it can hold up the page's scrolling, and a busy
 * page can't hold up the film. The page only says where the reader is (scroll-film.tsx).
 */

/** Where the reader is and what the film is drawn on. The page sends whichever parts changed. */
export type FilmState = { u: number; x: number; y: number; isSeen: boolean; width: number; height: number; ratio: number }
export type FilmStart = { canvas: OffscreenCanvas; labels: ImageBitmap[]; isPhone: boolean; state: FilmState }
/** "ready": the canvas holds the right frame. "failed": this device can't draw the film. */
export type FilmNews = "ready" | "failed"

// The project is typed for a page; a worker's own scope has a simpler postMessage.
const page = self as unknown as { postMessage: (news: FilmNews) => void; onmessage: ((e: MessageEvent<FilmStart | Partial<FilmState>>) => void) | null }

let state: FilmState
let picture: FilmPicture | undefined
let ask = 0
let last = 0
let at = 0
let slow = 0
let isResized = true
const lean = { x: 0, y: 0 }

function frame(now: number) {
  ask = requestAnimationFrame(frame)
  if (!picture) return
  const delta = last ? now - last : 0
  last = now
  // Close the gap by time, not by frame, so it feels the same at 60 and 120 frames a second.
  const step = Math.min(delta, 50) / 1000
  const gap = state.u - at
  at += gap * (1 - Math.exp(-step * 14))
  lean.x += (state.x - lean.x) * (1 - Math.exp(-step * 4))
  lean.y += (state.y - lean.y) * (1 - Math.exp(-step * 4))
  // A device that keeps missing frames gets a slightly softer picture rather than a jerky one.
  // It changes only while the tiles are moving, where the eye can't catch it.
  slow = delta > 24 && delta < 200 ? slow + 1 : Math.max(0, slow - 0.25)
  if (slow > 12 && state.ratio > 1 && Math.abs(gap) > 0.002) {
    state.ratio = Math.max(1, state.ratio - 0.25)
    slow = 0
    isResized = true
  }
  paint(now)
}

function paint(now: number) {
  // Resizing empties the canvas, so it happens in the same breath as the next drawing.
  if (isResized) picture!.resize(state.width, state.height, state.ratio)
  isResized = false
  picture!.draw(at, now / 1000, lean)
}

/** Draws while the film is on screen; off screen it only keeps its place. */
function run() {
  if (!picture) return
  if (state.isSeen && !ask) {
    at = state.u
    last = slow = 0
    ask = requestAnimationFrame(frame)
  } else if (!state.isSeen && ask) {
    cancelAnimationFrame(ask)
    ask = 0
  }
}

async function start({ canvas, labels, isPhone, state: first }: FilmStart) {
  state = first
  try {
    // Ask on a spare canvas first: a refusal there is quiet.
    const probe = new OffscreenCanvas(1, 1).getContext("webgl2", { failIfMajorPerformanceCaveat: true })
    if (!probe) return page.postMessage("failed")
    probe.getExtension("WEBGL_lose_context")?.loseContext()
    const made = await createFilmPicture(canvas, { isPhone, labels })
    picture = made
    // Once through the card, which uses every material and shadow, then the reader's own place:
    // whatever the first drawings cost is paid before the film is shown.
    at = 1
    paint(performance.now())
    at = state.u
    paint(performance.now())
    page.postMessage("ready")
    run()
  } catch {
    page.postMessage("failed")
  }
}

page.onmessage = ({ data }) => {
  if ("canvas" in data) return void start(data)
  // The film may have lowered its own ratio; a new size never raises it again.
  if (data.width) isResized = true
  Object.assign(state, data)
  run()
}
