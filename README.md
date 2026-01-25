# Price Tier Automation

Chrome extension that **automates setting country prices by “purchasing power” tiers** in:

![Extension popup](screenshots/extension.png)

- **Apple App Store Connect** (subscription price change planning flow)
- **Google Play Console** (Set prices modal)

You enter a **base USD price**, choose which **tiers** to run, and the extension injects a platform-specific script into the active tab to click through the UI.

## What it does

- **Auto-detects platform** from the current tab URL:
  - `appstoreconnect.apple.com` → App Store Connect automation
  - `play.google.com` or `console.cloud.google.com` → Play Console automation
- **Computes target prices** per tier using a multiplier (e.g. 110%, 100%, 85%, …)
- **Applies prices per tier** by selecting the tier’s countries and setting the calculated price
- Logs progress heavily to the **page console** (not the extension popup)

### Tier model

The extension currently uses 10 tiers:

- Tier 1: 110%
- Tier 2: 100%
- Tier 3: 85%
- Tier 4: 70%
- Tier 5: 60%
- Tier 6: 50%
- Tier 7: 40%
- Tier 8: 30%
- Tier 9: 25%
- Tier 10: 20%

Country membership per tier is defined in:

- `app-store-connect.js` (3-letter territory codes like `USA`, `CHE`)
- `play-console.js` (country/region names as they appear in the Play UI)

## Install (unpacked)

In a Chromium based browser:

1. Go to **Manage extensions**
2. Turn on **Developer mode**
3. Click **Load unpacked**
4. Select this folder (`price-tier-automation/`)

## Use

### 1) Navigate to the correct page

- **App Store Connect**: open the product/subscription page where you can plan a subscription price change
- **Play Console**: open the monetization/pricing screen where **Set prices** is available

**App Store Connect (run the extension from this screen):**

![App Store Connect pricing screen](screenshots/app_store_connect.png)

**Google Play Console (run the extension from this screen):**

![Google Play Console pricing screen](screenshots/play_console.png)

### 2) Run the automation

1. Click the extension icon
2. Enter **Base USD Price**
3. Leave tiers checked (or uncheck tiers you don’t want to run)
4. Click **Start Price Update**

### 3) Watch progress in DevTools

Open DevTools on the target tab:

- **View → Developer → JavaScript Console** (or right click → Inspect)

The scripts print step-by-step logs and errors there.

## Platform notes

### App Store Connect behavior

- Uses a “plan price change” flow and sets the **start date to 2 days from now**.
- Apple selection is based on **territory codes** (checkbox `id` values).
- Pricing selection uses Apple’s UI price list and tries to match the computed target to an Apple-style price via:
  - **closest \(n - 0.01\)** (e.g. \(20.00 \to 19.99\), \(20.50 \to 20.99\))
- It validates the selected territories and the confirmation table to avoid submitting a tier if **unexpected countries** are selected.

### Play Console behavior

- Selects countries by matching text labels in `mat-checkbox` rows (including some normalization for accents and punctuation).
- Updates the modal price input (`New price in USD`) then clicks **Update**.
- The script prints a reminder at the end:
  - **You still need to click “Save changes” in Play Console** when you’re ready.

## Permissions (why they’re needed)

From `manifest.json`:

- **`activeTab`**: run only against the currently active tab
- **`scripting`**: inject `app-store-connect.js` / `play-console.js` into the page

## Project structure

- `manifest.json`: Chrome extension manifest (MV3)
- `popup.html`: UI for base price + tier selection
- `popup.js`: platform detection + script injection
- `app-store-connect.js`: App Store Connect automation logic
- `play-console.js`: Google Play Console automation logic

## Safety / caveats

- This is **UI automation**. If Apple/Google change DOM structure, selectors may break.
- Always run on a **test app** or double-check before confirming changes.
- Use the console logs to confirm that the **expected countries** were selected for each tier.

## Troubleshooting

- **Start button disabled / “Unknown platform”**:
  - You’re not on a supported domain. Navigate to App Store Connect or Play Console and reopen the popup.
- **“Function … not found” in console**:
  - The script file didn’t inject correctly. Reload the page and try again.
- **Countries not being selected**:
  - App Store Connect: country checkbox IDs may differ from expected territory codes.
  - Play Console: labels may differ from the expected string (spelling/diacritics); update the list in `play-console.js`.
- **Automation gets stuck mid-flow**:
  - UI may not have finished loading; refresh and re-run, or increase waits in the script.

## Development

No build step. Edit files and then in `chrome://extensions` click **Reload** on the extension.

## License

MIT. See `LICENSE`.
