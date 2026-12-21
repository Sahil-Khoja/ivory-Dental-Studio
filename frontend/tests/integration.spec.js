
import { test, expect } from '@playwright/test';

const API_URL = 'http://127.0.0.1:8000';

const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

const uniqueId = Date.now();

const testPatient = {
  full_name: `Playwright Test ${uniqueId}`,
  phone: '9876543210',
  email: `playwright${uniqueId}@example.com`,
  whatsapp_enabled: true,
  treatment: 'Dental Checkup',
  preferred_date: getFutureDate(),
  time_slot: 'Morning',
  notes: 'Automated integration test. Safe to delete.',
};

function getFutureDate() {
  const date = new Date();
  date.setDate(date.getDate() + 2);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

test.describe.serial('Shraddha Dental Clinic - Integration Tests', () => {
  let api;
  let token = '';
  let inquiryId = null;

  test.beforeAll(async ({ playwright }) => {
    if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
      throw new Error(
        'Set ADMIN_USERNAME and ADMIN_PASSWORD in your terminal before running integration tests.'
      );
    }

    api = await playwright.request.newContext({
      baseURL: API_URL,
      extraHTTPHeaders: {
        'Content-Type': 'application/json',
      },
    });
  });

  test.afterAll(async () => {
    // Delete only the inquiry created by this test.
    if (api && token && inquiryId !== null) {
      await api.delete(`/api/inquiries/${inquiryId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    }

    if (api) {
      await api.dispose();
    }
  });

  test('1. Backend health check', async () => {
    const response = await api.get('/api/health');

    expect(response.status()).toBe(200);
  });

  test('2. Invalid admin login is rejected', async () => {
    const response = await api.post('/api/auth/login', {
      data: {
        username: ADMIN_USERNAME,
        password: 'DefinitelyWrongPassword123!',
      },
    });

    expect(response.status()).toBe(401);
  });

  test('3. Protected inquiries API rejects unauthenticated requests', async () => {
    const response = await api.get('/api/inquiries');

    expect(response.status()).toBe(401);
  });

  test('4. Valid admin login succeeds', async () => {
    const response = await api.post('/api/auth/login', {
      data: {
        username: ADMIN_USERNAME,
        password: ADMIN_PASSWORD,
      },
    });

    expect(response.status()).toBe(200);

    const data = await response.json();

    expect(data.access_token).toBeTruthy();
    expect(data.token_type).toBe('bearer');

    token = data.access_token;
  });

  test('5. Admin identity endpoint works with JWT', async () => {
    const response = await api.get('/api/auth/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    expect(response.status()).toBe(200);
  });

  test('6. Create a test appointment', async () => {
    const response = await api.post('/api/inquiries', {
      data: testPatient,
    });

    expect(response.status()).toBe(201);

    const data = await response.json();

    expect(data.full_name).toBe(testPatient.full_name);
    expect(data.status).toBe('New');
    expect(data.id).toBeTruthy();

    inquiryId = data.id;
  });

  test('7. Verify appointment is saved and searchable', async () => {
    const response = await api.get('/api/inquiries', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        search: testPatient.full_name,
      },
    });

    expect(response.status()).toBe(200);

    const records = await response.json();

    expect(
      records.some((item) => item.id === inquiryId)
    ).toBe(true);
  });

  test('8. Retrieve individual appointment details', async () => {
    const response = await api.get(
      `/api/inquiries/${inquiryId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    expect(response.status()).toBe(200);

    const data = await response.json();

    expect(data.full_name).toBe(testPatient.full_name);
    expect(data.email).toBe(testPatient.email);
  });

  test('9. Filter appointments by status', async () => {
    const response = await api.get('/api/inquiries', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        status: 'New',
        search: testPatient.full_name,
      },
    });

    expect(response.status()).toBe(200);

    const records = await response.json();

    expect(
      records.some((item) => item.id === inquiryId)
    ).toBe(true);
  });

  test('10. Update appointment status and receptionist notes', async () => {
    const response = await api.patch(
      `/api/inquiries/${inquiryId}`,
      {
        data: {
          status: 'Contacted',
          receptionist_notes: 'Updated by Playwright integration test.',
        },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    expect(response.status()).toBe(200);

    const data = await response.json();

    expect(data.status).toBe('Contacted');
    expect(data.receptionist_notes).toBe(
      'Updated by Playwright integration test.'
    );
  });

  test('11. Verify updated appointment persists', async () => {
    const response = await api.get(
      `/api/inquiries/${inquiryId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    expect(response.status()).toBe(200);

    const data = await response.json();

    expect(data.status).toBe('Contacted');
    expect(data.receptionist_notes).toBe(
      'Updated by Playwright integration test.'
    );
  });

  test('12. Admin dashboard login works in browser', async ({ page }) => {
    await page.goto('/admin/login');

    await page.locator('#admin-username').fill(ADMIN_USERNAME);
    await page.locator('#admin-password').fill(ADMIN_PASSWORD);

    await page.locator('button.admin-login-button').click();

    await expect(page).toHaveURL(/\/admin$/);

    await expect(
      page.getByPlaceholder(
        'Search name, phone, email or treatment...'
      )
    ).toBeVisible();
  });

  test('13. Dashboard can search for the test appointment', async ({ page }) => {
    // Log in again in this isolated browser context.
    await page.goto('/admin/login');

    await page.locator('#admin-username').fill(ADMIN_USERNAME);
    await page.locator('#admin-password').fill(ADMIN_PASSWORD);
    await page.locator('button.admin-login-button').click();

    await expect(page).toHaveURL(/\/admin$/);

    const search = page.getByPlaceholder(
      'Search name, phone, email or treatment...'
    );

    await search.fill(testPatient.full_name);

    await expect(
      page.getByText(testPatient.full_name).first()
    ).toBeVisible();
  });

  test('14. Dashboard can open appointment details', async ({ page }) => {
    await page.goto('/admin/login');

    await page.locator('#admin-username').fill(ADMIN_USERNAME);
    await page.locator('#admin-password').fill(ADMIN_PASSWORD);
    await page.locator('button.admin-login-button').click();

    await expect(page).toHaveURL(/\/admin$/);

    await page.getByPlaceholder(
      'Search name, phone, email or treatment...'
    ).fill(testPatient.full_name);

    const patientRow = page.locator('tr').filter({
      hasText: testPatient.full_name,
    });

    await expect(patientRow).toBeVisible();

    await patientRow.getByText('View details').click();

    await expect(
      page.locator('#inquiry-status')
    ).toBeVisible();

    await expect(
      page.locator('#receptionist-notes')
    ).toBeVisible();
  });

  test('15. Admin can log out', async ({ page }) => {
    await page.goto('/admin/login');

    await page.locator('#admin-username').fill(ADMIN_USERNAME);
    await page.locator('#admin-password').fill(ADMIN_PASSWORD);
    await page.locator('button.admin-login-button').click();

    await expect(page).toHaveURL(/\/admin$/);

    await page.locator('.admin-logout-button').click();

    await expect(page).toHaveURL(/\/admin\/login$/);
  });
});
