# SpaceCap: Space Capital 🚀

A space trading game you play in the browser, on a keyboard or a touch screen.

Grandma left you her old freighter, the *Second Wind*, and her debt to the Corvane Trust. Haul
cargo between 22 stations on the sector map, buy low and sell high, pay off the Trust, upgrade
your ship, earn a Core license, and buy Docking Ring 7. Pirates get in the way. Fights with them
are real-time arcade dogfights.

Live at **[spacecap.tryonlinux.com](https://spacecap.tryonlinux.com)**.

A sibling of [Par for the Chem](https://parchem.tryonlinux.com) and
[ChemMove](https://chemmove.tryonlinux.com). No build step, no dependencies, no framework:
static files served by a Cloudflare Worker.

## Playing

| Where   | Keyboard | Touch |
|---------|----------|-------|
| Docked  | arrows and Enter (or a choice's number); `q` / Esc back; `m` sound on/off | D-pad, OK, BACK, plus buttons for the screen's letter keys (BUY / SELL / SELL ALL in the market, NEW / LOAD / BEST on the title) |
| Flying  | left/right turn, up thrust, down brake, Space fire, `x` missile, `j` jump away, `p` pause | Stick: push where you want to fly; the ship turns that way and thrusts when you push past halfway. FIRE and BRAKE are held; MSL, JUMP and II (pause) are tapped |

The touch controls appear on touch screens and hide again when a real keyboard is used. In
portrait they sit in a bar under the game; in landscape (the better way to play on a phone)
they float over the bottom corners.

Shields soak up hits and come back; the hull doesn't (repair it when docked). If the hull
reaches zero, the run is over. Runs are saved in ten slots, and the best runs go on a board.
Both live in the browser's `localStorage` (`spacecap-1` … `spacecap-10`, `spacecap-best`).
Nothing leaves the browser.

The endings are Station Owner, Sector Legend, Free Trader, Smuggler King, Pirate Hunter and
Honest Trader, or worse: Grounded, Adrift, or Lost in the Void. Your score is your net worth.

## Layout

```
public/
  index.html          markup, on-screen controls, meta/OG tags, JSON-LD
  404.html            "Lost in the Void" page
  game.js             the whole game: trading, travel, fights, drawing, sound, saves, touch input
  style.css           page layout, touch controls (portrait bar / landscape overlay), 404 page
  _headers            CSP and security headers, cache policy
  robots.txt, sitemap.xml, site.webmanifest
  favicon.svg         source icon; apple-touch-icon and icon-192/512 are rendered from it
  og-image.svg/.png   social card source and the 1200×630 PNG that ships
wrangler.jsonc        Cloudflare Worker static-asset config
```

The CSP is `'self'` only, with no `unsafe-inline`. There are no inline scripts, styles or
`style="..."` attributes; the canvas size and the stick's knob are set through the CSSOM.

The game draws everything on one canvas, sized to the `.screen` box (a `ResizeObserver` watches
it, so the canvas follows when the touch bar appears or the phone rotates).

To re-render the PNGs after editing an SVG:

```sh
printf '<body style="margin:0">' > /tmp/og.html && cat public/og-image.svg >> /tmp/og.html
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu \
  --screenshot=public/og-image.png --window-size=1200,630 --hide-scrollbars file:///tmp/og.html
```

The icons are rendered the same way from `favicon.svg` (square corners, on `#05060c`), at
180, 192 and 512 px.

## Running it

```sh
npx wrangler dev          # or: python3 -m http.server -d public 8765
```

## Deploying

```sh
npx wrangler deploy
```

The `routes` entry binds `spacecap.tryonlinux.com` as a custom domain, which requires
`tryonlinux.com` to be an active zone on the same Cloudflare account.

## Where it comes from

SpaceCap started as a game for [TryonOS](https://github.com/tryonlinux/TryonOS), a hobby x86-64
operating system (`src/bin/games/spacecap.c` there). This site is a web port of it.

## Inspiration

SpaceCap is inspired by **[Space Trader](https://www.spronck.net/spacetrader/)**, Pieter
Spronck's classic trading game for Palm OS. Its loop of trading and travelling between star
systems while fighting off pirates is what this game grew from. Thank you, Pieter.

SpaceCap is its own game: its design, story, characters, art and code are original. None of
Space Trader's code was used or looked at.
