# Artwork, audio, and fonts

## Game artwork

The game bundles original artwork made for Robots vs Aliens with the built-in OpenAI ImageGen tool. Each generation used a text prompt. The shipped WebP files are the source assets for the game build.

| Asset under `src/assets/` | Game use                                                                                                                                                         | Packaging                                                                                                         |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `command.webp`            | The title screen places live menu controls over the dark left side. The ivory walker occupies the right side.                                                    | 1440 × 810, WebP quality 85                                                                                       |
| `perimeter.webp`          | The renderer paints the landscape behind the 9 × 5 defense platform and caches them together. Lane numbers, tiles and targets use game coordinates.              | 1200 × 600, WebP quality 85                                                                                       |
| `units/*.webp`            | Eight robots and eight alien species. Squad cards, the field guide and placement previews share the portraits used in combat. | Sixteen transparent WebPs at quality 89, each at most 224 px on its longest edge. The standard portraits total 447,262 bytes. |

The master unit sheet measured 1983 × 793 pixels. Its top row contained Pulse, Spark, Frost, Nova and Bastion from left to right. Its bottom row contained Scout, Runner, Brute, Spitter and Overlord in the same order as the game definitions. Each unit was cropped to its silhouette with a small margin, reduced with Lanczos resampling and saved with its alpha channel. Right-facing robots and left-facing aliens communicate the direction of attack.

The Canvas renderer draws lighting, recoil, hit flashes, shadows, projectiles, particle streaks, energy pickups, health bars and selection feedback over the cached platform. Reduced motion suppresses combat flashes, ambient motion and particle streaks. Animated transforms do not change simulation hitboxes.

Vite resolves these local images into the production build. The service worker precaches the emitted files for subsequent offline browser sessions. Capacitor packages the same build inside the Android app, so the first native launch can display art offline. The game never calls an image generator during play.

## Image generation prompts

### Mission specialists in 1.9.0

Two original transparent 1536 × 1024 sheets were generated for the game with OpenAI ImageGen. Each used three columns and two rows of separate, side-facing subjects, with broad silhouettes, upper-left light and a slightly elevated camera. The robots face right. Arc carries twin copper resonators, Fuse sits low around an amber pressure plate, and Mender reaches with a repair torch and split pincer. The left-facing aliens have anatomical landmarks visible at battlefield size. Vaulter has folded spring legs, Shellback has a raised dome of overlapping plates, and Broodpod carries three translucent eggs.

The first sheet uses pale factory alloy and violet native chitin. The second supplies separately illustrated Foundry machines in worn ivory, copper and vermilion and Riftborn aliens in obsidian, coral and pale bone. The twelve portraits were cropped around each silhouette, resampled with Lanczos and encoded as transparent WebPs at quality 89. Cobalt and Ember use the existing palette baker, which accepts unit keys to regenerate a subset. The eighteen new portraits across finishes occupy 411,076 bytes. [Palette baker](../scripts/generate-skins.mjs)

### Campaign landscapes added in 1.3.0

Each landscape in `src/assets/sectors/` started as an individual 1774 × 887 raster. Each shipped image is 1200 × 600 pixels, encoded as WebP at quality 82. Together, the four files occupy 441,814 bytes. The renderer composites the active scene into one backing canvas. First Contact and Survival use the original perimeter.

<details>
<summary>Exact prompts for the four campaign sectors</summary>

Each request started with the following shared text, followed by its scene description.

Use case: stylized-concept. One panoramic 2:1 full-bleed environmental background for Robots vs Aliens: Last Outpost, a polished adult science-fiction lane defense game on Kepler-186f. Naturalistic cinematic matte painting with physically coherent side light, textured surfaces and layered atmospheric depth. A gameplay board will obscure the central rectangle from 13–88% across and 24–84% down; put the characteristic horizon and landmarks in the TOP QUARTER and the side margins, render quieter foreground terraces below. Straight, level horizon. Clean, strong large shapes that remain distinct at phone scale. The illustration alone contains no combat units, people, text, logos, UI, guns, grids or overlays.

**dust-and-echoes** — The Badlands in a sprawling ochre dust storm: wind-eroded basalt mesas and collapsed radio dishes at the edges, one massive naturally eroded sandstone arch near the upper right, an amber sun peeking out behind drifting clouds of dust. The ground is swept rust-red stone and dry regolith scattered with fragments of a long-abandoned outpost. Heavy burnt-sienna shadows and pale gold light. Open-air and silent.

**the-hollow** — Crystal Basin seen from inside a huge geological hollow, with an arched dark cavern ceiling opening into a glacial turquoise sinkhole across the top. Tall asymmetric mineral columns at the sides, irregular fractured quartz with lilac tips and real internal scattering, cold reflected blue light in shallow black water across the foreground. Restrained silver caustics, shafts of natural light through rock. Large clear mineral forms, an airless subterranean observatory mood.

**iron-horizon** — Relay Nine, a monumental weather-beaten industrial relay yard after a squall. Strong graphic silhouette of one tilted giant rusted radar array high on the far LEFT, a line of small service towers and an overhead cable cutting across a pale steel-blue storm front. Warm sodium amber practical lights and rain-slanted streaks, dark weathered navy steel deck with rainwater and atmospheric steam along both sides. Use broad side light and industrial scale. Wide open ground, detailed and tangible materials.

**last-light** — The Nest: an ominous alien basalt caldera at total eclipse, a thin brilliant copper eclipse corona high on the right, an enormous serrated obsidian rib formation at the left silhouetted in low crimson horizon glow. Magenta-red molten light threads between black, chitin-like basalt spires. Dark volcanic apron with subtle ash in the foreground. Surreal and geological; eerie, high contrast, restrained deep garnet and ember color, no gore and no living creatures.

</details>

<details>
<summary>Command screen</summary>

Use case: stylized-concept. Asset type: full-bleed 16:9 landscape key art for the existing original mobile lane defense game Robots vs Aliens: Last Outpost. Wide cinematic environmental illustration, sophisticated hard-surface science fiction, richly painted photoreal detail, deep petrol teal predawn industrial landscape, burning coral sunrise along distant horizon, strong ice-blue practical lights and a violet alien rift. On the RIGHT half only, one striking asymmetrical, heavily armored unmanned defense walker, visible large upper body turned three quarters to camera and gun aimed toward distant incoming chitinous alien silhouettes on extreme right. Make a distinctive peaked, angular, worn ivory armor mantle over dark machined joints, narrow turquoise optical slit, utilitarian hardpoint. No face, humanoid pilot, mouth or cartoon eyes. In the far distance ringed planet and orbital infrastructure in haze add scale. All important highlights and subjects in right 58% and middle height. Left 42% is dark atmospheric muted teal industrial negative space for overlaid live menu, no subject there. Frame like a premium science-fiction paperback cover, material wear and rim light, dramatic readable silhouette on small screens. No text, typography, logotypes, interface, watermarks, borders or badges.

</details>

<details>
<summary>Battlefield environment</summary>

Use case: stylized-concept. Asset type: environment backdrop for a tactical defense game. Panoramic ultra-wide landscape matte painting, cinematic science fiction setting, isolated frontier outpost on distant ringed planet's moon, mature and colorful. Long horizontal composition. First 30% of image height must contain the most important visuals: luminous partial ringed planet upper left, sweeping rings and a distant rust-coral dawn behind flat jagged horizon and slender relay antennas, far right edge an iridescent violet aurora/rift. Teal-black steel structures and worn basalt canyon cliffs frame extreme sides. Foreground center and bottom are quiet, dark open industrial apron, subtly luminous turquoise edge lights, storm mist. Photorealistic PBR environmental concept art, carefully layered painterly atmospheric perspective and realistic scale. No creatures, characters, mechs, turrets, people, lettering, tiles, drawn game grid, UI, logos or watermarks. The game draws all tiles, characters and interface over this separately. Wide 2:1 or wider full bleed frame.

</details>

<details>
<summary>Combat units</summary>

Use case: stylized-concept. Asset type: transparent master sprite sheet for a mature original science-fiction Android lane-defense game. Wide landscape 5:2 aspect ratio, exactly five equal columns by two equal rows, ten isolated full body side-profile units. Every unit entirely inside its own invisible square cell, centered, even scale, generous transparent gutter, no overlap, all feet approximately on same local baseline. This is usable game sprite artwork, not a design sheet: truly transparent background, no background, no panel borders, no grid lines, no page, no writing, no labels, no numerals, no swatches, no branding, no watermark. Art direction: layered gunmetal, worn ceramic alloy, etched armor, bright local practical lights, teal-white rimlight, rich colored accents, natural industrial and alien anatomy. Sharp three-quarter side silhouettes, high-value rim and readable color blocks for very small screen sizes; realistic sophisticated hand-painted science-fiction key art like a premium strategy game. Top row MUST have exactly five industrial robot emplacements all facing RIGHT: column 1 a squat angular biped sentry on articulated legs with a long horizontal lime-accented plasma gun and wedge sensor pod; column 2 three-legged amber fusion generator with raised paired dark-gold photovoltaic fins and luminous central coil; column 3 a cyan cryogenic skimmer with a fork-shaped cryo lance pointed right and white coolant tanks; column 4 heavy purple artillery tracked chassis with a large elevated oblique mortar barrel pointing upper-right; column 5 a broad burnt-orange faceted shield wall robot with forearm barricade, wedge armored plating, and chunky anchor feet. Bottom row MUST have exactly five dangerous non-humanoid alien organisms all facing LEFT: column 1 a lean violet four-legged blade-backed predator with a pointed head and hooked mandibles; column 2 a fast coral-magenta low-slung sprinting mantis beast with sweeping scythe limbs and trailing spines; column 3 stout armored purple rhinoceros arthropod with ivory wedge ram crest, weight-bearing forelegs and layered shell armor; column 4 jade poison-spitting insect-beast with green aerosol sacs and a tubular narrow head pointing left; column 5 taller domineering crimson alien with armored crown horns, sabre foreclaws and rose bioluminescent channels. No cute faces or bulging round eyes, no humanoid faces, no toy proportions. All units complete and unobscured. No separate floating rocks, no smoke, no shadows outside silhouettes, no detached projectiles, no fighting between cells. Exactly ten sprites total.

</details>

## Robot and alien finish variants

The examples in `src/assets/skins/` derive from this project's ten original transparent unit illustrations. Cobalt ceramic remaps the armor to a blue material while retaining bright emitters. Ember brood remaps the alien carapaces to warm reds and amber. [The offline generator](../scripts/generate-skins.mjs) preserves the input dimensions and transparent silhouettes. The ten WebPs add 361,284 compressed bytes. Subsequent art work is tracked in the [animation and skins handover](../ART_HANDOFF.md).

## Foundry and Riftborn artwork in 1.5.0

An original 1983 × 793 transparent sheet was generated for this game with OpenAI ImageGen. The prompt called for five right-facing machines in graphite, worn ivory ceramic and burnished copper above five left-facing organisms in obsidian chitin, pale bone and coral light. It specified a horizontal rifle, amber radiator, swept cryo fins, elevated mortar and ballistic shield for the robots. The alien references called for a split sensory crest, a needle-snouted sprinter, a plated ram, a phosphor throat sac and a horned apex predator. The ten portraits and their animation derivatives use this project's own artwork. There are no external stock assets or third-party character licenses in these families. [Full lineup](screenshots/foundry-lineup.webp)

Each silhouette was bounded at alpha above 13/255, padded by four source pixels, then Lanczos-resized to a longest edge of 224 px. Transparent WebP portraits use quality 89. The pairs below follow the rows of the master. Filenames under `src/assets/skins/` use the faction ID followed by the unit key.

| Foundry unit | Pixels | Bytes | Riftborn unit | Pixels | Bytes |
| --- | ---: | ---: | --- | ---: | ---: |
| Pulse | 224 × 168 | 17,716 | Scout | 224 × 130 | 18,730 |
| Spark | 224 × 211 | 24,702 | Runner | 224 × 114 | 14,040 |
| Frost | 224 × 108 | 12,386 | Brute | 224 × 148 | 19,490 |
| Nova | 224 × 183 | 17,988 | Spitter | 224 × 123 | 14,924 |
| Bastion | 201 × 224 | 19,810 | Overlord | 224 × 189 | 26,186 |

### Alien walks and attacks

Each species has 24 walking poses and 24 attack poses for each of the three finishes. All frames derive from the existing illustrated portraits. Two hand-authored sets of joint positions fit the Native and Riftborn silhouettes. Ember shares Native anatomy. The offline exporter bends each leg at its knee, holds or lifts the toe, and articulates the chest, jaw, crest and tail. The Spitter also expands its throat before releasing acid. [Anatomy and keyframes](../scripts/alien-rigs.mjs)

Run `node scripts/generate-strides.mjs` with Playwright Chromium installed. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` for a system browser. The exporter bakes around the foot anchor (79, 118) in a 158 × 144 work area at reference size 88. It trims transparent margins, leaves a pixel gutter and packs the poses into a transparent WebP at quality 84. Commit all three sheets together with the generated frame coordinates. Each sheet has 384 frames, arranged by species in the order Scout, Runner, Brute, Spitter, Overlord, Vaulter, Shellback and Broodpod. Each species has a walking clip followed by an attack clip. Each entry contains the source rectangle and the signed offset from the ground anchor. Broodlings use the equipped Scout animation at a smaller size. [Exporter](../scripts/generate-strides.mjs) · [Frame coordinates](../src/assets/motion/poses.json) · [Stride lengths](../src/game/gaits.json)

| Sheet | Dimensions | Compressed bytes | Decoded RGBA |
| --- | ---: | ---: | ---: |
| `standard-stride.webp` | 1536 × 2396 | 2,418,342 | 14.04 MiB |
| `ember-stride.webp` | 1536 × 2396 | 2,380,702 | 14.04 MiB |
| `riftborn-stride.webp` | 1536 × 2141 | 1,726,208 | 12.54 MiB |

The three sheets total 6,525,252 bytes, an increase of 2,229,840 bytes over the five-species sheets in 1.8.0. Combat references the equipped brood’s sheet and draws one cropped frame per alien. The earlier comparison clip uses the game renderer and advances real battles at 60 simulation steps per second. The left column follows unopposed aliens and the right places a Bastion in each alien’s attack range. [Animated comparison](screenshots/alien-motion.webp)

## Outpost turf in 1.7.0

The grass texture is an original ImageGen asset. The brief called for a directly overhead view of fine, clipped alien meadow grass, moss and silver mineral flecks in diffuse daylight. The 1536 × 1024 source was resampled to 900 × 600 and encoded as WebP at quality 74. The renderer draws the entire surface once on the terrain canvas, then adds five mowing bands, planting marks and irrigation seams. A green painted surface supplies the markings while the texture loads. [Bundled texture](../src/assets/fields/outpost-turf.webp) · [In-game capture](screenshots/wide-arena-landscape.webp)

## Battlefield materials in 1.6.0

Copper foundry and Polar relay are original floor materials generated for this game with OpenAI ImageGen. The brief asked for two independent overhead industrial panels with quiet centers. The foundry uses worn gunmetal, copper scoring and cooling louvers. The relay uses slate ceramic, titanium edging and icy glass channels. The resulting 1774 × 887 atlas was split at its midpoint. Each 887 px square was resampled to 320 × 320 and encoded as WebP at quality 83.

The two files total 31,720 bytes. The renderer varies their orientation across the 45 tiles and draws lane seams and edge markings into the cached sector background. Each skin also has authored borders and a base color available during loading or after a failed decode. [Foundry in play](screenshots/field-copper-foundry.webp) · [Relay in play](screenshots/field-polar-relay.webp)

## Launcher and interface

The original launcher emblem is an angular ivory helmet around a continuous cyan sensor slit, with two coral service markings. The vector source is [public/icon.svg](../public/icon.svg). Android themed launchers use the matching [monochrome vector](../android/app/src/main/res/drawable/ic_launcher_monochrome.xml).

From this app's directory, run `node scripts/generate-icons.mjs` after installing the Playwright Chromium browser. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` when using an existing compatible browser. The generator renders the 192 px, 512 px and maskable web PNGs plus the legacy, round and adaptive foreground PNGs at all five Android launcher densities. Update the monochrome vector when changing the silhouette.

Screenshots in `docs/screenshots/` are game captures. See [TESTING.md](../TESTING.md) for the distinction between physical device, browser and historical evidence.

## Audio and type

The game synthesizes sound effects with Web Audio oscillators and gain envelopes in `src/game/audio.ts`. The current release contains no music track or sampled audio.

Local Fontsource packages provide Barlow Condensed, DM Sans, Space Mono and the Cyrillic subset of Roboto Condensed (600 and 700) under the SIL Open Font License. [Bundled license notices](../public/licenses/) name the font copyright holders and ship with the offline build.

The native host uses Apache-2.0-licensed Capacitor code and the Gradle wrapper. Dependency license notices remain in their respective packages.
