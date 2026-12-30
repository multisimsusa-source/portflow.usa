import { stateTiles } from "@/lib/us-map"

/**
 * The labels of the scroll film's 51 tiles. They are written on the page's own thread, where the
 * site's font is, one row at a time so no frame waits, and handed to the film's worker as pictures.
 * Nothing here may import three: this file is in the page's own script.
 */

/** One real area code for each state's tile. */
const CODES: Record<string, string> = {
  AK: "907", ME: "207", WI: "262", VT: "802", NH: "603", WA: "206", ID: "208", MT: "406", ND: "701", MN: "218", IL: "312",
  MI: "313", NY: "212", MA: "617", OR: "503", NV: "702", WY: "307", SD: "605", IA: "319", IN: "219", OH: "216", PA: "215",
  NJ: "201", CT: "203", RI: "401", CA: "213", UT: "385", CO: "303", NE: "308", MO: "314", KY: "270", WV: "304", VA: "276",
  MD: "227", DE: "302", AZ: "602", NM: "505", KS: "316", AR: "327", TN: "615", NC: "252", SC: "803", DC: "202", OK: "405",
  LA: "504", MS: "228", AL: "205", GA: "404", HI: "808", TX: "713", FL: "305",
}

/** The tiles in reading order: the order of the labels on the sheet and of the tiles in the scene. */
export const tileOrder = [...stateTiles].sort((a, b) => a.row - b.row || a.col - b.col)
export const SHEET_COLS = 8
export const SHEET_ROWS = Math.ceil(tileOrder.length / SHEET_COLS)

/** Every label, as one picture per row of the sheet. `rest` gives the page its frame back between rows. */
export async function drawLabelRows(font: string, cell: number, rest: () => Promise<void>) {
  // The page's own text has already asked for this font, so wait for it and never ask again:
  // any font arriving lays the whole page out a second time.
  await document.fonts.ready
  const canvas = document.createElement("canvas")
  canvas.width = cell * SHEET_COLS
  canvas.height = cell
  // Kept in plain memory: it is written once and read straight back.
  const g = canvas.getContext("2d", { willReadFrequently: true })!
  g.fillStyle = "white"
  g.textAlign = "center"
  const rows: ImageBitmap[] = []
  for (let row = 0; row < SHEET_ROWS; row++) {
    await rest()
    g.clearRect(0, 0, canvas.width, canvas.height)
    tileOrder.slice(row * SHEET_COLS, (row + 1) * SHEET_COLS).forEach((tile, i) => {
      const x = (i + 0.5) * cell
      g.globalAlpha = 1
      g.font = `700 ${cell * 0.415}px ${font}`
      g.fillText(CODES[tile.code]!, x, cell * 0.6)
      g.globalAlpha = 0.62
      g.font = `700 ${cell * 0.145}px ${font}`
      g.fillText(tile.code, x, cell * 0.8)
    })
    await rest()
    rows.push(await createImageBitmap(canvas))
  }
  return rows
}
