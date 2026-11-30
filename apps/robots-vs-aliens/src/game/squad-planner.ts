import type { Messages } from '../i18n';
import { BOTS, SQUAD_SIZE, missionThreats, type BotKind, type EnemyKind } from './engine';
import { alienIcon, botIcon } from './render';
import type { AlienSkin, RobotSkin } from './skins';
import './squad-planner.css';

export class SquadDraft {
  readonly picks: BotKind[] = [];
  readonly threats: EnemyKind[];
  inspected: EnemyKind;

  constructor(
    readonly sector: number,
    readonly endless: boolean,
  ) {
    this.threats = missionThreats(sector, endless);
    this.inspected =
      this.threats.find((kind) => ['vaulter', 'shellback', 'broodpod'].includes(kind)) ??
      this.threats[0];
  }
}

export function renderSquadPlanner(
  root: HTMLElement,
  draft: SquadDraft,
  t: Messages,
  robotSkin: RobotSkin,
  alienSkin: AlienSkin,
  launch: () => void,
) {
  const roster = Object.keys(BOTS) as BotKind[];
  const copy = t.squad;
  root.innerHTML = `<div class="draft-scroll"><p class="draft-help">${copy.help}</p>
    <section class="draft-scout"><h3>${copy.threats}</h3>
      <div class="draft-threats">${draft.threats.map((kind) => `<button type="button" id="scout-${kind}" data-scout="${kind}" aria-controls="scout-report"><img src="${alienIcon(kind, alienSkin)}" alt=""/><span>${t.enemies[kind]}</span></button>`).join('')}</div>
      <p id="scout-report" aria-live="polite"></p></section>
    <h3>${copy.roster}</h3><div class="draft-roster">${roster
      .map((kind) => {
        const bot = t.bots[kind];
        return `<button type="button" id="pick-${kind}" data-pick="${kind}" style="--unit-color:${BOTS[kind].color}" aria-label="${t.selectBot(bot.name, BOTS[kind].cost, bot.description)}">
        <span class="draft-unit"><img src="${botIcon(kind, robotSkin)}" alt=""/><span class="draft-price"><b aria-hidden="true">ϟ</b> ${BOTS[kind].cost}</span><span class="draft-index"></span></span>
        <strong>${bot.name}</strong><small>${bot.role}</small><span class="draft-description">${bot.description}</span></button>`;
      })
      .join('')}</div></div>
    <div class="draft-footer"><div><span class="draft-count" role="status" aria-live="polite"></span>
      <ol class="draft-slots" aria-label="${t.labels.loadout}">${Array.from({ length: SQUAD_SIZE }, () => '<li></li>').join('')}</ol></div>
      <button type="button" class="primary" id="launch-mission">${copy.launch} <span aria-hidden="true">→</span></button></div>`;
  const launchButton = root.querySelector<HTMLButtonElement>('#launch-mission')!;
  const choices = root.querySelectorAll<HTMLButtonElement>('[data-pick]');
  const scouts = root.querySelectorAll<HTMLButtonElement>('[data-scout]');
  function inspect(kind: EnemyKind) {
    draft.inspected = kind;
    for (const button of scouts)
      button.setAttribute('aria-pressed', String(button.dataset.scout === kind));
    const { behavior, counter } = t.alienGuide.entries[kind];
    root.querySelector('#scout-report')!.textContent = behavior + ' ' + counter;
  }
  function update() {
    const full = draft.picks.length === SQUAD_SIZE;
    launchButton.disabled = !full;
    root.querySelector('.draft-count')!.textContent = copy.count(draft.picks.length, SQUAD_SIZE);
    for (const button of choices) {
      const slot = draft.picks.indexOf(button.dataset.pick as BotKind);
      button.setAttribute('aria-pressed', String(slot >= 0));
      button.disabled = full && slot < 0;
      button.querySelector('.draft-index')!.textContent = slot < 0 ? '' : String(slot + 1);
    }
    root.querySelectorAll('.draft-slots li').forEach((el, index) => {
      const kind = draft.picks[index];
      el.innerHTML = kind
        ? `<button type="button" aria-label="${copy.remove(t.bots[kind].name)}"><img src="${botIcon(kind, robotSkin)}" alt=""/></button>`
        : `<span aria-hidden="true">${index + 1}</span>`;
      const button = el.querySelector('button');
      if (button)
        button.onclick = () => {
          toggle(kind);
          root.querySelector<HTMLButtonElement>('#pick-' + kind)!.focus({ preventScroll: true });
        };
    });
  }
  function toggle(kind: BotKind) {
    const index = draft.picks.indexOf(kind);
    if (index >= 0) draft.picks.splice(index, 1);
    else if (draft.picks.length < SQUAD_SIZE) draft.picks.push(kind);
    update();
  }
  for (const button of choices) button.onclick = () => toggle(button.dataset.pick as BotKind);
  for (const button of scouts) button.onclick = () => inspect(button.dataset.scout as EnemyKind);
  launchButton.onclick = launch;
  inspect(draft.inspected);
  update();
}
