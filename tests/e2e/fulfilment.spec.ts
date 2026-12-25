import { expect, test } from "@playwright/test"

import { balance, ensureBalance, formatPhone, ids, makeLines, pageAs, placeOrderAs, sql, tsv } from "./helpers"

test.describe("fulfilment", () => {
  test.beforeAll(() => ensureBalance(ids.dealer, 30_000))

  test("agent fills part, marks the rest unavailable, dealer sees it live and is refunded", async ({ browser }) => {
    const number = placeOrderAs(ids.dealer, "verizon", 5)
    const unit = Number(sql(`select unit_price_cents from public.orders where number = ${number}`))
    const afterOrder = balance(ids.dealer)

    const dealer = await pageAs(browser, "dealer")
    await dealer.page.goto(`/portal/orders/${number}`)
    await expect(dealer.page.getByText("Waiting for this number.")).toHaveCount(5)

    const agent = await pageAs(browser, "agent")
    await agent.page.goto("/admin/queue")
    await agent.page.getByRole("link", { name: new RegExp(`PF-${number}`) }).first().click()
    await expect(agent.page).toHaveURL(new RegExp(`/admin/queue/${number}$`))

    // A paste with one bad line: it is pointed out and nothing can be saved.
    const lines = makeLines(3)
    const paste = agent.page.getByRole("textbox", { name: "Paste lines" })
    await paste.fill(`${tsv(lines.slice(0, 2))}\n${lines[2]!.phone}\t${lines[2]!.account_number}\t12`)
    await expect(agent.page.getByText("1 line needs fixing before you can save")).toBeVisible()
    await expect(agent.page.getByText("PIN has 2 digits, this carrier uses 4 to 8", { exact: false })).toBeVisible()
    await expect(agent.page.getByRole("button", { name: /^Deliver/ })).toBeDisabled()

    // Fixed: three valid lines, two stay waiting.
    await paste.fill(tsv(lines))
    await expect(agent.page.getByText("1 line needs fixing before you can save")).toHaveCount(0)
    await agent.page.getByRole("button", { name: "Deliver 3 numbers" }).click()

    // The dealer's page fills in without a reload.
    for (const line of lines) await expect(dealer.page.getByRole("cell", { name: formatPhone(line.phone) })).toBeVisible()
    await expect(dealer.page.getByText("Waiting for this number.")).toHaveCount(2)
    expect(sql(`select delivered_count || '/' || status from public.orders where number = ${number}`)).toBe("3/processing")

    // The rest cannot be found: mark them unavailable.
    await expect(agent.page.getByRole("textbox", { name: "Lines", exact: true })).toHaveValue("2")
    await agent.page.getByRole("button", { name: "Mark 2 lines unavailable" }).click()
    const dialog = agent.page.getByRole("alertdialog")
    await expect(dialog).toContainText(`Mark 2 lines of PF-${number} unavailable?`)
    await dialog.getByRole("button", { name: "Mark unavailable" }).click()
    await expect(agent.page.getByText("Nothing left to fill")).toBeVisible()

    // Refunded once, order partly completed, and the dealer sees both live.
    expect(sql(`select status from public.orders where number = ${number}`)).toBe("partly_completed")
    expect(balance(ids.dealer)).toBe(afterOrder + unit * 2)
    await expect(dealer.page.getByText("Waiting for this number.")).toHaveCount(0)
    await expect(dealer.page.getByRole("cell", { name: "Not available in this area code" })).toHaveCount(2)
    await expect(dealer.page.getByText("Partly completed").first()).toBeVisible()

    await dealer.context.close()
    await agent.context.close()
  })
})
