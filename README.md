<div align="center">

<a href="https://shivarajnkengannavar.github.io/ParkIt/?demo"><img src="docs/opening.gif" alt="A car drives in at night, paints a P behind it and parks inside. The P lights up and becomes the ParkIt logo." width="760" /></a>

### Never lose your car again, even with no signal.

**[Try the live demo](https://shivarajnkengannavar.github.io/ParkIt/?demo)** &nbsp;·&nbsp; [Open the app](https://shivarajnkengannavar.github.io/ParkIt/) &nbsp;·&nbsp; [Build it for Android](ANDROID_SETUP.md)

[![Tests](https://github.com/ShivarajNKengannavar/ParkIt/actions/workflows/demo.yml/badge.svg)](https://github.com/ShivarajNKengannavar/ParkIt/actions/workflows/demo.yml)

</div>

ParkIt remembers where you parked and points you back to your car. One tap saves the spot on your phone. Later, a big arrow turns towards the car and counts down the metres.

<img src="docs/screens.png" alt="Four ParkIt screens: park, parked in bay B2 A14, an arrow pointing to the car 210 m away, and your cars" width="100%" />

<sub>Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors</sub>

## Try it in 30 seconds

Open the **[demo](https://shivarajnkengannavar.github.io/ParkIt/?demo)**, tap **Park here**, then **Walk away** and **Walk back**. The demo uses a pretend GPS in Bengaluru, so it works on a laptop and never asks where you are.

## What it does

| | |
|---|---|
| **Park in one tap** | Saves the position on the phone. No account, no internet needed. |
| **Find it again** | An arrow that follows the phone's compass, the distance, a night map and walking steps. |
| **Works in basements** | No GPS? Save the level, the bay, a note and a photo. |
| **Paid parking** | Set the time and get a reminder 10 minutes before it ends. |
| **Nearly there** | An optional alert within 50 m of the car, while the app is open. |
| **More than one car** | Pick each car's shape and colour, and it is drawn that way everywhere. |
| **Past spots** | The last 20, with street names and photos. |

## The interesting parts

- **It never invents a position.** If GPS fails, ParkIt says so and asks for the level and bay. A wrong spot is worse than none. See [`GeoService.ts`](src/data/services/GeoService.ts).
- **The arrow takes the short way round.** Turning from 350° to 10° is 20°, not 340°, and iPhones and Android phones count compass degrees in opposite directions. See [`FindScreen.tsx`](src/presentation/screens/FindScreen.tsx) and [`useHeading.ts`](src/presentation/parts/useHeading.ts).
- **The opening is code, not a video.** The whole film is one function of time that draws an SVG, so it is sharp on every screen and works offline. See [`film.ts`](src/presentation/launch/film.ts).

## Run it yourself

You need Node.js 22 or newer.

```bash
git clone https://github.com/ShivarajNKengannavar/ParkIt.git
cd ParkIt
npm install
npm start
```

It opens at `http://localhost:3000`. Add `?demo` for the pretend GPS, or `?intro=full` to see the opening again. Run the tests with `npm test`.

## How it is built

React 18, TypeScript, Capacitor 8 for Android, Leaflet with OpenStreetMap, and plain CSS.

```text
src/
  core/            state, types and helpers
  data/            GPS, saving, routes, street names and the demo walk
  presentation/
    brand/         the logo
    launch/        the opening film
    screens/       Park, Find, Past, Cars and Welcome
    parts/         the pieces the screens are made of
    styles/        colours, type and layout
```

Every push to `main` runs the type check and the tests, then publishes the demo.

## Privacy

Your spots stay on your phone. There is no account and no ParkIt server. When you are online, positions are sent to OpenStreetMap services to load the map, look up the street name and work out walking steps.

## Licence

[MIT](LICENSE). Made by [Shivaraj N Kengannavar](https://shivarajnkengannavar.github.io/PORTFOLIO/).
