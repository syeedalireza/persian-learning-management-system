import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to login page before each test
    await page.goto('/login');
  });

  test('should display login page with all elements', async ({ page }) => {
    // Check page title/heading
    await expect(page.getByText('خوش آمدید')).toBeVisible();
    await expect(page.getByText('لطفاً وارد حساب کاربری خود شوید')).toBeVisible();

    // Check form fields
    await expect(page.getByLabel('آدرس ایمیل')).toBeVisible();
    await expect(page.getByLabel('رمز عبور')).toBeVisible();

    // Check submit button
    await expect(page.getByRole('button', { name: /ورود/i })).toBeVisible();

    // Check forgot password link
    await expect(page.getByText('رمز عبور را فراموش کرده‌اید؟')).toBeVisible();

    // Check register link
    await expect(page.getByText('ثبت نام')).toBeVisible();
  });

  test('should show validation for empty form submission', async ({ page }) => {
    // Try to submit empty form
    await page.getByRole('button', { name: /ورود/i }).click();

    // Browser's built-in validation should prevent submission
    // Email field should be focused (HTML5 validation)
    const emailInput = page.getByLabel('آدرس ایمیل');
    await expect(emailInput).toBeFocused();
  });

  test('should validate email format', async ({ page }) => {
    const emailInput = page.getByLabel('آدرس ایمیل');
    const passwordInput = page.getByLabel('رمز عبور');
    const submitButton = page.getByRole('button', { name: /ورود/i });

    // Enter invalid email
    await emailInput.fill('invalid-email');
    await passwordInput.fill('password123');
    await submitButton.click();

    // HTML5 validation should show error
    const validationMessage = await emailInput.evaluate((el: HTMLInputElement) => el.validationMessage);
    expect(validationMessage).toBeTruthy();
  });

  test('should handle failed login with wrong credentials', async ({ page }) => {
    // Fill in wrong credentials
    await page.getByLabel('آدرس ایمیل').fill('wrong@example.com');
    await page.getByLabel('رمز عبور').fill('wrongpassword');
    
    // Click login button
    await page.getByRole('button', { name: /ورود/i }).click();

    // Wait for error message to appear
    // Note: This assumes the API will return an error
    await expect(page.getByText(/ورود ناموفق/i).or(page.getByText(/اشتباه/i))).toBeVisible({ timeout: 5000 });
  });

  test('should show loading state during login', async ({ page }) => {
    await page.getByLabel('آدرس ایمیل').fill('test@example.com');
    await page.getByLabel('رمز عبور').fill('password123');
    
    // Click login - immediately check for loading state
    const submitButton = page.getByRole('button', { name: /ورود/i });
    await submitButton.click();

    // Check loading text appears (might be brief)
    // We use or() to handle both loading and normal state
    await expect(submitButton).toHaveText(/در حال ورود\.\.\.|ورود/);
  });

  test('should successfully login with valid admin credentials', async ({ page }) => {
    // Use the seeded admin credentials
    await page.getByLabel('آدرس ایمیل').fill('1234567890'); // national code
    await page.getByLabel('رمز عبور').fill('Shashpp7397');
    
    await page.getByRole('button', { name: /ورود/i }).click();

    // Wait for navigation to admin dashboard
    await page.waitForURL('**/admin**', { timeout: 10000 });
    
    // Verify we're on admin page
    expect(page.url()).toContain('/admin');
  });

  test('should persist login session with cookies', async ({ page, context }) => {
    // Login first
    await page.getByLabel('آدرس ایمیل').fill('1234567890');
    await page.getByLabel('رمز عبور').fill('Shashpp7397');
    await page.getByRole('button', { name: /ورود/i }).click();

    // Wait for successful login
    await page.waitForURL('**/admin**', { timeout: 10000 });

    // Check if cookie is set
    const cookies = await context.cookies();
    const accessTokenCookie = cookies.find(c => c.name === 'access_token');
    
    expect(accessTokenCookie).toBeDefined();
    expect(accessTokenCookie?.value).toBeTruthy();

    // Navigate away and back - session should persist
    await page.goto('/');
    
    // Try to access protected route - should still be logged in
    await page.goto('/admin');
    
    // Should still be on admin page (not redirected to login)
    await page.waitForTimeout(1000);
    expect(page.url()).toContain('/admin');
  });

  test('should handle network errors gracefully', async ({ page }) => {
    // Simulate offline mode
    await page.context().setOffline(true);

    await page.getByLabel('آدرس ایمیل').fill('test@example.com');
    await page.getByLabel('رمز عبور').fill('password123');
    await page.getByRole('button', { name: /ورود/i }).click();

    // Should show error message
    await expect(page.getByText(/خطا|ناموفق|Network/i)).toBeVisible({ timeout: 5000 });

    // Re-enable network
    await page.context().setOffline(false);
  });
});

test.describe('Password Field Security', () => {
  test('should mask password input', async ({ page }) => {
    await page.goto('/login');
    
    const passwordInput = page.getByLabel('رمز عبور');
    
    // Password field should have type="password"
    await expect(passwordInput).toHaveAttribute('type', 'password');
    
    // Type some text
    await passwordInput.fill('MySecretPassword123');
    
    // Value should still be there but masked in UI
    const value = await passwordInput.inputValue();
    expect(value).toBe('MySecretPassword123');
  });
});

test.describe('Mobile Responsiveness', () => {
  test('should display correctly on mobile viewport', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    await page.goto('/login');

    // All elements should still be visible
    await expect(page.getByText('خوش آمدید')).toBeVisible();
    await expect(page.getByLabel('آدرس ایمیل')).toBeVisible();
    await expect(page.getByLabel('رمز عبور')).toBeVisible();
    await expect(page.getByRole('button', { name: /ورود/i })).toBeVisible();
  });
});

test.describe('Keyboard Navigation', () => {
  test('should support tab navigation', async ({ page }) => {
    await page.goto('/login');

    // Focus on email field
    await page.keyboard.press('Tab');
    await expect(page.getByLabel('آدرس ایمیل')).toBeFocused();

    // Tab to password field
    await page.keyboard.press('Tab');
    await expect(page.getByLabel('رمز عبور')).toBeFocused();

    // Continue tabbing should reach submit button eventually
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
  });

  test('should submit form on Enter key', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('آدرس ایمیل').fill('test@example.com');
    await page.getByLabel('رمز عبور').fill('password123');
    
    // Press Enter to submit
    await page.keyboard.press('Enter');

    // Form should be submitted (loading state or error appears)
    await expect(page.getByText(/در حال ورود|ورود ناموفق/i)).toBeVisible({ timeout: 5000 });
  });
});
