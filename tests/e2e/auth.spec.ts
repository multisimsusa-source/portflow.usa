import { expect, test } from "@playwright/test"

import { emails, enterCode, freshTotp, signIn, sql } from "./helpers"

test.describe("sign-in and access", () => {
  test.beforeAll(() => {
    sql(`delete from public.rate_limits where key like 'login:%'`)
  })

  test("a wrong password is refused", async ({ page }) => {
    await signIn(page, emails.dealer, "not-the-password")
    await expect(page.getByText("That email and password do not match an account.")).toBeVisible()
    await expect(page).toHaveURL(/\/login/)
    // The email is kept and focus waits in the cleared password box.
    await expect(page.getByLabel("Email", { exact: true })).toHaveValue(emails.dealer)
    await expect(page.locator("input[name=password]")).toBeFocused()
  })

  test("dealer lands on the portal and is kept out of the console", async ({ page }) => {
    await signIn(page, emails.dealer)
    await page.waitForURL("**/portal")
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()

    for (const path of ["/admin", "/admin/queue", "/admin/dealers", "/admin/carriers"]) {
      await page.goto(path)
      await expect(page, `${path} should send a dealer home`).toHaveURL(/\/portal$/)
    }
  })

  test("agent lands on the queue and only sees the queue", async ({ page }) => {
    await signIn(page, emails.agent)
    await page.waitForURL("**/admin/queue")

    for (const path of ["/portal", "/portal/new", "/portal/wallet", "/admin", "/admin/dealers", "/admin/carriers", "/admin/orders", "/admin/settings"]) {
      await page.goto(path)
      await expect(page, `${path} should send an agent to the queue`).toHaveURL(/\/admin\/queue$/)
    }
    // Nothing about money or dealers in the agent's navigation.
    await expect(page.getByRole("link", { name: "Dealers" })).toHaveCount(0)
    await expect(page.getByRole("link", { name: "Carriers" })).toHaveCount(0)
  })

  test("owner passes the two-step code, then lands on the overview", async ({ page }) => {
    await signIn(page, emails.owner)
    await page.waitForURL("**/admin/verify")

    // Without the code, every console page sends the owner back to the code screen.
    for (const path of ["/admin", "/admin/dealers", "/admin/carriers", "/admin/queue"]) {
      await page.goto(path)
      await expect(page, `${path} without the code`).toHaveURL(/\/admin\/verify$/)
    }

    const codeField = page.getByLabel("Code from your authenticator app")
    await expect(codeField).toBeVisible()
    await enterCode(page, "000000")
    await expect(page.getByText("That code did not match.", { exact: false }).first()).toBeVisible()

    await enterCode(page, await freshTotp())
    await page.waitForURL(/\/admin$/)
    await page.goto("/admin/dealers")
    await expect(page).toHaveURL(/\/admin\/dealers$/)
  })

  test("the owner's database functions refuse a session without the code", () => {
    // Signed in with a password only (aal1): add_funds is refused inside Postgres, not just in the UI.
    const refused = sql(`begin;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-000000000001","role":"authenticated","aal":"aal1"}', true);
do $$ begin
  perform public.add_funds(gen_random_uuid(), '00000000-0000-4000-a000-000000000004', 100, 'E2E', 'should fail');
  raise exception 'add_funds was allowed';
exception when insufficient_privilege then null;
end $$;
select 'refused';
rollback;`)
    expect(refused).toBe("refused")
  })
})
