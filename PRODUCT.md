# The Living Atlas: product

## What it is
A fantasy world that lives on its own. It is generated from a seed and simulated season by season: peoples, realms, dynasties, wars, faiths, plagues, monsters, heroes and great works. The visitor watches history happen on an engraved map and reads it in a chronicle. The visitor can also take part, as Fate.

## Who it is for
People who like to watch systems unfold, such as players of Dwarf Fortress legends mode, CK3 or WorldBox, worldbuilders and readers of fantasy histories. They leave it running in a tab, come back, and want to know what happened while they were away. They also want to nudge things now and then to see what follows.

## The visitor's success
- **Watching:** they can follow history without effort. They see where things happen, read why, and come to care about particular realms and people.
- **Taking part:** now and then they play an omen and watch its consequences spread. They are never required to act, and the world never waits for them.
- **Returning:** the world kept going while they were away, and it tells them what changed.

## Surface modes
- **The table** (map, cards, clock): Experience. The world leads and the interface recedes.
- **The codex** (chronicle, realms, figures, sheets): Read. It is structured for comprehension and worth staying in.
- **Genesis and settings:** Operate. Clear, quick and familiar.

## Principles
- The world is the protagonist. Chrome never competes with the map.
- Every number has a story behind it. Prefer a sentence to a statistic.
- Fate is light-handed. Omens bend history but never script it, and every omen's consequences are simulated, not staged.
- Nothing is lost. The world remembers, and the atlas can be turned back to any decade.

## Constraints
- A single HTML file with no server. It runs offline once loaded (fonts degrade gracefully). The save lives in localStorage.
- It must stay smooth at 60 fps on a laptop while the simulation runs at up to 8 seasons a second.
- Art is either generated (Higgsfield, see assets/) or drawn by code. Symbols come from game-icons.net (CC BY 3.0).
