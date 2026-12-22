# Dạo Việt data notes

This is an independent static preview. It does not publish to, merge into, or overwrite the official site.

## Inputs checked

- Base platform branch: `aistudio/platform` (`ce11ce32e271907969bf83af1f364448a7bce335`).
- Editorial reference: `arena/claude-editorial-77-reference-20261222` (`64700f87b1c27bc3af0782923f4ad05fb00c57ee`). Its 77-place dataset and language maps were checked against the expanded records.
- Cinematic reference: `arena/claude-cinematic-214-reference-20261222` (`2426043e114badfef300a3f671acfa7cb4c77cf9`). Its image handoff and preloaded scene-transition approach informed the motion implementation; the interface here is independently designed.
- Expansion reference: `arena/claude-expansion-reference-20261222` (`5efa3e2ccab5facb3089aba7cb208e4760cea811`). `src/data/places-full.json` and its build report supplied the 237-place, 31-region dataset.

## Counts and limits

- 237 place records across 31 regions, including all 77 legacy IDs checked against the editorial reference.
- The reference build report lists 204 records with coordinates, 193 with image metadata, and 220 with source records. The remaining records are not given invented coordinates or photos.
- Place coordinates retain their `coordSource`, type, and precision note. The map omits entries without coordinates and shows the source for each selected pin.
- Original records carry richer editorial notes. Expanded records can have shorter descriptions and fewer sources. Check current opening, access, and operating details with the linked source before travelling.
- Verified translations from the editorial reference are applied to legacy content where a matching translation exists. The interface is translated into Vietnamese, English, Simplified Chinese, Korean, and Japanese; expanded place prose remains Vietnamese until a verified translation exists.

## Static and network behavior

The place and region JSON ships with the application bundle. Favorites, trip selection, the planner, journal entries, and feedback drafts use browser local storage. Map tiles come from OpenStreetMap; uncached Wikimedia photographs require a network connection. If an external photograph fails, the page keeps its source link and shows an explicit fallback.