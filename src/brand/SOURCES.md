# Brand files

WigelWorks' own brand files: the interface styles and tokens (`ww-ui.css`, `ui-tokens.css`, `tokens.css`) and the
kids' edition tokens and wordmark (`kids/`). They are copied unchanged from the studio's private design package; never
edit them here, copy a newer version instead. Vite bundles them, so the game works offline.

**Not open source:** these files are all rights reserved and are not covered by the Apache-2.0 licence of the code
(see `NOTICE`). The game loads `ww-ui.css` (which imports `ui-tokens.css` and `tokens.css`), then
`kids/kids-tokens.css`, and shows `kids/wordmark.svg` in the app bar.

| File | Version | sha256 |
|---|---|---|
| ww-ui.css | interface v1.1 | 9f592a01b89bb7ab… |
| ui-tokens.css | interface v1.1 | 93f905a5b7b99d03… |
| tokens.css | interface v1.1 | 8dc1741b965d252c… |
| kids/kids-tokens.css | kids edition v1 | c07553391e5593d9… |
| kids/wordmark.svg | kids edition v1 | 48dc501575c86b0d… |

Studio-only (kept here for reference, not published): `wordmark.svg` (the grown-ups' edition), `kids/kids.json`.
