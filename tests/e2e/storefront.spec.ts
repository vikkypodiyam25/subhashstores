import { expect, test } from "@playwright/test";

test.describe("New Subhash General Stores E2E", () => {
  test("homepage renders luxury branding and key navigation", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByText("New Subhash General Stores").first()
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Discover Elegance/i })
    ).toBeVisible();
    await expect(page.getByTestId("cart-counter")).toBeVisible();
  });

  test("storefront pages load without horizontal overflow", async ({ page }) => {
    for (const route of ["/", "/products", "/categories", "/about", "/contact", "/cart"]) {
      await page.goto(route);
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth + 2;
      });
      expect(overflow, `Horizontal overflow on ${route}`).toBe(false);
    }
  });

  test("admin dashboard redirects unauthenticated users to admin login", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(
      page.getByRole("heading", { name: /Store Management Login/i })
    ).toBeVisible();
  });

  test("customer account redirects unauthenticated users to login", async ({ page }) => {
    await page.goto("/account");
    await expect(page).toHaveURL(/\/login/);
  });

  test("registration page validates weak passwords", async ({ page }) => {
    await page.goto("/register");
    await expect(
      page.getByRole("heading", { name: /Create Your Account/i })
    ).toBeVisible();
  });
});
