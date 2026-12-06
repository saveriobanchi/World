# The Living Atlas: design

## The world: Fate's Table
The screen is a table. On it lies an engraved chart of a living world, printed on kraft paper and set in teal ink seas. You sit at the table as Fate. You hold a small hand of tarot omens. A folio, the codex, lies open at your right, and a single red thread marks the life you have chosen to follow.

Everything follows from that picture.
- **The chart** is the protagonist and is always full-bleed. Chrome rests on it; it never frames it.
- **Cards** are the one container shape, and they are rare. Each is black, with an ivory outer edge, a hairline inner edge and one gold four-point star. Omens are literal tarot cards with engraved art. Anything that is only a label (lenses, legend, prophecy, the atlas of years, a card's reading) is set as type in the chart's dark margins, over a soft veil, never boxed.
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
- **Left margin:** a veil darkens the chart's left edge. On it, lenses are a typographic list of small capitals, not icons; the active lens is in gold with a star. The legend follows under a hairline, without a card. The margin fades while the hand is raised or an omen is being cast.
- **Right:** the codex folio. It has six tabs (Chronicle, Realms, Figures, Fate, Ages, Almanac) and holds character sheets. Zoom is a column of three rings at the chart's edge beside it.
- **Bottom left:** the prophecy line (a wax seal, its deadline in red small capitals, the words in italic), then *Fate's hand* with the time until the next omen, then the hand itself. The fan rests half below the table's edge and rises when the pointer reaches it. While it is raised, the card under the pointer is read aloud in the margin above it. Sealed cards show the deck's back under a red wax seal.
- **Bottom centre:** the atlas of years, a slim, boxless stacked rule of souls per realm across all of history. Dragging on it turns the chart back.
- **Above the atlas:** the thread card, shown only while you follow a life. When you choose an omen, the cast card takes its place, centred above the atlas.
- **Heralds:** one at a time, top centre under the clock, and they never cover the centre of the map for long. Fate's heralds (a sealed omen, a prophecy spoken, kept or failed) outrank the news.
- **Overlays:** only two, both centred on the darkened table and without a card: *choose an omen* (the broken seal, two or three cards dealt face up) and the *first-seat introduction* (three plates: Watch, Lay omens, Follow & foresee).
- **Casting:** the table darkens by 30%, and every valid target is picked out in red: a pulsing ring on each town, a star over each capital. The slip under the pointer names the target or says why it can't take the card.
- **Narrow screens:** the table folds into one column: title, clock, tools, chart, lenses (one centred row), legend, prophecy and hand (fanned, fully shown), thread, atlas, codex. Overlays become full-screen columns.

## Motion
Ease is `cubic-bezier(.2,.8,.2,1)`, at 200–500ms. The hand rises as one, then the card under the pointer lifts. Sealed cards glow slowly. Chosen cards are dealt in with a short stagger. A played card flies to its target, then burns away in a red ripple on the map. There is no bounce or wobble. Reduced motion turns off flights and pulses.

The chart itself is alive, but only where something happens. Every effect is anchored to an event at its place on the map, and drawn in the chart's own materials: ink spatter, smoke, embers, watercolour washes and engraved stamps. Light (rays, flashes, aurora) is added, never painted over the paper. Effects scale with the event's weight: a skirmish puffs, a battle of thousands bursts and shakes the table. Ambient life (ships, caravans, whales, snow, leaves) is sparse and slow, so the eye rests on the chart and goes to the news.

## Voice
The chronicle is a historian: past tense, specific, a little dry. Omens are spoken by Fate in the second person on the card ("Lay this on a city…") and then recorded by the historian in the third person ("Fate laid the Tower upon Velmar."). Claude writes in the historian's voice for the Unwritten, and in the voice of the world's own people, told by the fire, for legends. What Claude writes is always shown as plain text, never as markup.
