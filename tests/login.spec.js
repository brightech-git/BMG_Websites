import { test, expect } from "@playwright/test";


test("Login Test", async ({ page }) => {

    const previewPassword = "bmg@123";

    await page.goto('/login', { waitUntil: 'domcontentloaded' });
    await page.getByLabel('Access password').fill(previewPassword);
    await page.getByRole('button', { name: 'Enter into Bmg World' }).click();

    const mobileNumber = '9876543210';
    const password = "password";
    const mobileInput = page.locator('input[name="contactOrEmailOrUsername"]');
    await expect(mobileInput).toBeVisible();
    await mobileInput.fill(mobileNumber);
    
    await page.getByLabel("Password").fill(password);
    
    await page.getByRole("button", {name: "Sign in" , exact : true}).click();

    await expect(page.getByRole("heading" ,{name: "Bmg"})).toBeVisible();
})