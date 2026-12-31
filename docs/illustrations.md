# Illustrations

Styles are chosen in Settings. In some of them habits aren't plants. Each folder in `public/art` has the same files:

| Style | Folder | Habits are |
| --- | --- | --- |
| Soft light (default) | `soft-light` | plants |
| Painted meadow | `painted-meadow` | plants |
| Grid City | `grid-city` | machines |
| Paper Valley | `paper-valley` | origami figures |
| Deep Reef | `deep-reef` | sea creatures |
| Little Cosmos | `little-cosmos` | planets |
| Lantern Alley | `lantern-alley` | little shops |
| Gion Street | `gion-street` | small Japanese wonders |

- `<scene>-<width>.webp`: the scenery without flowers at sunrise, day, sunset and night.
- `bloom/<scene>-<species>-<width>.webp`: each species' flowers, transparent. They open over the scenery when a habit is done.
- `plants/<species>-<0..3>.webp`: sprout, young plant, bud and bloom.
- `preview/<scene>-<width>.webp`: the pictures shown in Settings, in full bloom and with no text.
- `edge.svg`: the shape that joins the meadow to the page.

To change one, replace the file keeping the same name and proportions. To add a style, add its name to
`ART_STYLES` in `src/domain/entities.ts`, its folder and widths to `src/features/scene/art.ts`, and its
name to both languages. Optionally, it can have its own colors, corners and title font in a file in
`src/app/styles`, and its own words in `src/i18n/style-words.ts`.
