import { expect, test, type Page } from '@playwright/test';
import { chooseSquad } from './squad';
import type { BotKind } from '../../src/game/engine';

const specialists: readonly BotKind[] = ['mender', 'fuse', 'arc', 'frost', 'bastion'];

async function back(page: Page) {
  expect(
    await page.evaluate(() => !window.dispatchEvent(new Event('rvaBack', { cancelable: true }))),
  ).toBe(true);
}

test('a map starts only with five explicit picks and the card bank obeys the chosen order', async ({
  page,
  isMobile,
}, info) => {
  if (isMobile) await page.setViewportSize({ width: 375, height: 740 });
  await page.goto('/');
  const planner = page.getByRole('dialog', { name: 'Choose your squad' });
  const launch = page.getByRole('button', { name: 'Start mission' });
  await page.locator('#start-button').click();
  await expect(planner).toBeVisible();
  await expect(planner.locator('[data-pick]')).toHaveCount(8);
  await expect(launch).toBeDisabled();
  await expect(page.locator('#battle-grid')).toBeHidden();
  await expect(planner.locator('#scout-vaulter')).toBeVisible();
  await expect(planner.locator('#scout-shellback')).toHaveCount(0);
  await planner.locator('#scout-vaulter').click();
  await expect(planner.locator('#scout-report')).toContainText('two defenders');
  await planner.locator('#pick-pulse').click();
  await back(page);
  await expect(page.locator('#start-button')).toBeFocused();
  await page.locator('#start-button').click();
  await expect(planner.locator('.draft-count')).toHaveText('0 of 5 selected');
  for (const kind of specialists.slice(0, 4)) await planner.locator('#pick-' + kind).click();
  await expect(launch).toBeDisabled();
  await planner.locator('#pick-spark').click();
  await expect(planner.locator('#pick-bastion')).toBeDisabled();
  await planner.getByRole('button', { name: 'Remove Spark from squad' }).click();
  await expect(launch).toBeDisabled();
  await planner.locator('#pick-bastion').click();
  await expect(launch).toBeEnabled();
  await expect(launch).toBeInViewport({ ratio: 1 });
  await planner.locator('.draft-scroll').evaluate((el) => (el.scrollTop = 0));
  await page.screenshot({ path: info.outputPath('squad-planner.png') });
  if (isMobile) {
    await page.setViewportSize({ width: 775, height: 364 });
    await expect(launch).toBeInViewport({ ratio: 1 });
    await expect(planner.locator('#pick-pulse strong')).toBeInViewport({ ratio: 1 });
    expect(await planner.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath('squad-planner-landscape.png') });
    await launch.tap();
  } else await launch.click();
  const bank = page.locator('.bot-card');
  expect(
    await bank.evaluateAll((cards) => cards.map((card) => (card as HTMLElement).dataset.bot)),
  ).toEqual(specialists);
  await expect(bank.first()).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#tactical-status')).toContainText('Place Arc in lane 3');
  if (isMobile) await bank.nth(2).tap();
  else await page.keyboard.press('3');
  await page.locator('.cell[data-row="2"][data-col="1"]').click();
  await expect(page.getByRole('button', { name: /Lane 3, column 2, Arc/ })).toBeVisible();
  await page.locator('#wave-button').click();
  await bank.nth(1).click();
  await page.locator('.cell[data-row="2"][data-col="6"]').click();
  await page.locator('.cell[data-row="3"][data-col="6"]').click();
  await expect(page.locator('#toast')).toContainText('Fuse will be ready in');
  await expect(bank.nth(1)).toHaveAccessibleName(/ready in/);
  await expect(page.locator('.cell[data-row="3"][data-col="6"]')).toHaveAccessibleName(/empty/);
  await page.locator('#beam-button').click();
  await page.locator('.cell[data-row="2"][data-col="3"]').click();
  await expect(bank.first()).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#pause-button').click();
  await page.locator('#restart-button').click();
  await expect(planner.locator('.draft-count')).toHaveText('0 of 5 selected');
  await back(page);
  await expect(page.locator('#restart-button')).toBeFocused();
  await page.locator('#resume-button').click();
  await expect(page.getByRole('button', { name: /Lane 3, column 2, Arc/ })).toBeVisible();
  await page.locator('#pause-button').click();
  await page.locator('#restart-button').click();
  await chooseSquad(page);
  await expect(page.locator('.cell[data-row="2"][data-col="1"]')).toHaveAccessibleName(/empty/);
  await expect(page.locator('[data-bot="arc"]')).toHaveCount(0);
  await expect(page.locator('#energy')).toHaveText('400');
});

test('scouting and drafting follow the selected map and Survival, including offline', async ({
  page,
  context,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      'rva-save-v1',
      JSON.stringify({ unlocked: 4, muted: true, language: 'ru' }),
    ),
  );
  await page.goto('/');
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
  await page.locator('[data-sector="2"]').click();
  await page.locator('#start-button').click();
  const planner = page.getByRole('dialog', { name: 'Соберите отряд' });
  await expect(planner.locator('.eyebrow')).toContainText('Котловина');
  await expect(planner.locator('#scout-vaulter')).toHaveCount(0);
  await planner.locator('#scout-broodpod').click();
  await expect(planner.locator('#scout-report')).toContainText('два маленьких');
  await planner.locator('#pick-fuse').click();
  await back(page);
  await page.locator('#endless-button').click();
  await expect(planner.locator('.eyebrow')).toHaveText('ВЫЖИВАНИЕ');
  await expect(planner.locator('[data-scout]')).toHaveCount(8);
  await expect(planner.locator('.draft-count')).toHaveText('Выбрано 0 из 5');
  await expect(planner.locator('#launch-mission')).toBeDisabled();
  await back(page);
  await expect(page.locator('#endless-button')).toBeFocused();
  await expect(page.locator('[data-sector="2"]')).toHaveClass(/active/);
  await page.locator('#endless-button').click();
  await chooseSquad(page, specialists);
  await expect(page.locator('#wave-label')).toHaveText('ВЫЖИВАНИЕ');
  await expect(page.locator('[data-bot="arc"]')).toHaveAccessibleName(/Дуга/);
});
