import { expect, test } from '@playwright/test';

test.describe('Kaushik 3D Portfolio Production E2E', () => {
  test('loads intro screen, starts day, switches WFH/WFO, and navigates full portfolio without console errors', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    await page.goto('/');

    // Intro screen
    await expect(page.getByText('ANOTHER DAY. ANOTHER BUILD.')).toBeVisible();
    await expect(page.getByText('Kaushik Biradar Patil')).toBeVisible();

    // Start Day -> Apartment Explore
    await page.getByRole('button', { name: 'START DAY' }).click();
    await expect(page.getByText('08:20 AM')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Start WFH' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Start WFO' })).toBeVisible();

    // Choose WFO
    await page.getByRole('button', { name: 'Start WFO' }).click();
    await expect(page.getByText('Chudi Bazar → Begum Bazar Chatri')).toBeVisible();

    // Open Pause Menu and Jump to Portfolio
    await page.getByRole('button', { name: 'Pause menu' }).click();
    await expect(page.getByRole('dialog', { name: 'Pause Menu' })).toBeVisible();
    await page.getByRole('button', { name: 'Jump to Portfolio' }).click();

    // Portfolio modal visible with real data
    const portfolioDialog = page.getByRole('dialog', {
      name: 'Kaushik Biradar Patil Portfolio',
    });
    await expect(portfolioDialog).toBeVisible();
    await expect(
      portfolioDialog.getByRole('heading', { name: 'Kaushik Biradar Patil' })
    ).toBeVisible();

    // Navigate tabs: Projects + Interactive Showcase
    const nav = portfolioDialog.getByRole('navigation', { name: 'Portfolio sections' });
    await nav.getByRole('button', { name: 'Projects' }).click();
    await expect(portfolioDialog.getByText('Strapi Plugin Recycle Bin')).toBeVisible();
    await expect(portfolioDialog.getByText('Sanity School App')).toBeVisible();
    await portfolioDialog.getByRole('button', { name: 'Interactive Showcase' }).first().click();
    await expect(
      page.getByRole('dialog', { name: 'Strapi Plugin Recycle Bin Showcase' })
    ).toBeVisible();
    await page.getByRole('button', { name: 'Close project showcase' }).click();

    // Navigate Skills, Experience, Contact
    await nav.getByRole('button', { name: 'Skills' }).click();
    await expect(portfolioDialog.getByText('TypeScript')).toBeVisible();

    await nav.getByRole('button', { name: 'Experience' }).click();
    await expect(portfolioDialog.getByText('Gigasolv Consulting Private Limited')).toBeVisible();

    await nav.getByRole('button', { name: 'Contact' }).click();
    await expect(portfolioDialog.getByText('kaushikpatil1710@gmail.com')).toBeVisible();

    // Replay WFH route from portfolio
    await portfolioDialog.getByRole('button', { name: /Replay WFH Route/i }).click();
    await expect(page.getByText('Home Studio')).toBeVisible();

    // Verify no uncaught page errors
    expect(errors.filter((e) => !e.includes('WebGL'))).toEqual([]);
  });

  test('renders mobile D-pad controls on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.getByRole('button', { name: 'START DAY' }).click();
    await expect(page.getByRole('button', { name: 'Move forward' })).toBeVisible();
  });
});
