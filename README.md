# Strata Community Edition

A standalone journal for closed trades. No server account, broker connection or build step is required.

## Run on Windows
Extract the entire ZIP. Open index.html in Chrome or Edge. Keep journal.js and style.css beside it. Use the same browser, profile and folder each time. If browser storage is blocked for local files, serve the folder with a local static server (for example python -m http.server 8080 --bind 127.0.0.1) and open http://127.0.0.1:8080.

## Record a session
1. Select the reporting month and click a day, or enter the closing date in the form.
2. Enter a symbol, direction and signed net result in USD after costs. A loss of $25 is -25. Add review notes and save.
3. Review daily totals and monthly results. Edit replaces an entry. Delete asks for confirmation.
4. The win rate counts positive results divided by all closed trades including break-even trades. The calculator shows balance times risk percent divided by 100 rounded to cents.

## Data and privacy
Data stays in localStorage on this device, unencrypted. Use one tab at a time. Moving the folder, changing browsers or clearing data can make records unavailable. Export JSON saves all months with amounts in integer cents. There is no automatic restore or import. Keep exports private and outside the repository. Use sample data for demos.

## Testing and contributions
Run node test.cjs with Node.js 20 or newer. For a manual check, save +120 and -45 on the same day. Expect $75 net and 50% wins. Refresh to verify persistence. Edit the loss to -20 and expect $100. Delete both test records. Report browser version, reproduction steps and expected results using synthetic examples only.

## License

[MIT](LICENSE)
