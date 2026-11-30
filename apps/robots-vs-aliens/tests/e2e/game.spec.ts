import { chooseSquad } from './squad';
import { expect, test } from '@playwright/test';

test('muting an older tab preserves another tab’s saved victory and loadout', async ({
  page,
  context,
}) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: /Sector 2:/ })).toBeDisabled();
  const other = await context.newPage();
  await other.goto('/');
  await other.evaluate(() => {
    localStorage.setItem('rva-save-v1', JSON.stringify({ unlocked: 1, best: 4120, stars: [3] }));
  });
  await other.reload();
  await other.getByRole('button', { name: 'Settings', exact: true }).click();
  await other.getByLabel('Robot skin', { exact: true }).selectOption('foundry');
  await expect
    .poll(() => other.evaluate(() => JSON.parse(localStorage.getItem('rva-save-v1')!).robotSkin))
    .toBe('foundry');

  await page.getByRole('button', { name: 'Toggle sound' }).click();
  await expect
    .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('rva-save-v1')!)))
    .toMatchObject({
      unlocked: 1,
      best: 4120,
      stars: [3, 0, 0, 0, 0],
      muted: true,
      robotSkin: 'foundry',
    });
  await page.reload();
  await expect(page.getByRole('button', { name: /Sector 2:/ })).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Toggle sound' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
});

test('simultaneous preference changes survive in tabs without Web Locks', async ({
  page,
  context,
}) => {
  await context.addInitScript(() =>
    Object.defineProperty(navigator, 'locks', { value: undefined }),
  );
  const other = await context.newPage();
  await Promise.all([page.goto('/'), other.goto('/')]);
  await Promise.all([
    page.locator('#settings-button').click(),
    other.locator('#settings-button').click(),
  ]);
  await Promise.all([
    page.getByLabel('Robot skin', { exact: true }).selectOption('foundry'),
    other.getByLabel('Alien skin', { exact: true }).selectOption('riftborn'),
  ]);
  await expect
    .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('rva-save-v1') ?? 'null')))
    .toMatchObject({ robotSkin: 'foundry', alienSkin: 'riftborn' });
});

test('the fallback writer keeps a newer battlefield when a tab reads a stale save', async ({
  page,
}) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'locks', { value: undefined }));
  await page.goto('/');
  const legacy = JSON.stringify({ best: 4200, stars: [2], fieldSkin: 'polar' });
  const restore = (raw: string) =>
    page.evaluate((value) => localStorage.setItem('rva-save-v1', value), raw);
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('rva-save-v1')!));
  await restore(legacy);
  await page.reload();
  await page.locator('#settings-button').click();
  await page.getByLabel('Battlefield skin', { exact: true }).selectOption('turf');
  await expect.poll(saved).toMatchObject({ best: 4200, fieldSkin: 'turf' });

  // A second renderer can still see precisely the v1 record that the first imported.
  await restore(legacy);
  await page.getByLabel('Robot skin', { exact: true }).selectOption('foundry');
  await expect.poll(saved).toMatchObject({ best: 4200, fieldSkin: 'turf', robotSkin: 'foundry' });

  // A later legacy writer can also bring in genuinely newer campaign progress and preferences.
  await restore(JSON.stringify({ best: 6000, stars: [3], fieldSkin: 'polar', muted: true }));
  await page.getByLabel('Alien skin', { exact: true }).selectOption('riftborn');
  await expect.poll(saved).toMatchObject({
    best: 6000,
    stars: [3, 0, 0, 0, 0],
    fieldSkin: 'polar',
    muted: true,
    alienSkin: 'riftborn',
  });
});

test('deploy, recycle, pause, resume, and fight without browser errors', async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'The last outpost.' })).toBeVisible();
  await page.screenshot({
    path: `test-results/${testInfo.project.name}-command.png`,
    fullPage: true,
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Deploy squad' }).click();
  await chooseSquad(page);
  await expect(page.locator('#energy')).toHaveText('400');
  await expect(page.locator('#tactical-status')).toContainText('Place Pulse in lane 3');
  await expect(page.getByRole('button', { name: 'Send wave', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'Lane 3, column 2, empty', exact: true }).click();
  await expect(page.getByRole('button', { name: /Lane 3, column 2, Pulse/ })).toBeVisible();
  await expect(page.locator('#tactical-status')).toContainText('Send wave when ready');
  await page.getByRole('button', { name: 'Recycle a robot for up to 50 percent energy' }).click();
  await page.getByRole('button', { name: /Lane 3, column 2, Pulse/ }).click();
  await expect(
    page.getByRole('button', { name: 'Lane 3, column 2, empty', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: /Select Spark,/ }).click();
  await page.getByRole('button', { name: 'Lane 3, column 1, empty', exact: true }).click();
  await page.getByRole('button', { name: /Select Pulse,/ }).click();
  await page.getByRole('button', { name: 'Lane 2, column 2, empty', exact: true }).click();
  await page.getByRole('button', { name: 'Lane 4, column 2, empty', exact: true }).click();
  await page.getByRole('button', { name: 'Pause game', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  const energy = await page.locator('#energy').textContent();
  await page.waitForTimeout(1200);
  await expect(page.locator('#energy')).toHaveText(energy!);
  await page.getByRole('button', { name: 'Resume mission' }).click();
  await page.getByRole('button', { name: /Send wave/ }).click();
  await expect(page.locator('#wave-count')).toContainText('01');
  await page.waitForTimeout(4000);
  await expect(page.locator('#tactical-status')).toContainText('hostiles detected');
  await page.screenshot({
    path: `test-results/${testInfo.project.name}-battle.png`,
    fullPage: true,
  });
  expect(errors).toEqual([]);
});

test('campaign difficulty persists, and Survival deploys with Veteran rules', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#tactical-status')).toContainText('Cadet campaign');
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  const difficulty = page.getByRole('combobox', { name: 'Campaign difficulty' });
  await expect(difficulty).toHaveValue('cadet');
  await difficulty.selectOption('veteran');
  await page.getByRole('button', { name: 'Back to the outpost' }).click();
  await page.reload();
  await expect(page.locator('#tactical-status')).toContainText('Veteran campaign');
  await expect(page.locator('#energy')).toHaveText('325');
  await page.getByRole('button', { name: 'Deploy squad' }).click();
  await chooseSquad(page);
  await expect(page.getByRole('button', { name: /Send wave · \d+s/ })).toBeEnabled();
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await difficulty.selectOption('cadet');
  await page.getByRole('button', { name: 'Back to the outpost' }).click();
  await expect(page.getByRole('button', { name: /Send wave · \d+s/ })).toBeEnabled();
  await page.getByRole('button', { name: 'Pause game', exact: true }).click();
  await page.getByRole('button', { name: 'Return to command' }).click();
  await page.getByRole('button', { name: /Survival mode/ }).click();
  await chooseSquad(page);
  await expect(page.locator('#wave-label')).toHaveText('SURVIVAL MODE');
  await expect(page.getByRole('button', { name: /Send wave · \d+s/ })).toBeEnabled();
});

test('guide, settings, preferences, and offline launch', async ({ page, context }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Field guide' }).click();
  await expect(page.getByRole('heading', { name: 'Know your squad.' })).toBeVisible();
  await page.getByRole('button', { name: 'Close dialog' }).click();
  await page.getByRole('button', { name: 'Toggle sound' }).click();
  await expect(page.getByRole('button', { name: 'Toggle sound' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await page.reload();
  await expect(page.getByRole('button', { name: 'Toggle sound' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller)
      await new Promise<void>((resolve) =>
        navigator.serviceWorker.addEventListener('controllerchange', () => resolve(), {
          once: true,
        }),
      );
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Deploy squad' })).toBeVisible();
  await page.getByRole('button', { name: 'Deploy squad' }).click();
  await chooseSquad(page);
  await page.getByRole('button', { name: 'Lane 1, column 1, empty', exact: true }).click();
  await expect(page.getByRole('button', { name: /Lane 1, column 1, Pulse/ })).toBeVisible();
});

test('keyboard deployment and modal focus containment', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Keyboard interaction is covered on desktop.');
  await page.goto('/');
  await page.getByRole('button', { name: 'Deploy squad' }).click();
  await chooseSquad(page);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: /Lane 1, column 2, Pulse/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('button', { name: 'Return to command' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Close dialog' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('arrow keys stop on each lane boundary and Enter deploys in the focused corner', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Desktop Chromium drives physical keyboard input.');
  await page.goto('/');
  await page.getByRole('button', { name: 'Deploy squad' }).click();
  await chooseSquad(page);
  const cell = (row: number, col: number) =>
    page.locator(`.cell[data-row="${row}"][data-col="${col}"]`);
  await cell(0, 4).focus();
  await page.keyboard.press('ArrowUp');
  await expect(cell(0, 4)).toBeFocused();
  await cell(2, 0).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(cell(2, 0)).toBeFocused();
  await cell(4, 7).focus();
  await page.keyboard.press('ArrowDown');
  await expect(cell(4, 7)).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(cell(4, 8)).toBeFocused();
  await cell(0, 8).focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(cell(0, 8)).toHaveAccessibleName(/Pulse/);
  await expect(cell(1, 0)).toHaveAccessibleName(/empty/);
  await expect(page.locator('#energy')).toHaveText('300');
});
