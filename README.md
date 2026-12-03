# Pipe Expansion Calculator

An offline web app converted from **Pipe Expansion Calculator.xlsx**. Works in modern Android and iPhone browsers. There is no Excel requirement, account, build step, external font, analytics service or calculation server.

## What is included

- `app/index.html`: the calculator, including all JavaScript, styles, six material coefficients and 298 lookup rows.
- `app/sw.js`, `app/manifest.webmanifest`, and `app/icon-*.png`: offline installation files. Keep these beside index.html.
- `source/`: editable source, the extracted workbook data, and verification scripts. These are not needed to run the app.
- `VERIFICATION.md`: calculation checks and testing limits.

## Install on Android and iPhone

1. Extract the ZIP on your computer.
2. Copy **the contents of `app/`** to a folder served by any static **HTTPS** web server. Existing HTTPS hosting works; no Node, PHP, database or backend is needed. You can use a subfolder such as `/pipe-expansion/`. Your home server also works if you already have a trusted HTTPS address for it. This package has not been published to a website.
3. Open that HTTPS address in the phone's browser while connected. Wait for **Ready offline** in the header.
4. **iPhone:** use Safari's Share menu, choose **Add to Home Screen**, keep **Open as Web App** enabled if offered, and tap **Add**.
5. **Android:** use Chrome's menu, choose **Install app** or **Add to Home screen**, and confirm. An Install app button may also appear inside the app's Install & use offline section.
6. Open the new home-screen icon while connected and wait for **Ready offline**. Then enable airplane mode, close and reopen the app, and try a calculation. Once cached, calculations and tables run on the phone without the host being reachable.

An ordinary `http://192.168...` address can serve the calculator but generally cannot provide service-worker offline installation. Use trusted HTTPS for both phones. Browser/app data clearing or device storage eviction can remove the offline copy; reopen while connected to restore it.

## Open directly without hosting

The separately supplied **Pipe_Expansion_Calculator.html** is a self-contained calculator. Download it and open it in a browser that runs local HTML. It needs no internet connection to calculate. On a computer, double-clicking generally works. Android handling depends on the file manager/browser. **iPhone Files/Quick Look is not a reliable way to run local HTML apps**; use the installation steps above for iPhone. A file opened directly does not install a service worker or provide the same home-screen experience.

## Computer-only local preview

With Python installed, run this from the extracted ZIP folder:

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory app
```

Open `http://localhost:8000/` on that same computer. Localhost supports the offline cache for testing. Stop the server with Ctrl+C. This loopback address does not make the app available to a phone.

## Using the calculator

Select the material, run length, water temperature, installation temperature, expansion type and nominal pipe size. Results update immediately. Inputs use **feet, inches and °F**, matching the workbook.

- **Run length:** longest leg for 90° elbows; anchor-to-anchor for all other types.
- **Movement:** α × absolute temperature difference × length in feet × 12. Cooling is labeled contraction; sizing uses the absolute magnitude.
- **Hard-pipe loop:** round up to whole-inch movement, minimum 1 inch, up to 10 inches. Output is loop width and height in the workbook's feet/inches notation.
- **90° elbows / Z bends:** round up to half-inch movement, minimum 1 inch, up to 5 inches. Output is minimum leg length each side in feet and chart movement in inches.
- **Metraflex:** ±1.5 inch rating for movement up to 1.5 inches; ±4 inch rating for movement above 1.5 through 4 inches. Steel uses weld-end models, copper uses sweat-end models. Missing combinations and out-of-range movements retain the workbook's messages.

The selectable sizes include some sizes with no matching chart rows; these remain selectable to match the workbook. The hard-pipe charts use the workbook's “Any” material basis. The conversion does not introduce suitability checks or change the underlying engineering tables. The workbook's note mentions EWT/LWT, but the actual Calculation sheet has one water-temperature input; the app follows that formula.

Expand **Project information** to fill out the report header. **Save calculation** stores up to the latest 100 cases in this browser on this device. **Saved calculations / Load** restores one. **Reset inputs** restores the workbook's numeric/material/type defaults and clears project fields, retaining saved calculations. Current inputs restore automatically when reopened.

**Share result** opens device sharing, or copies the report to the clipboard, or downloads a text file depending on browser support. **Print / PDF** opens the browser print sheet; use its PDF/share option if available. Unsupported sizing can still be saved or included in a report along with the calculated movement and its missing-data message.

No inputs are sent to a calculation server, and saved cases do not sync between devices. Clearing browser data removes them. External manufacturer reference links require a connection.

## Spreadsheet example

Copper, 100 ft, 180°F water, 50°F installation, 3-inch hard-pipe loop:

- ΔT = 130°F
- α = 0.0000094 in./in./°F
- Movement = **1.4664 inches**
- Chart movement = **2 inches**
- Loop width = **3'-0"**, loop height = **6'-0"**

## Updating the app

Edit the source files and run `python source/build.py`, then copy the generated `source/dist/` contents over `app/`. You can also edit the self-contained index.html directly. The build script uses Pillow for icons; spreadsheet verification additionally requires openpyxl and Node.js. To run the full spreadsheet comparison, first rebuild, then run `python source/verify.py "path/to/Pipe Expansion Calculator.xlsx"`. Normal app use has no dependencies. When publishing updated files to the same address, change the `CACHE` version in sw.js to ensure the new version gets its own cache. All required app files must be served without an authentication redirect during caching.

Installation references: [MDN: Making PWAs installable](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) and [web.dev: Installation](https://web.dev/learn/pwa/installation).
