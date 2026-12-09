import { expect, test } from "@playwright/test";
import {
  collectErrors,
  expectNoErrors,
  expectNoHorizontalOverflow,
  gotoChecked,
} from "./helpers";

test.describe("Forms — validation and truthful integration states", () => {
  test("contact form: accessible validation, then honest not-connected notice with real mailto fallback", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await gotoChecked(page, "/contact");

    // Submit empty → per-field errors, no fake success
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Please enter your name.")).toBeVisible();
    await expect(page.getByText("Please enter your email address.")).toBeVisible();
    await expect(page.getByText("Please choose a reason")).toBeVisible();
    await expect(page.getByText("Please enter your message.")).toBeVisible();

    // Invalid email specifically
    await page.getByLabel("Name").fill("Test Reader");
    await page.getByLabel("Email").fill("not-an-email");
    await page.locator("#contact-subject").selectOption("correction");
    await page
      .getByLabel("Message")
      .fill("This message is long enough to pass validation checks.");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Please enter a valid email address.")).toBeVisible();

    // Valid submission → truthful state + working email fallback
    await page.getByLabel("Email").fill("reader@example.com");
    await page.getByRole("button", { name: "Send message" }).click();
    const notice = page.getByRole("status").filter({ hasText: "hasn't been sent yet" });
    await expect(notice).toBeVisible();
    const mailto = page.getByRole("link", { name: "Open pre-filled email" });
    await expect(mailto).toHaveAttribute("href", /^mailto:tejassutar\.business@gmail\.com/);

    // "Edit my message" returns to the form with data preserved
    await page.getByRole("button", { name: "Edit my message" }).click();
    await expect(page.getByLabel("Name")).toHaveValue("Test Reader");

    await expectNoErrors(errors);
    await expectNoHorizontalOverflow(page);
  });

  test("login form: validation, password visibility, honest not-connected state", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await gotoChecked(page, "/login");

    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page.getByText("Email is required.")).toBeVisible();
    await expect(page.getByText("Password is required.")).toBeVisible();

    await page.getByLabel("Email").fill("advertiser@example.com");
    await page.getByLabel("Password").fill("securepass123");

    // Show/hide toggle is real
    const password = page.getByLabel("Password");
    await expect(password).toHaveAttribute("type", "password");
    await page.getByRole("button", { name: "Show" }).click();
    await expect(password).toHaveAttribute("type", "text");
    await page.getByRole("button", { name: "Hide" }).click();
    await expect(password).toHaveAttribute("type", "password");

    await page.getByRole("button", { name: "Log in" }).click();
    const notice = page.getByRole("status").filter({ hasText: "aren't connected" });
    await expect(notice).toBeVisible();
    await expect(notice).toContainText("No credentials were sent or stored");

    await expectNoErrors(errors);
  });

  test("signup and forgot-password forms render with validation", async ({ page }) => {
    await gotoChecked(page, "/signup");
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByText("Please enter your name.")).toBeVisible();

    await gotoChecked(page, "/forgot-password");
    await page.getByRole("button", { name: "Send reset link" }).click();
    await expect(page.getByText("Email is required.")).toBeVisible();
  });

  test("search input enforces the 200-character query cap", async ({ page }) => {
    await gotoChecked(page, "/search");
    const input = page.getByRole("searchbox", { name: "Search Orindle News" });
    await expect(input).toHaveAttribute("maxlength", "200");
    await input.fill("x".repeat(300));
    expect((await input.inputValue()).length).toBeLessThanOrEqual(200);
  });
});
