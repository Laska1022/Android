# Changelog

## 1.9.1 · December 1, 2026

- Bastion intercepts acid when deployed on a Spitter that has just crossed the center of its tile. Spark and other robots behind it stay protected. [Combat reproduction](docs/KNOWN_BUGS.md#spitter-acid-bypasses-bastion-at-close-range)

## 1.9.0 · November 30, 2026

- Preview the invading species and pick five of eight robots before each campaign sector, retry or Survival run. The card bank follows pick order, including keyboard shortcuts 1–5. During waves, each model recharges independently after placement. [Squad picker](docs/screenshots/mission-squad.webp)
- Arc chains lightning through shields and into a nearby second alien. Fuse arms in three seconds and detonates once. Mender repairs the most damaged robot directly beside it.
- Vaulter jumps the first defender, Shellback carries a shield and Broodpod releases two fast hatchlings on defeat. Inspect them in the bilingual field guide or tap their portraits while drafting. The new units ship with all faction finishes and offline artwork.

## 1.8.0 · November 28, 2026

- **Field guide → Aliens** shows five species in the equipped skin, with base health, attack behavior and a defense tip in English and Russian. Walk and Attack play two cycles of the actual combat animation. The guide pauses a live battle and works offline. [Russian portrait view](docs/screenshots/alien-guide-portrait.webp) · [English landscape view](docs/screenshots/alien-guide-landscape.webp)
- An explicit Reduced motion choice survives a reload. **Use device setting** restores live updates from the operating system. Reduced motion keeps the portrait and defense advice visible.
- Arrow keys stay in their lane and column at the edge of the arena. On narrow portrait phones, Guide and Pause have separate touch targets, including with the Russian controls.

## 1.7.0 · November 27, 2026

- The default battle view fills the screen. Five robot cards sit above the nine-column field. Each lane has a numbered defense dock and a clear entry from the right. On a 775 × 364 landscape phone the playable grid grew from 514 × 202 to 631 × 240 CSS pixels. Choose Settings → Battle layout → Classic console for the original framing. [Landscape battlefield](docs/screenshots/wide-arena-landscape.webp) · [Desktop battlefield](docs/screenshots/wide-arena-desktop.webp)
- Outpost turf gives new games five planted lanes. Existing campaigns keep their field finish. Choose any of the four materials in Settings. Unit proportions are preserved through rotation. [Portrait battlefield](docs/screenshots/wide-arena-portrait.webp)
- Two tabs can now save different skin choices at the same time on browsers without Web Locks. The game merges both choices and keeps campaign progress.
- Russian is available throughout the game, including sector briefings, skin names, lane warnings, energy pickups, battle results and screen-reader labels. Russian-speaking devices start in Russian. Choose **Settings → Language → Русский** to switch manually. The language can change during a mission and stays available offline. [Command screen](docs/screenshots/russian-command.webp) · [Language setting](docs/screenshots/russian-settings.webp)
- On a Russian keyboard, Й selects the orbital strike, К selects recycling and У collects energy. The field guide lists both keyboard layouts. [Russian battlefield](docs/screenshots/russian-battle.webp)
- Includes the 1.6 expanded battlefield and energy controls alongside the 1.5.3 cross-tab save and close-range combat fixes. Older campaigns retain their unlocks, stars and cosmetics.

## 1.6.0 · November 27, 2026

- Expanded lanes gives the fight more screen space by default. Settings → Battle layout → Classic console restores the original framing. Both layouts keep all nine columns and five lanes reachable.
- Choose Sector alloy, Copper foundry or Polar relay in Settings → Battlefield skin. Each choice works across the campaign and Survival and is available offline. [Copper foundry](docs/screenshots/field-copper-foundry.webp) · [Polar relay](docs/screenshots/field-polar-relay.webp)
- Tap a gold bolt to collect its 35 energy. Each pickup has its own touch target and supports keyboard activation. Collect and E still collect every available drop.

## 1.5.3 · November 27, 2026

- Changing a setting in an older tab preserves the best score, sector unlocks, stars and other preferences saved in another tab.
- A defender placed on an approaching alien can hit it at point-blank range. Pulse now hits the Scout crossing its tile in First Contact.

## 1.5.2 · November 27, 2026

- Android Back now pauses and resumes a mission, dismisses Settings and the field guide, and returns to command after a win or loss. Holding Escape on a keyboard triggers one action per press.
- The same APK includes the second AI’s 24-frame walks and attacks for every alien and all three alien finishes. The warning arrow stays clear of enemies entering the last column. [Animation preview](docs/screenshots/alien-motion.webp)
- The offline asset list uses the same URL paths when built on Windows and Linux.

## 1.5.1 · November 27, 2026

**Public animation build.**

- Scouts snap their jaws, Runners rake with their forelimbs, Brutes ram, Spitters draw back to launch acid, and Overlords sweep their claws. All three alien skins animate while walking and while attacking a defender. Frost slows their stride, 2× speeds up combat and pause holds the current pose. [Watch the animations](docs/screenshots/alien-motion.webp)
- Moved the incoming-lane chevron to the outer edge so it clears a Scout entering the last column.

**Redmi integration build at `9be2de4`.**

- Integrated the second developer’s 1.5.0 Foundry and Riftborn work with Android Back navigation. Both skin families, their animations and their original commits are included.
- Android Back pauses and resumes missions, dismisses dialogs and returns from a completed mission to command. The command screen delegates Back to Android. Holding Escape on a keyboard performs one action per press.

## 1.5.0 · November 26, 2026

- Equip **Foundry ceramic** robots and **Riftborn obsidian** aliens independently in Settings. All ten classes have new silhouettes. Both families ship offline alongside the Factory alloy, Cobalt ceramic, Native carapace and Ember brood finishes. [Unit lineup](docs/screenshots/foundry-lineup.webp)
- Pulse and Nova recoil against their mounts, Frost hovers, Spark brightens before payout, and Bastion braces on impact. Each alien species has a distance-driven gait and an attack pose. Pause holds the pose and reduced motion uses still portraits. [Combat animation](docs/screenshots/foundry-riftborn.webp)

## 1.4.0 · November 26, 2026

- Android opens horizontally by default in either landscape grip. Settings now offers a saved **Follow phone** option. Switching orientation keeps the current battle and placed robots.
- An amber marker shows the lane of the next alien before it enters. Cadet also identifies the alien type. Veteran and Survival show only its lane. The opening Scout is visible during preparation.
- Independent robot and alien skin selectors update the battlefield and the related interface art. Factory alloy and Native carapace remain the defaults. Cobalt ceramic and Ember brood provide ten alternate unit sprites. Earlier saves keep their progress.
- Added offline selection, saved preference, native bridge and warning tests, plus a [dedicated handover](ART_HANDOFF.md) for the second AI developing animation and new skin families.

## 1.3.0 · November 26, 2026

- Added four campaign landscapes for Dust & Echoes, The Hollow, Iron Horizon and Last Light. Each has its own platform lighting and rift color. First Contact and Survival use the original perimeter.
- Selecting an unlocked sector shows its location and mission briefing before deployment. The battlefield's accessible name identifies the deployed mission.
- Bundled every sector image for Android and offline browser play. The renderer keeps one terrain canvas, shows a playable fallback while loading and ignores image responses from earlier missions.

## 1.2.0 · November 25, 2026

- Replaced the original command and battlefield scenery with an illustrated industrial outpost. Ten transparent WebP sprites give each robot and enemy a distinct silhouette. Cards, the field guide and deployment previews share the battlefield art.
- Added weapon trails, recoil, hit lighting, grounded shadows and clearer health feedback. The renderer caches the terrain and light textures. Reduced motion suppresses combat flashes and ambient effects.
- Updated the menu, loadout, native launcher and web app icons. The battlefield highlights the first patrol's lane, and the tactical controls adapt to the screen width. All visuals ship in the Android bundle and browser offline cache.

## 1.1.0 · November 25, 2026

- Added Cadet and Veteran campaign difficulty. Cadet gives players time to set up a defense in First Contact before sending the opening wave. Veteran and Survival retain the original combat pace.
- Added support for the difficulty preference in local saves while retaining earlier campaign unlocks and star ratings.
- Cadet starts with 400 energy in sector one and 375 in sector two, then returns to the original 325. Waves contain two fewer enemies in sector one and one fewer in sector two. The first patrol has five scouts and begins in lane three. A placement prompt updates when that lane is covered.
- Fixed a scoring error that awarded kill credit and resources for aliens that breached the core. Added normal-budget campaign tests at three seeds and checks for Veteran and Survival pressure.

## 1.0.0 · October 27, 2026

- Introduced the five-sector campaign, Survival, five robot classes, five enemy types, an orbital strike, lane sweepers and collectible energy.
- Shipped an offline-capable web build and a Capacitor Android debug build with local progress, keyboard and touch controls, synthesized effects and reduced motion. Original game commit `3fe9e0f`.
- On October 29 the game moved under `apps/robots-vs-aliens/` at `0bd8a70`. The move kept the game and package identity intact.
