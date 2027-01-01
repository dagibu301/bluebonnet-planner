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
- `motion/`: the pieces that move, which the scenery images don't include.
- `edge.svg`: the shape that joins the meadow to the page.

On the home page the scenery moves a little: one or two slow movements, and a small surprise a few seconds after opening
the app and then every minute or two.

| Style | Always | Now and then |
| --- | --- | --- |
| Soft light | the windmill, the smoke, the glow of the sun | a fish leaps |
| Painted meadow | light on the river, the smoke | the oak drops a leaf |
| Grid City | light on the river | the train goes round, or the cat flicks its tail |
| Paper Valley | the clouds sway | a paper plane goes by |
| Deep Reef | the whales breathe, the light shifts | bubbles rise |
| Little Cosmos | the moons follow their orbits | a shooting star, at night |
| Lantern Alley | the string of lights | the cat moves its tail |
| Gion Street | petals, leaves or snow, depending on the hour | a breeze in the curtains |

Each style has its component in `src/features/scene/motion`, and the rules they share are in `src/app/styles/motion.css`.
Everything stops on the other pages, when "Moving scenery" is off in Settings, and for people who ask their device for
less motion.

To change one, replace the file keeping the same name and proportions. To add a style, add its name to
`ART_STYLES` in `src/domain/entities.ts`, its folder and widths to `src/features/scene/art.ts`, what moves in it to
`src/features/scene/motion`, and its name to both languages. Optionally, it can have its own colors, corners and title
font in a file in `src/app/styles`, and its own words in `src/i18n/style-words.ts`.
