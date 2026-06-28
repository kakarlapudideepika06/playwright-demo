import { test } from '@playwright/test';

test('Hyland job search', async ({ page }) => {

  // Increase timeout
  test.setTimeout(120000);

  // Open careers page
  await page.goto('https://www.hyland.com/en/company/careers', {
    waitUntil: 'domcontentloaded',
    timeout: 60000
  });

  console.log('Careers page opened');

  // Wait for popup
  const popupPromise = page.waitForEvent('popup');

  // Click Join our team
  await page
    .getByTestId('HeroDefault')
    .getByRole('link', { name: 'Join our team' })
    .click();

  // Switch to popup
  const page1 = await popupPromise;

  await page1.waitForLoadState();

  console.log('Join Team opened');

  // Access iframe
  const frame = page1
    .locator('iframe[name="icims_content_iframe"]')
    .contentFrame();

  
    // Search Playwright
    const searchBox = frame.getByRole('textbox', {
        name: 'Start your job search here'
    });

    await searchBox.fill('Playwright');
    await searchBox.press('Enter');

    console.log("Search completed");

    // Wait for search results page
    await page1.waitForLoadState('networkidle');

    // Find all visible links
    const links = frame.locator("a");

    // Count links
    const count = await links.count();
    console.log("Total links found:", count);

    // Click the first visible job link (skip navigation links)
    for (let i = 0; i < count; i++) {

        const text = await links.nth(i).textContent();

        if (text &&
            !text.includes("Skip") &&
            !text.includes("Home") &&
            text.trim().length > 5) {

            console.log("Opening:", text);

            await links.nth(i).click();
            break;
        }
    }

    // Wait for job page
    await page1.waitForLoadState('networkidle');

    // Read page
    const pageText = await frame.locator("body").textContent();

    // Extract Job ID
    const jobId = pageText.match(/Job ID[:#\s-]*(\d+)/i);

    console.log("----------------");

    if (jobId) {
        console.log("Job ID:", jobId[1]);
    } else {
        console.log("Job ID not found");
    }

    console.log("----------------");
});