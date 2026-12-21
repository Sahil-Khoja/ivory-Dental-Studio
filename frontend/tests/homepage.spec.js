
import { test, expect } from '@playwright/test';

test.describe('Shraddha Dental Clinic - Website Tests', () => {

  test('1. Homepage loads successfully', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/Shraddha Dental Clinic/i);
    await expect(
      page.getByRole('heading', { name: /A healthier smile/i })
    ).toBeVisible();
  });

  test('2. Navigation links are visible', async ({ page }) => {
    await page.goto('/');

    await expect(
      page.locator('nav a[href="#home"]')
    ).toBeVisible();

    await expect(
      page.locator('nav a[href="#about"]')
    ).toBeVisible();

    await expect(
      page.locator('nav a[href="#treatments"]')
    ).toBeVisible();

    await expect(
      page.locator('nav a[href="#dentist"]')
    ).toBeVisible();

    await expect(
      page.locator('nav a[href="#gallery"]')
    ).toBeVisible();

    await expect(
      page.locator('nav a[href="#contact"]')
    ).toBeVisible();
  });

  test('3. Appointment form fields are available', async ({ page }) => {
    await page.goto('/');

    const form = page.locator('.appointment-form');

    await expect(form).toBeVisible();

    await expect(
      form.locator('[name="full_name"]')
    ).toBeVisible();

    await expect(
      form.locator('[name="phone"]')
    ).toBeVisible();

    await expect(
      form.locator('[name="email"]')
    ).toBeVisible();

    await expect(
      form.locator('[name="treatment"]')
    ).toBeVisible();

    await expect(
      form.locator('[name="preferred_date"]')
    ).toBeVisible();

    await expect(
      form.locator('[name="time_slot"]')
    ).toBeVisible();

    await expect(
      form.locator('[name="notes"]')
    ).toBeVisible();

    await expect(
      form.getByRole('button', {
        name: /Submit Appointment Request/i
      })
    ).toBeVisible();
  });

  test('4. Treatment cards are displayed', async ({ page }) => {
    await page.goto('/');

    const treatmentCards = page.locator('.treatment-card');

    await expect(treatmentCards).toHaveCount(6);
  });

  test('5. Dentist information is displayed', async ({ page }) => {
    await page.goto('/');

    await expect(
      page.getByRole('heading', {
        name: /Your Smile Deserves/i
      })
    ).toBeVisible();

    await expect(
      page.getByText('Dr. Arjun Mehta')
    ).toBeVisible();
  });

  test('6. Gallery images are present', async ({ page }) => {
    await page.goto('/');

    const galleryImages = page.locator('.gallery-card img');

    await expect(galleryImages).toHaveCount(6);
  });

  test('7. Contact information is displayed', async ({ page }) => {
    await page.goto('/');

    await expect(
      page.getByText('+91 85118 35800').first()
    ).toBeVisible();

    await expect(
      page.getByText('Monday – Saturday').first()
    ).toBeVisible();
  });

  test('8. Admin login page opens', async ({ page }) => {
    await page.goto('/admin/login');

    await expect(
      page.getByRole('heading', { name: 'Welcome Back' })
    ).toBeVisible();

    await expect(
      page.locator('#admin-username')
    ).toBeVisible();

    await expect(
      page.locator('#admin-password')
    ).toBeVisible();

    await expect(
      page.locator('button.admin-login-button')
    ).toBeVisible();
  });

  test('9. Unknown routes redirect to homepage', async ({ page }) => {
    await page.goto('/unknown-page');

    await expect(page).toHaveURL('/');
  });

  test('10. Mobile layout loads', async ({ page }) => {
    await page.setViewportSize({
      width: 390,
      height: 844,
    });

    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: /A healthier smile/i })
    ).toBeVisible();

    await expect(
      page.locator('.mobile-menu-button')
    ).toBeVisible();
  });

});
