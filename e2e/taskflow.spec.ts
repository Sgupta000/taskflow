import { expect, test } from '@playwright/test';

test.describe('TaskFlow end-to-end journeys', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      window.localStorage.clear();
    });
    await page.reload();
  });

  test('renders dashboard analytics and navigates to core views', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /dashboard & analytics/i })).toBeVisible();
    await expect(page.getByText('Weekly Completion Trend')).toBeVisible();
    await expect(page.getByText('Priority Distribution')).toBeVisible();

    await page.getByRole('link', { name: /^board$/i }).click();
    await expect(page.getByRole('heading', { name: /kanban board/i })).toBeVisible();

    await page.getByRole('link', { name: /^projects$/i }).click();
    await expect(page.getByRole('heading', { name: /^projects$/i })).toBeVisible();
  });

  test('creates a task, persists across reload, and filters via search', async ({ page }) => {
    await page.goto('/tasks');

    await page.getByRole('button', { name: /new task/i }).click();
    await page.getByLabel('Title').fill('Deploy TaskFlow to production');
    await page.getByLabel('Priority').selectOption('critical');
    await page.getByLabel('Labels').fill('release, ops');
    await page.getByRole('button', { name: 'Create Task' }).click();

    await expect(
      page.getByRole('button', { name: 'Deploy TaskFlow to production' }),
    ).toBeVisible();

    // Wait for debounced localStorage persistence middleware (250ms).
    await page.waitForTimeout(450);
    await page.reload();

    await expect(
      page.getByRole('button', { name: 'Deploy TaskFlow to production' }),
    ).toBeVisible();

    await page.getByLabel('Search tasks').fill('production');
    await expect(
      page.getByRole('button', { name: 'Deploy TaskFlow to production' }),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Finalize accessible design system tokens' }),
    ).toBeHidden();

    await page.getByRole('button', { name: /clear all/i }).click();
    await expect(
      page.getByRole('button', { name: 'Finalize accessible design system tokens' }),
    ).toBeVisible();
  });

  test('customizes a Kanban column and persists dark theme preference', async ({ page }) => {
    await page.goto('/board');

    await page.getByRole('button', { name: /columns/i }).click();
    const backlogTitle = page.getByLabel('Title for backlog column');
    await backlogTitle.fill('Icebox');
    await page.getByRole('button', { name: 'Done' }).click();

    await expect(page.getByRole('region', { name: 'Icebox column' })).toBeVisible();

    await page.goto('/settings');
    await page.getByRole('button', { name: 'Dark' }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);

    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);
  });
});
