import { expect, test } from '@playwright/test';

test.describe('메인 진입 — 검은 화면 방지', () => {
  test('첫 진입 시 본문이 바로 보인다', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('main.concept-stage')).toBeVisible({ timeout: 8000 });
    await expect(page.locator('.page-transition')).toHaveCSS('opacity', '1');
    await expect(page.locator('.splash-screen')).toHaveCount(0);
    const hero = page.locator('.hero-title').first();
    await expect(hero).toBeVisible();
    await expect(hero).not.toHaveCSS('opacity', '0');
  });

  test('모바일 첫 진입 시 헤더와 본문이 함께 보인다', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.locator('.concept-header')).toBeVisible({ timeout: 8000 });
    await expect(page.locator('main.concept-stage')).toBeVisible();
    await expect(page.locator('.splash-screen')).toHaveCount(0);
  });

  test('로그인 페이지가 검은 화면에 머물지 않는다', async ({ page }) => {
    await page.goto('/login');
    await expect(page.locator('.auth-page')).toBeVisible({ timeout: 8000 });
    await expect(page.locator('.page-transition')).toHaveCSS('opacity', '1');
    await expect(page.locator('.auth-hero h1')).toBeVisible();
  });

  test('페이지 이동 후에도 opacity 0에 고정되지 않는다', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('main.concept-stage')).toBeVisible();
    await page.goto('/login');
    await page.goto('/signup');
    await page.goto('/login');
    await expect(page.locator('.page-transition')).toHaveCSS('opacity', '1');
    await expect(page.locator('.auth-form')).toBeVisible();
  });
});
