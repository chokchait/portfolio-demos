# Working demos by Jab Tawanrat

Nine demos you can try in the browser: eight work tools and one personal app. Each demo is one HTML file with no build step.

**Live:** https://chokchait.github.io/portfolio-demos/

| Demo | File | Try this |
|---|---|---|
| B2B sales platform | [funcrm.html](funcrm.html) | Take a lead to a signed contract, as a rep and as a manager |
| Marketing automation | [automation.html](automation.html) | Fill in a campaign and watch each output get made |
| In-app reward games | [gamification.html](gamification.html) | Play a game and see the data it sends back |
| Pop-up mini games | [popup-games.html](popup-games.html) | Play a short game and see the event it sends |
| Project tracker | [beavie.html](beavie.html) | Move tasks and check what is late |
| Rolls POS | [pos.html](pos.html) | Take an order on two screens |
| RentBill | [rentbill.html](rentbill.html) | Make the monthly bills from meter readings |
| StayPitch | [bloom.html](bloom.html) | Track proposals and print a quotation |
| Squirlie | [squirlie.html](squirlie.html) | Split a purchase into instalments and pay a card bill |

All people, businesses and figures are samples. Nothing you type is saved or sent.

## Pop-up games

[popup-games.html](popup-games.html) shows eleven short games as pop-ups in a made-up app, with the events they send. Each game opens on its own cover and is one HTML file with no outside requests:

| Game | File | When to send it | Main event |
|---|---|---|---|
| Go fishing | `popups/fish.html` | Once a day in the morning | `daily_fishing_finished` |
| Claw machine | `popups/claw.html` | Three days before a launch | `new_toy_claw_finished` |
| Bop the mole | `popups/mole.html` | Quiet weekday afternoons | `mole_hits_finished` |
| Egg rush | `popups/egg.html` | The morning of a flash sale | `egg_rush_finished` |
| Flying chick | `popups/bird.html` | Every Monday | `weekly_flight_finished` |
| Bush hunt | `popups/bush.html` | First app open after signing up | `welcome_hunt_finished` |
| Basket toss | `popups/toss.html` | One hour after a cart is left behind | `cart_toss_finished` |
| Frog delivery | `popups/trail.html` | While an order is on its way | `delivery_trail_finished` |
| Fill the jar | `popups/jar.html` | After the second order, if the favourite flavour is unknown | `flavour_jar_filled` |
| Water the plant | `popups/plant.html` | First app open after 30 days without an order | `winback_plant_watered` |
| Stack the cake | `popups/cake.html` | Right after the 10th order | `milestone_cake_finished` |

Address options: `lang=th|en`, `format=modal|sheet|full`, `rewards=0` (nothing left to win), `cover=0` (skip the cover), and `milestone=10` for the cake.

If the page has a `brazeBridge`, the games call `logCustomEvent`, `setCustomUserAttribute`, `requestImmediateDataFlush`, `logClick` and `closeMessage`, as described in [Braze's custom HTML guide](https://www.braze.com/docs/user_guide/channels/in_app_messages/message_types/custom_html). This was checked with a stand-in only. The games are not tested in Braze or on a real phone.

The files in `popups/` are built. Edit `tools/popups/src`, then run:

    node tools/popups/build.mjs
    node tools/popups/posters.mjs         (the picture for the demo list)
    node tools/popups/test.mjs            (add --part 1/3 to split the work over three runs)

`tools/popups/art/render.mjs` redraws the 3D pictures with three.js, `tools/popups/fonts.py` cuts the fonts, and `tools/popups/thumbs.mjs` makes the pictures for the page. Onest and Noto Sans Thai are used under the SIL Open Font License.

## Check a demo

`tools/check.mjs` opens a page at 1440x900 and 390x844, saves screenshots, and reports console errors, sideways overflow, accessibility problems, small text and small tap targets. It needs `playwright-core` and `axe-core`; set `PLAYWRIGHT_DIR` to a `node_modules` folder that has them.

    node tools/check.mjs funcrm.html --out .check/funcrm
