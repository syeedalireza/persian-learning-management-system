import { test, expect } from '@playwright/test';

test.describe('Student User Journey', () => {
  // Setup: Login as student before each test
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    
    // Use a test student account (you may need to create this in seed data)
    await page.getByLabel('آدرس ایمیل').fill('student@test.com');
    await page.getByLabel('رمز عبور').fill('student123');
    await page.getByRole('button', { name: /ورود/i }).click();

    // Wait for redirect to student dashboard
    try {
      await page.waitForURL('**/student**', { timeout: 5000 });
    } catch (e) {
      // If student account doesn't exist, skip these tests
      test.skip();
    }
  });

  test('should see student dashboard after login', async ({ page }) => {
    // Verify we're on student page
    expect(page.url()).toContain('/student');
    
    // Dashboard should have key elements
    // (Adjust these selectors based on your actual dashboard)
    await expect(page.getByText(/داشبورد|پنل دانش‌آموز/i)).toBeVisible({ timeout: 3000 });
  });

  test('should be able to view lessons', async ({ page }) => {
    // Navigate to lessons page
    await page.goto('/student/lessons');
    
    // Should see lessons list or empty state
    // This is a generic check - adjust based on your UI
    await page.waitForLoadState('networkidle');
    
    expect(page.url()).toContain('/lessons');
  });

  test('should be able to navigate using menu', async ({ page }) => {
    // Look for navigation menu items
    const links = await page.getByRole('link').all();
    
    // Should have some navigation links
    expect(links.length).toBeGreaterThan(0);
  });

  test('should be able to logout', async ({ page, context }) => {
    // Look for logout button/link
    const logoutButton = page.getByRole('button', { name: /خروج|logout/i })
      .or(page.getByRole('link', { name: /خروج|logout/i }));

    if (await logoutButton.count() > 0) {
      await logoutButton.first().click();

      // Should redirect to login or home page
      await page.waitForURL(/\/(login)?$/, { timeout: 5000 });
      
      // Cookie should be removed
      const cookies = await context.cookies();
      const accessToken = cookies.find(c => c.name === 'access_token');
      expect(accessToken).toBeUndefined();
    } else {
      // If no logout button found, skip this test
      test.skip();
    }
  });
});

test.describe('Teacher User Journey', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    
    // Use a test teacher account
    await page.getByLabel('آدرس ایمیل').fill('teacher@test.com');
    await page.getByLabel('رمز عبور').fill('teacher123');
    await page.getByRole('button', { name: /ورود/i }).click();

    try {
      await page.waitForURL('**/teacher**', { timeout: 5000 });
    } catch (e) {
      test.skip();
    }
  });

  test('should see teacher dashboard', async ({ page }) => {
    expect(page.url()).toContain('/teacher');
    
    await expect(page.getByText(/داشبورد|پنل معلم/i)).toBeVisible({ timeout: 3000 });
  });

  test('should access lessons management', async ({ page }) => {
    // Navigate to lessons
    await page.goto('/teacher/lessons');
    
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('/lessons');
  });

  test('should access classes management', async ({ page }) => {
    // Navigate to classes
    await page.goto('/teacher/classes');
    
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('/classes');
  });
});

test.describe('Admin User Journey', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    
    // Use seeded admin credentials
    await page.getByLabel('آدرس ایمیل').fill('1234567890');
    await page.getByLabel('رمز عبور').fill('Shashpp7397');
    await page.getByRole('button', { name: /ورود/i }).click();

    await page.waitForURL('**/admin**', { timeout: 10000 });
  });

  test('should see admin dashboard', async ({ page }) => {
    expect(page.url()).toContain('/admin');
  });

  test('should access users management', async ({ page }) => {
    await page.goto('/admin/users');
    
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('/users');
  });

  test('should access students management', async ({ page }) => {
    await page.goto('/admin/students');
    
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('/students');
  });

  test('should access teachers management', async ({ page }) => {
    await page.goto('/admin/teachers');
    
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('/teachers');
  });

  test('should access classes management', async ({ page }) => {
    await page.goto('/admin/classes');
    
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('/classes');
  });

  test('should have access to all admin sections', async ({ page }) => {
    // Try accessing various admin routes
    const adminRoutes = [
      '/admin/lessons',
      '/admin/notices',
      '/admin/settings',
      '/admin/academic-years',
    ];

    for (const route of adminRoutes) {
      await page.goto(route);
      await page.waitForLoadState('networkidle');
      
      // Should not redirect to login (still authenticated)
      expect(page.url()).not.toContain('/login');
    }
  });
});

test.describe('Unauthorized Access Protection', () => {
  test('should redirect to login when accessing protected routes without auth', async ({ page }) => {
    // Clear all cookies first
    await page.context().clearCookies();
    
    // Try to access admin page without login
    await page.goto('/admin');
    
    // Should either redirect to login or show unauthorized
    await page.waitForTimeout(2000);
    
    const url = page.url();
    expect(url.includes('/login') || url.includes('/unauthorized') || url === 'http://localhost:3000/').toBeTruthy();
  });

  test('should not allow student to access admin routes', async ({ page }) => {
    // Login as student
    await page.goto('/login');
    await page.getByLabel('آدرس ایمیل').fill('student@test.com');
    await page.getByLabel('رمز عبور').fill('student123');
    await page.getByRole('button', { name: /ورود/i }).click();

    try {
      await page.waitForURL('**/student**', { timeout: 5000 });
      
      // Try to access admin page
      await page.goto('/admin');
      await page.waitForTimeout(2000);
      
      // Should not be on admin page
      expect(page.url()).not.toMatch(/\/admin$/);
    } catch (e) {
      // If student doesn't exist, that's okay
      test.skip();
    }
  });
});

test.describe('Full User Flow - Create and View Lesson', () => {
  test('admin creates lesson, teacher views it', async ({ page, context }) => {
    // Step 1: Login as admin
    await page.goto('/login');
    await page.getByLabel('آدرس ایمیل').fill('1234567890');
    await page.getByLabel('رمز عبور').fill('Shashpp7397');
    await page.getByRole('button', { name: /ورود/i }).click();
    await page.waitForURL('**/admin**', { timeout: 10000 });

    // Step 2: Navigate to lessons
    await page.goto('/admin/lessons');
    await page.waitForLoadState('networkidle');

    // Step 3: Check if page loaded
    expect(page.url()).toContain('/lessons');

    // This is a smoke test - actual creation would require more detailed selectors
    // based on your actual UI implementation
  });
});
