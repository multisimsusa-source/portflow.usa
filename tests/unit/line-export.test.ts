import { describe, expect, test } from "bun:test"

import { toCsv } from "@/lib/line-export"

describe("toCsv", () => {
  test("keeps plain values as they are", () => {
    expect(toCsv([["2125550147", "A-1", "0042"]])).toBe("2125550147,A-1,0042")
  })

  test("cells that would run as a formula start with a quote", () => {
    expect(toCsv([["=1+1", "+1", "-1", "@SUM(A1)", "\tx"]])).toBe("'=1+1,'+1,'-1,'@SUM(A1),'\tx")
  })

  test("quotes cells with commas, quotes or line breaks", () => {
    expect(toCsv([['a,b', 'say "hi"', "\rx"]])).toBe('"a,b","say ""hi""","\'\rx"')
  })
})
