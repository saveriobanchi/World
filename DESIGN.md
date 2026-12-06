# The Living Atlas: design

## The world: Fate's Table
The screen is a table. On it lies an engraved chart of a living world, printed on kraft paper and set in teal ink seas. You sit at the table as Fate. You hold a small hand of tarot omens. A folio, the codex, lies open at your right, and a single red thread marks the life you have chosen to follow.

Everything follows from that picture.
- **The chart** is the protagonist and is always full-bleed. Chrome rests on it; it never frames it.
- **Cards** are the one container shape. Each is black, with an ivory outer edge, a hairline inner edge and one gold four-point star. Omens are literal tarot cards with engraved art.
- **The red thread** (`--thread`) is the only saturated colour. It is reserved for Fate: the thread of a followed life, targeting, omens being played, and the selected border.
- **Gold** is for time and honour: the clock, capitals, legends.

## Tokens
| token | value | use |
|---|---|---|
| `--ink` | `#0c0b0a` | table, card faces |
| `--bone` / `-2` / `-3` | `#ece2cf` / `#b8ac97` / `#7d7362` | text, three steps |
| `--gold` / `--gold-hi` | `#cfa960` / `#e9cd8f` | time, honour, active state |
| `--thread` | `#b0453a` | Fate only |
| `--kraft` | `#cbb798` | tooltips, paper accents |
| sea | `#11 1d 21 → #3e5856` | map only |
| realm inks | 18 muted hexes (`BANNER_INKS`) | realms, banners, washes |

## Type
- **Cormorant Garamond** for everything read: names in widely spaced capitals (`.32em`), text at 17px, and italic subtitles and quotes.
- **Jost** 500 for small capitals at 10–11px with `.2em` tracking, used for labels, lenses and figures.
- There are no other faces, and Jost is never set in mixed case at text sizes.

## Shapes and ornament
- Card radius 18px on panels and 12px on omens. Two lines inset by 6px. One star on the crown of important cards.
- Hairlines are 1px in `rgba(222,196,150,.16/.32)`. Tags are notched. No pills in bright colours, no gradients on chrome, no glass blur.
- Icons: game-icons engravings on a 512 grid. Domain emblems are engraved masks tinted with domain inks.

## Layout (desktop)
- **Top left:** the world's name in spaced capitals, its age in italic, then one quiet line of figures (souls, realms, wars).
- **Top centre:** the clock capsule, holding the moon, the date, play and pace.
- **Top right:** a few ring buttons for index, following great events, music, settings and codex. The thread button lives on each character sheet.
- **Left edge:** lenses as a typographic list of small capitals, not icons. The active lens is in gold with a star. Zoom controls sit beneath it, and the lens's legend card sits beside it.
- **Right:** the codex folio. It has five tabs and holds character sheets.
- **Bottom left:** Fate's hand, a fan of up to five omen cards, with the time until the next omen beneath it.
- **Bottom centre:** the atlas of years, a stacked rule of souls per realm across all of history. Dragging on it turns the chart back.
- **Above the atlas:** the thread card, shown only while you follow a life. When you choose an omen, the cast card takes its place, centred above the atlas.
- **Heralds:** one at a time, top centre under the clock, and they never cover the centre of the map for long. An omen arriving in your hand outranks the news.
- **Narrow screens:** the table folds into one column: title, clock, tools, chart, lenses, legend, hand, thread, atlas, codex.

## Motion
Ease is `cubic-bezier(.2,.8,.2,1)`, at 200–500ms. Cards lift on hover. A played card flies to its target, then burns away in a red ripple on the map. There is no bounce or wobble. Reduced motion turns off flights and pulses.

## Voice
The chronicle is a historian: past tense, specific, a little dry. Omens are spoken by Fate in the second person on the card ("Lay this on a city…") and then recorded by the historian in the third person ("Fate laid the Tower upon Velmar.").
