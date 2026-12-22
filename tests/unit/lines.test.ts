import { describe, expect, test } from "bun:test"

import { normalizePhone, parsePaste, rowsToPaste } from "@/lib/lines"

describe("normalizePhone", () => {
  test("accepts common US formats", () => {
    expect(normalizePhone("(212) 555-0147")).toBe("2125550147")
    expect(normalizePhone("+1 212 555 0147")).toBe("2125550147")
    expect(normalizePhone("212.555.0147")).toBe("2125550147")
  })
  test("rejects non-US and malformed numbers", () => {
    expect(normalizePhone("12345")).toBeNull()
    expect(normalizePhone("112 555 0147")).toBeNull()
    expect(normalizePhone("212-555-01AB")).toBeNull()
  })
})

describe("parsePaste", () => {
  test("reads tab, comma and space separated rows", () => {
    const { lines, problems } = parsePaste(
      ["2125550147\t88401234\t5521", "(312) 555-0101, ACC-77, 0099", "415 555 0123 991 4417"].join("\n")
    )
    expect(problems).toEqual([])
    expect(lines).toEqual([
      { phone: "2125550147", account_number: "88401234", pin: "5521" },
      { phone: "3125550101", account_number: "ACC-77", pin: "0099" },
      { phone: "4155550123", account_number: "991", pin: "4417" },
    ])
  })

  test("skips a spreadsheet header row and blank rows", () => {
    const { lines, problems } = parsePaste("Phone\tAccount\tPIN\n\n2125550147\t1\t2\n")
    expect(problems).toEqual([])
    expect(lines).toHaveLength(1)
  })

  test("names each bad row", () => {
    const { lines, problems } = parsePaste(["2125550147\t1", "999\t1\t2", "2125550147\t1\t2", "2125550147\t1\t2"].join("\n"))
    expect(lines).toHaveLength(1)
    expect(problems.map((p) => p.row)).toEqual([1, 2, 4])
    expect(problems[2].text).toContain("repeats")
  })
})

test("rowsToPaste keeps three columns and drops empty rows", () => {
  expect(rowsToPaste([["2125550147", 123, "44", "extra"], [null, "", ""]])).toBe("2125550147\t123\t44")
})
