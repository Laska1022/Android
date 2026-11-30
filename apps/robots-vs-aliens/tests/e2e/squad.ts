import type { Page } from '@playwright/test';
import { STARTER_SQUAD, type BotKind } from '../../src/game/engine';

export async function chooseSquad(page: Page, picks: readonly BotKind[] = STARTER_SQUAD) {
  for (const kind of picks) await page.locator('#pick-' + kind).click();
  await page.locator('#launch-mission').click();
}
