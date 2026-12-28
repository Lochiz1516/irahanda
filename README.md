<p align="center">
  <img src="docs/logo.png" alt="Irahanda logo: a sun and a crescent moon above the name in Sinhala" width="200">
</p>

<h1 align="center">Irahanda</h1>

Irahanda (ඉරහඳ, “Sun and Moon” in Sinhala) draws Vedic birth charts in the Sri Lankan style and reads 15 traditional predictions and the next 12 months from them. It runs on Mac and Windows, in English and Sinhala, and needs no internet connection. There is also an Android version, which has not been released yet.

![A rashi chart and a navamsa chart in the app](docs/irahanda.png)

## What it does

- Draws the rashi and navamsa charts.
- Shows the sign, position, nakshatra, pada and house of each planet.
- Reads 15 traditional predictions from the chart, such as character, career, marriage and the period running now. Each one says which part of the chart it comes from.
- Shows the next 12 months: the main themes, the dates when the slow planets or the dasha periods change, and what this means for work, money and family.
- Lists the Vimshottari dasha periods and their sub-periods, and marks the current one.
- Finds about 50,000 birth places, including small Sri Lankan villages. The names are in English, and 135 Sri Lankan towns can also be typed in Sinhala.
- Uses the clock time of that place and year. From October 1996 to April 2006, for example, Sri Lanka was 6 hours ahead of UTC, not 5½ as it is today. Ignoring this would move the lagna by about 7 degrees.
- Saves a six-page PDF report in English or Sinhala, with the predictions, the next 12 months, short explanations and a timeline of the dasha periods.

Birth details never leave your computer or phone. The [privacy policy](PRIVACY.md) explains this in more detail.

![The same chart in Sinhala, with dark colours](docs/irahanda-sinhala.png)

![The Android version: the birth details, a chart and the next 12 months in Sinhala](docs/phone.png)

![The first page of the PDF report, in English and in Sinhala](docs/report.png)

![The first eight predictions in the PDF report, in English and in Sinhala](docs/predictions.png)

![The next 12 months in the PDF report, in English and in Sinhala](docs/year.png)

## Install

There is no ready-made download yet. To try the app now, run it from the code: see [Develop](#develop).

## How the chart is calculated

| Setting | Used here |
|---|---|
| Zodiac | Measured from the stars, with the Lahiri ayanamsa |
| Rahu and Ketu | Mean position |
| Houses | Each sign is one house, counted from the lagna |
| Dasha | Vimshottari, with a year of 365.25 days |

Other programs may use other settings. That mostly changes Rahu, Ketu and the dasha dates.

### How accurate is it?

The results were compared with two independent sources:

- **Swiss Ephemeris**, for 2,000 random births from 1900 to 2032. The largest difference was 20 arcseconds for a planet (1/180 of a degree) and 0.4 for the lagna. Out of 18,000 positions, one fell in a different quarter: the Sun, right on the border between two.
- **NASA JPL Horizons**, for 42 planet positions from 1915 to 2024. The largest difference was 9 arcseconds.

Further back or ahead, the Moon can differ by about 1/50 of a degree.

A smaller set of these comparisons runs with the tests.

## Where the predictions come from

Fixed rules choose the texts, so the same birth always gets the same predictions. No AI is used when the app runs.

Tradition gives each part of life to one house of the chart. The career, for example, belongs to the 10th house. For most topics the app looks at three things:

1. **The ruler of that house.** Each sign has a ruling planet, and the house in which that planet sits chooses the main text.
2. **The planets in the house.** Each one adds a quality, such as patience for Saturn.
3. **The planet that stands for the topic**, such as Venus for love. The app mentions it when it is in a sign that makes it strong or weak.

Character is read from the lagna, feelings from the sign of the Moon, and talents from its nakshatra. The next 12 months combine two methods. The dasha periods that begin during the year come from the Moon's position at birth. The second method, gochara, follows Jupiter, Saturn and Rahu through the signs, counted from the Moon sign. Jupiter stands for growth and support, Saturn for patience and work. The dates show when the planets move on, not when something will happen.

What each house and planet stands for follows the Brihat Parashara Hora Shastra, a classic Indian book on astrology. The texts are new and were written for this app.

This is a tradition, not science. [Tests have not found](https://en.wikipedia.org/wiki/Astrology_and_science) that astrology can describe a person or predict a life, so the predictions are not facts or advice. They leave out death, illness and divorce on purpose.

## Limits

- Births from 1800 to 2100, in places up to 66° north or south.
- The chart is only as good as the birth time. One minute moves the lagna by about a quarter of a degree and the dasha dates by several days.
- Charts are not kept when you close the app. Save a PDF to keep one.
- The Sinhala PDF looks and prints correctly, but text copied out of it can lose letters.

## How it is built

The app uses [Electron](https://www.electronjs.org), so the window is a web page and the calculations run in Node.js.

| File | What it does |
|---|---|
| `src/core/time.js` | Turns the birth time into UTC, using the clock rules of that place and year |
| `src/core/sky.js` | Finds the planets and the lagna |
| `src/core/dasha.js` | Works out the dasha periods |
| `src/core/predictions.js` | Finds what each of the 15 predictions is read from |
| `src/core/year.js` | Finds the themes and turning points of the next 12 months |
| `src/core/chart.js` | Checks the birth details and puts the chart together |
| `src/core/places.js` | Searches the list of places |
| `src/main.js` | Opens the window and does the work it asks for |
| `src/preload.cjs` | The only link between the two: three functions |
| `src/phone/api.js` | The same three functions for Android, where the page does the work itself |
| `src/phone/screens.js`, `phone.css` | The separate screens, the tabs and the night sky look of the Android version |
| `src/ui/` | The window and the PDF report, in both languages |
| `src/ui/predictions-en.js`, `predictions-si.js` | The words of the predictions and the next 12 months, in English and in Sinhala |
| `data/places.json` | The places, made by `scripts/build-places.js` |
| `android/` | The Android app that shows the page: one Java file for the screen, one for printing |

The window cannot read files or use Node.js. It can only call those three functions.

Electron does not run on phones, so the Android app shows the same page in Android's own web view, with a look and tabs of its own. `scripts/copy-to-android.js` copies the page, the calculations and the places into it. The app asks for no permissions, not even for the internet.

## Develop

You need [Node.js](https://nodejs.org) 22.13 or newer.

```bash
npm install
npm start          # open the app
npm test           # check the calculations
npm run test:app   # open the app and use it like a person would
npm run lint       # look for mistakes in the code
npm run build      # make the installers, in dist/
```

The tests also open the page at the size of a phone. To build the Android app itself, you need Java 17, Gradle 9.6 or newer and the Android SDK:

```bash
npm run android:files   # copy the page into the Android app
cd android
gradle bundleRelease    # make the file for Google Play, in app/build/outputs/bundle/
```

After every push, GitHub builds the app on a Mac and on Windows and runs all of these checks. It also builds the Android app, but does not open it. Every revision has a number and a note in [CHANGELOG.md](CHANGELOG.md), and its own entry on the [Releases page](https://github.com/Lochiz1516/irahanda/releases).

## Credits

Made by [Rajith Lochana](https://github.com/Lochiz1516) (ShiftKey), with:

- Places: [GeoNames](https://www.geonames.org), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The list was shortened, and seven Sinhala names were corrected.
- Planet positions: [Astronomy Engine](https://github.com/cosinekitty/astronomy) by Don Cross, MIT License.
- Font: [Yaldevi](https://github.com/mooniak/yaldevi-font) by The Yaldevi Project Authors, [SIL Open Font License](src/ui/fonts/LICENSE.txt).

The code is available under the [MIT License](LICENSE).
