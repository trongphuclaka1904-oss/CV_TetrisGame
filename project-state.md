# Project state

## Current revision

design-spec-v13

## User-approved requirements

- Shared header and footer for all pages.
- VP logo inspired by Tetris blocks.
- Collapsible sidebar with icon-only default state.
- Camera check is part of the Play preparation flow.
- Two-hand camera control or keyboard control during play.
- Login required to save history and scores.
- username is unique.
- display_name may be duplicated.
- PostgreSQL stores project data.
- user_id is the relational identifier for history and scores.
- AI Lab is a separate presentation page.
- The left hand only sets the orientation of the falling piece.
- The next-piece queue is preview-only and advances only after the current piece lands. Players cannot swap or skip pieces.

## Files changed

- README.MD
- assets/logo-vp-tetris.svg
- project-state.md
- concepts/play-page-concept-light-v2.svg
- concepts/play-page-concept-dark-v2.svg
- concepts/pages/*.svg

## Backup

- D:\máy học\CV_TetrisGame\.project-backup\2026-12-21-before-design-spec

The pre-existing empty README.MD was copied there before editing and verified with SHA-256.

## Verification

- Confirmed the project path exists.
- Confirmed the original README backup matches the source before editing.
- Confirmed the acceptance-test document and logo asset exist after editing.
- No files outside D:\máy học\CV_TetrisGame were created or modified by this task.

- README.MD was rewritten as a visual specification with icon-based diagrams and navigation sketches.


- Added concept image homepage-palette-v1.svg for the light homepage palette proposal. This is a visual concept only, not application code.


- Added revised concept homepage-concept-v2.svg. Removed the palette legend from the visual and standardized typography on Be Vietnam Pro with a smaller hero heading.


- Added light and dark homepage concepts homepage-concept-light-v3.svg and homepage-concept-dark-v1.svg. Footer is right-aligned, the header includes a theme toggle, and the sidebar includes logout.


- Final visual concept revision added homepage-concept-light-final.svg and homepage-concept-dark-final.svg. Reworked the palette toward warm neutral surfaces with restrained terracotta, sage, mustard and slate accents. Standardized typography on IBM Plex Sans, aligned same-row text sizes, right-aligned footer, theme toggle and logout.


- Unified the three homepage feature-card backgrounds and borders in both light and dark concepts. Icon colors remain semantic accents.


- Increased the color depth across the full light and dark homepage concepts while preserving text contrast. Card surfaces remain unified.


- Created 12 standalone SVG icons under assets/icons and documented the final icon system and design decisions in README.MD.


- Added light and dark Play page concept drafts. Layout is documented as provisional, with gesture and gameplay logic intentionally left undecided.


- Revised the Play page concept to v2. The shared shell remains unchanged, the Next Pieces card moved to the left of the board, and the camera panel was simplified to reduce clutter.


- Aligned the theme button to the right of the avatar in all 10 concept SVGs so it no longer overlaps the A label.


- Added shared SVG layout assets shared-header.svg and shared-footer.svg for the common site shell.


- Added a provisional two-hand gesture logic specification to README.MD. Left hand selects the next piece orientation, right hand controls horizontal movement or fast drop, both hands missing pauses, and GAME_OVER shows score, rank and replay/home actions.


- Clarified the left-hand mechanic in README.MD. There are three selectable rotation values 1, 2 and 3. Default is the initial orientation, the selected orientation becomes active, and the default orientation moves into the selected next-piece slot.


- Created eight remaining page concept SVGs under concepts/pages and added CODE_HANDOFF.md with routes, page scope, states and implementation order.


- Added dark variants for all eight remaining page concepts and updated the code handoff documentation.

- Updated both Play v2 concepts so the Tay trái area is a straight vertical list with three rows. Each row pairs a block preview with one, two or three finger cues. Corrected the SVG attribute typo and kept the shared sidebar, header and footer unchanged.
- Backup checkpoint for this revision: D:\máy học\CV_TetrisGame\.project-backup\2026-12-21-before-design-spec\revisions\play-left-list-v3.
- Verification for design-spec-v7: both Play SVG files load successfully as XML. Each contains three Tay trái list rows and three finger cues. README.MD documents the vertical list.

- Moved the complete concept set into concepts/pages and updated README.MD with the final route-to-file table for all 10 routes, including light and dark SVG variants.
- Backup checkpoint for this revision: D:\máy học\CV_TetrisGame\.project-backup\2026-12-21-before-design-spec\revisions\readme-pages-v1.
- Verification for design-spec-v8: concepts/pages contains 20 SVG files covering 10 routes. All 20 files load successfully as XML, and every file listed in README.MD exists.

- design-spec-v9 separates left-hand rotation from the next-piece queue. It replaces the earlier rule that moved the default orientation into a next-piece slot. An open left hand (ROTATE_0) returns the falling piece to its default orientation. README.MD, PHAN_CONG.md and CODE_HANDOFF.md were updated. Concept SVGs were not changed.

- design-spec-v10 replaces the right-hand gestures after playtesting: index finger tilted left/right moves, fist is fast drop, open hand stops. The OK sign is removed. Each new piece locks both hands until that hand is opened, so gestures held from the previous piece are ignored. Concept SVGs still show the old gestures.

- design-spec-v11 makes the left-hand panel dynamic: one, two or three fingers pick a slot, and the falling orientation swaps places with the one in that slot. Holding the gesture does not swap again; an open left hand restores the default orientation and slots. The next-piece queue is still never affected.

- design-spec-v12 limits the open-hand rule to the right hand. ROTATE_0 is removed: an open left hand is no longer a command, and the left hand never needs to open. A left gesture held from the previous piece is still ignored until it changes.

- design-spec-v13 replaces the open-hand rule for new pieces. Only a fist held from the previous piece is ignored, until the hand loosens for about 0.3 s or shows another gesture. Pointing works at once; a direction still held from the previous piece waits 400 ms. An open right hand only means stop.

