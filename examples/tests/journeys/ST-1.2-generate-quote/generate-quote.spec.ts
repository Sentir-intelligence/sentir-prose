import { test, expect } from "@playwright/test"

// Worked example of Prose journey tests for ST-1.2 (specs/ST-1.2-generate-quote/).
//
// Rules:
// - One test per acceptance example, named with its ID first: "EX-006 ...".
//   journey-check --coverage matches tests to examples by that ID.
// - Find things by role and visible label, as the user sees them.
// - Assert what the example's Then says, nothing more and nothing less.
// - Once an engineer has reviewed the tests, add an empty .approved file to
//   this folder. The tests are then locked: the implementing agent can't
//   change them, and CI needs a reviewer's label to accept a change.
//
// This example shows four of the story's nine examples. A real story has
// one test for every EX-ID, or journey-check --coverage fails.
//
// The routes, labels and fixtures below are illustrative. Replace them with
// your app's.

test.describe("ST-1.2 Generate a quote from floor plans", () => {
  test("EX-001 upload, confirm rooms and send sends the quote once", async ({ page }) => {
    let sends = 0
    page.on("request", (r) => {
      if (r.method() === "POST" && r.url().includes("/quotes/") && r.url().endsWith("/send")) sends++
    })

    await page.goto("/jobs/demo-job/quotes/new")
    await page.getByLabel("Floor plans").setInputFiles(["fixtures/plan-ground.pdf", "fixtures/plan-first.pdf"])
    await page.getByRole("button", { name: "Upload" }).click()

    await expect(page.getByRole("heading", { name: "Review rooms" })).toBeVisible()
    await page.getByRole("button", { name: "Confirm rooms" }).click()

    await expect(page.getByRole("heading", { name: "Quote summary" })).toBeVisible()
    await page.getByRole("button", { name: "Send quote" }).click()
    await page.getByRole("dialog", { name: "Confirm send" }).getByRole("button", { name: "Send" }).click()

    await expect(page.getByText("Quoted")).toBeVisible()
    expect(sends).toBe(1)
  })

  test("EX-004 back from review rooms keeps the chosen files", async ({ page }) => {
    await page.goto("/jobs/demo-job/quotes/new")
    await page.getByLabel("Floor plans").setInputFiles(["fixtures/plan-ground.pdf", "fixtures/plan-first.pdf"])
    await page.getByRole("button", { name: "Upload" }).click()
    await expect(page.getByRole("heading", { name: "Review rooms" })).toBeVisible()

    await page.getByRole("button", { name: "Back" }).click()

    await expect(page.getByRole("heading", { name: "Upload plans" })).toBeVisible()
    await expect(page.getByText("plan-ground.pdf")).toBeVisible()
    await expect(page.getByText("plan-first.pdf")).toBeVisible()
  })

  test("EX-006 a missing supplier price blocks sending", async ({ page }) => {
    // Fixture job where one material has no supplier price.
    await page.goto("/jobs/demo-job-missing-price/quotes/draft/summary")

    const line = page.getByRole("row").filter({ hasText: "Price needed" })
    await expect(line).toHaveCount(1)
    await expect(page.getByText("Total incomplete")).toBeVisible()
    await expect(page.getByRole("button", { name: "Send quote" })).toBeDisabled()
  })

  test("EX-009 a room area is saved as a number in square metres", async ({ page }) => {
    // Checks the data, not just the screen: the saved value must be a clean
    // number, never display text like "42.5 m²".
    await page.goto("/jobs/demo-job/quotes/draft/rooms")
    await page.getByRole("spinbutton", { name: "Area" }).first().fill("42.5")

    const save = page.waitForRequest((r) => r.method() !== "GET" && r.url().includes("/rooms"))
    await page.getByRole("button", { name: "Confirm rooms" }).click()
    const body = JSON.parse((await save).postData() ?? "{}")

    expect(typeof body.rooms[0].area).toBe("number")
    expect(body.rooms[0].area).toBe(42.5)
  })
})
