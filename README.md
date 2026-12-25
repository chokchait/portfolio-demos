# Working demos by Jab Tawanrat

Seven business tools you can try in the browser. Each demo is one HTML file with no build step.

**Live:** https://chokchait.github.io/portfolio-demos/

| Demo | File | Try this |
|---|---|---|
| B2B sales platform | [funcrm.html](funcrm.html) | Take a lead to a signed contract, as a rep and as a manager |
| Marketing automation | [automation.html](automation.html) | Fill in a campaign and watch each output get made |
| In-app reward games | [gamification.html](gamification.html) | Play a game and see the data it sends back |
| Project tracker | [beavie.html](beavie.html) | Move tasks and check what is late |
| Rolls POS | [pos.html](pos.html) | Take an order on two screens |
| RentBill | [rentbill.html](rentbill.html) | Make the monthly bills from meter readings |
| StayPitch | [bloom.html](bloom.html) | Track proposals and print a quotation |

All people, businesses and figures are samples. Nothing you type is saved or sent.

## Check a demo

`tools/check.mjs` opens a page at 1440x900 and 390x844, saves screenshots, and reports console errors, sideways overflow, accessibility problems, small text and small tap targets. It needs `playwright-core` and `axe-core`; set `PLAYWRIGHT_DIR` to a `node_modules` folder that has them.

    node tools/check.mjs funcrm.html --out .check/funcrm
