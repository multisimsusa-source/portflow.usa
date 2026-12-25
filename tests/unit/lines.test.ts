import { describe, expect, test } from "bun:test"

import { normalizePhone, parsePaste, pinProblem, rowsToPaste } from "@/lib/lines"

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

describe("carrier rules", () => {
  test("checks PIN digits and the carrier's PIN length", () => {
    const { lines, problems } = parsePaste(
      ["2125550147\tA1\t1234", "3125550101\tA2\t12", "4155550123\tA3\t12345", "6175550100\tA4\t12a4"].join("\n"),
      { pinMin: 4, pinMax: 4 }
    )
    expect(lines.map((l) => l.pin)).toEqual(["1234"])
    expect(problems).toEqual([
      { row: 2, text: "PIN has 2 digits, this carrier uses 4" },
      { row: 3, text: "PIN has 5 digits, this carrier uses 4" },
      { row: 4, text: "PIN must be digits only" },
    ])
  })

  test("a repeat names the line it repeats", () => {
    const { problems } = parsePaste("2125550147,A,1234\n(212) 555-0147,B,5678", { pinMin: 4, pinMax: 8 })
    expect(problems).toEqual([{ row: 2, text: "repeats the number on line 1" }])
  })

  test("counts good lines over what the order still waits for", () => {
    const text = ["2125550147,A,1234", "3125550101,B,1234", "4155550123,C,1234"].join("\n")
    expect(parsePaste(text, { waiting: 2 }).overBy).toBe(1)
    expect(parsePaste(text, { waiting: 3 }).overBy).toBe(0)
    expect(parsePaste(text).overBy).toBe(0)
  })

  test("pinProblem accepts a range", () => {
    expect(pinProblem("0042", 4, 8)).toBeNull()
    expect(pinProblem("123", 4, 8)).toBe("PIN has 3 digits, this carrier uses 4 to 8")
  })

  test("names every problem on a line at once, with the real reason", () => {
    const { problems } = parsePaste("0125550199  7766  48", { pinMin: 4, pinMax: 8 })
    expect(problems).toEqual([
      { row: 1, text: '"0125550199" starts with 0, US area codes start with 2 to 9; PIN has 2 digits, this carrier uses 4 to 8' },
    ])
  })
})
