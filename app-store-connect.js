// App Store Connect automation script
// This script handles price tier automation for App Store Connect

function runAppStoreConnectAutomation(BASE_USD_PRICE, SELECTED_TIERS) {
  // Price tiers based on purchasing power parity relative to USD
  const priceTiers = {
    tier1_110: {
      multiplier: 1.10,
      countries: ['CHE', 'NOR', 'ISL', 'LUX', 'QAT', 'ARE', 'KWT'] // Switzerland, Norway, Iceland, Luxembourg, Qatar, UAE, Kuwait
    },
    tier2_100: {
      multiplier: 1.0,
      countries: ['USA', 'AUS', 'DNK', 'SWE', 'NLD', 'DEU', 'AUT', 'BEL', 'FIN', 'IRL', 'SGP', 'HKG']
    },
    tier3_85: {
      multiplier: 0.85,
      countries: ['GBR', 'FRA', 'CAN', 'JPN', 'KOR', 'NZL', 'ISR']
    },
    tier4_70: {
      multiplier: 0.70,
      countries: ['ITA', 'ESP', 'SAU', 'BHR', 'OMN', 'TWN', 'PRT', 'GRC', 'CYP', 'MLT']
    },
    tier5_60: {
      multiplier: 0.60,
      countries: ['EST', 'CZE', 'SVN', 'LTU', 'LVA', 'SVK', 'POL', 'HRV', 'HUN', 'CHL', 'URY', 'CRI', 'PAN']
    },
    tier6_50: {
      multiplier: 0.50,
      countries: ['ROU', 'BGR', 'SRB', 'MNE', 'MKD', 'ALB', 'BIH', 'RUS', 'BLR', 'UKR', 'MDA', 'TUR', 'MEX', 'BRA', 'ARG', 'CHN', 'MYS', 'THA']
    },
    tier7_40: {
      multiplier: 0.40,
      countries: ['AND', 'MCO', 'SMR', 'VAT', 'LIE', 'XKX', 'COL', 'PER', 'ECU', 'DOM', 'JAM', 'ZAF', 'BWA', 'NAM', 'JOR', 'LBN', 'IRN']
    },
    tier8_30: {
      multiplier: 0.30,
      countries: ['BOL', 'PRY', 'SLV', 'GTM', 'HND', 'NIC', 'CUB', 'HTI', 'TTO', 'BRB', 'BHS', 'GUY', 'SUR', 'BLZ', 'VNM', 'IDN', 'PHL', 'KHM', 'LAO', 'MMR', 'LKA', 'MNG', 'KAZ', 'UZB', 'KGZ', 'TJK', 'TKM', 'AZE', 'ARM', 'GEO', 'EGY', 'MAR', 'DZA', 'TUN', 'LBY', 'MUS', 'SYC']
    },
    tier9_25: {
      multiplier: 0.25,
      countries: ['IND', 'PAK', 'BGD', 'NPL', 'BTN', 'MDV', 'AFG', 'IRQ', 'SYR', 'YEM', 'PSE', 'KEN', 'TZA', 'UGA', 'RWA', 'ETH', 'GHA', 'NGA', 'SEN', 'CIV', 'CMR', 'AGO', 'ZMB', 'ZWE', 'MOZ', 'MDG', 'MWI', 'BEN', 'BFA', 'MLI', 'NER', 'TCD', 'SDN', 'SSD', 'ERI', 'DJI', 'SOM', 'MRT', 'GAB', 'COG', 'COD', 'CAF', 'BDI', 'LSO', 'SWZ', 'COM']
    },
    tier10_20: {
      multiplier: 0.20,
      countries: ['GIN', 'GNB', 'SLE', 'LBR', 'GMB', 'TGO', 'GNQ', 'STP', 'CPV', 'PRK', 'TLS', 'PNG', 'FJI', 'SLB', 'VUT', 'WSM', 'TON', 'KIR', 'FSM', 'MHL', 'PLW', 'NRU', 'TUV']
    }
  };

  function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  function getStartDateFormatted() {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + 2); // 2 days from now
    return `${months[startDate.getMonth()]} ${startDate.getDate()}, ${startDate.getFullYear()}`;
  }

  function findClosestPrice(targetPrice) {
    // Apple uses x.99 pricing, so we need to find the closest .99 price
    // Round to nearest integer, then subtract 1 to get the .99 price
    // e.g., $20.00 → $19.99, $20.50 → $20.99, $21.00 → $20.99
    const roundedPrice = Math.round(targetPrice) - 1;
    return `$${roundedPrice}.99`;
  }

  function selectCountries(countryCodes) {
    console.log('Selecting countries...');
    let selectedCount = 0;

    countryCodes.forEach(code => {
      const checkbox = document.querySelector(`input[type="checkbox"][id="${code}"]`);
      if (checkbox && !checkbox.checked) {
        checkbox.click();
        selectedCount++;
        console.log(`  ✓ Selected: ${code}`);
      }
    });

    console.log(`Selected ${selectedCount} countries`);
    return selectedCount;
  }

  async function clickPriceButton(targetPrice) {
    console.log(`Looking for price: ${targetPrice}`);

    // Click the price dropdown button
    const priceButton = document.querySelector('button[id="price"]');
    if (!priceButton) {
      console.error('❌ Could not find price dropdown button');
      return false;
    }

    priceButton.click();
    await wait(800);

    // Helper function to search for price in visible buttons
    function findPriceInButtons() {
      const priceButtons = Array.from(document.querySelectorAll('button')).filter(btn => {
        const text = btn.textContent.trim();
        return text.startsWith('$') && text.match(/\$\d+\.\d{2}/);
      });

      console.log(`  Searching ${priceButtons.length} price buttons...`);

      for (const btn of priceButtons) {
        const priceText = btn.textContent.trim();
        if (priceText === targetPrice) {
          console.log(`  ✓ Found price: ${priceText}`);
          return btn;
        }
      }
      return null;
    }

    // First attempt: look in initial list
    let priceBtn = findPriceInButtons();

    if (!priceBtn) {
      console.log('  Price not in initial list, clicking "See Additional Prices"...');

      // Look for "See Additional Prices" button
      const additionalPricesBtn = Array.from(document.querySelectorAll('button')).find(btn =>
        btn.textContent.includes('See Additional Prices')
      );

      if (additionalPricesBtn) {
        console.log('  ✓ Found "See Additional Prices" button');
        additionalPricesBtn.click();
        await wait(1000);

        // Second attempt: look in expanded list
        priceBtn = findPriceInButtons();
      } else {
        console.error('  ❌ Could not find "See Additional Prices" button');
      }
    }

    if (priceBtn) {
      priceBtn.click();
      await wait(500);
      return true;
    }

    console.error(`  ❌ Could not find price ${targetPrice} in any list`);
    return false;
  }

  async function setDateInput() {
    const dateInput = document.querySelector('input[id="startDate"]');
    if (!dateInput) {
      console.error('❌ Could not find date input');
      return false;
    }

    // Click the input to open the date picker
    dateInput.click();
    await wait(500);

    // Get date 2 days from now
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + 2);
    const dayOfMonth = startDate.getDate();

    // Find and click the date in the picker
    // Format: day--016 for day 16, day--001 for day 1, etc.
    const dayString = String(dayOfMonth).padStart(3, '0');
    const daySelector = `.react-datepicker__day--${dayString}`;

    console.log(`  Looking for date selector: ${daySelector} (day ${dayOfMonth})`);

    const dayElement = document.querySelector(daySelector);
    if (!dayElement) {
      console.error(`❌ Could not find day element for day ${dayOfMonth}`);
      return false;
    }

    console.log(`  ✓ Found day element, clicking...`);
    dayElement.click();
    await wait(500);

    const startDateFormatted = getStartDateFormatted();
    console.log(`  Set date to: ${startDateFormatted}`);
    return true;
  }

  async function setPricesForTier(tierName, tierData) {
    const price = Math.round(BASE_USD_PRICE * tierData.multiplier * 100) / 100;
    const applePrice = findClosestPrice(price);

    console.log(`\n--- Processing ${tierName} ---`);
    console.log(`Target Price: $${price} → Apple Price: ${applePrice}`);
    console.log(`Countries: ${tierData.countries.length}`);

    // Step 1: Click + button (with retry)
    console.log('\nStep 1: Clicking + button...');
    let addButton = null;
    const maxRetries = 3;
    const retryDelay = 3000;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      addButton = document.querySelector('button[aria-label="Plan Subscription Price Change"]');
      if (addButton) {
        console.log(`  ✓ Found + button on attempt ${attempt}`);
        break;
      }

      if (attempt < maxRetries) {
        console.log(`  ⚠️ Could not find + button on attempt ${attempt}, retrying in ${retryDelay/1000} seconds...`);
        await wait(retryDelay);
      }
    }

    if (!addButton) {
      console.error(`❌ Could not find + button after ${maxRetries} attempts`);
      return false;
    }

    addButton.click();
    await wait(1000);

    // Step 2: Click "None" to deselect all
    console.log('\nStep 2: Clicking "None" button...');
    const noneButton = Array.from(document.querySelectorAll('button')).find(btn =>
      btn.textContent.trim() === 'None'
    );
    if (!noneButton) {
      console.error('❌ Could not find "None" button');
      return false;
    }
    noneButton.click();
    await wait(500);

    // Step 3: Select countries
    console.log('\nStep 3: Selecting countries...');
    const selectedCount = selectCountries(tierData.countries);
    if (selectedCount === 0) {
      console.log('⚠️ No countries selected, skipping tier');
      return false;
    }
    await wait(500);

    // Step 4: Click "Next"
    console.log('\nStep 4: Clicking "Next" button...');
    const nextButton1 = Array.from(document.querySelectorAll('button[type="button"]')).find(btn =>
      btn.textContent.trim() === 'Next'
    );
    if (!nextButton1) {
      console.error('❌ Could not find first "Next" button');
      return false;
    }
    nextButton1.click();
    await wait(1500);

    // Step 5: Input start date (2 days from now)
    console.log('\nStep 5: Setting start date (2 days from now)...');
    if (!await setDateInput()) {
      return false;
    }
    await wait(500);

    // Step 6 & 7: Select price
    console.log('\nStep 6 & 7: Selecting price...');
    const priceSelected = await clickPriceButton(applePrice);
    if (!priceSelected) {
      console.error('❌ Could not find or select price');
      return false;
    }
    await wait(500);

    // Step 8: Click "Next"
    console.log('\nStep 8: Clicking "Next" button...');
    const nextButton2 = Array.from(document.querySelectorAll('button[type="button"]')).find(btn =>
      btn.textContent.trim() === 'Next'
    );
    if (!nextButton2) {
      console.error('❌ Could not find second "Next" button');
      return false;
    }
    nextButton2.click();

    // Wait 3 seconds for the page to load before moving to step 9
    console.log('⏳ Waiting 6 seconds for page to load...');
    await wait(6000);

    // Step 9: Click "Next" again
    console.log('\nStep 9: Clicking "Next" button again...');
    const nextButton3 = Array.from(document.querySelectorAll('button[type="button"]')).find(btn =>
      btn.textContent.trim() === 'Next'
    );
    if (!nextButton3) {
      console.error('❌ Could not find third "Next" button');
      return false;
    }
    nextButton3.click();
    await wait(2000);

    // Step 10: Select "Preserve current price" radio (skip if not found - no active subscriptions)
    console.log('\nStep 10: Checking for "Preserve current price" radio...');
    const preserveRadio = document.querySelector('input[type="radio"][id="Preserve"]');
    if (preserveRadio) {
      console.log('  ✓ Found "Preserve" radio, clicking...');
      preserveRadio.click();
      await wait(500);

      // Step 11: Click "Next" to go to final confirmation (only if Preserve radio was found)
      console.log('\nStep 11: Clicking "Next" button...');
      const nextButton4 = Array.from(document.querySelectorAll('button[type="button"]')).find(btn =>
        btn.textContent.trim() === 'Next'
      );
      if (!nextButton4) {
        console.error('❌ Could not find "Next" button before confirmation');
        return false;
      }
      nextButton4.click();
      await wait(1000);
    } else {
      console.log('  ⚠️ "Preserve" radio not found (likely no active subscriptions), skipping step 11...');
    }

    // Step 12: Click "Confirm" button
    console.log('\nStep 12: Clicking "Confirm" button...');
    const confirmButton = Array.from(document.querySelectorAll('button[type="button"]')).find(btn =>
      btn.textContent.trim() === 'Confirm'
    );
    if (!confirmButton) {
      console.error('❌ Could not find "Confirm" button');
      return false;
    }
    confirmButton.click();

    console.log(`✅ Completed ${tierName}`);
    console.log('⏳ Waiting 5 seconds for save to complete...\n');
    await wait(5000);

    return true;
  }

  // Run all tiers
  async function runAllTiers() {
    console.log('=== App Store Connect Price Update - ALL TIERS ===\n');
    console.log(`Base USD Price: $${BASE_USD_PRICE}\n`);

    const tierEntries = Object
      .entries(priceTiers)
      .filter(([key]) => !Array.isArray(SELECTED_TIERS) || SELECTED_TIERS.length === 0 || SELECTED_TIERS.includes(key));

    if (tierEntries.length === 0) {
      console.log('No tiers selected to process. Exiting.');
      return;
    }

    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < tierEntries.length; i++) {
      const [tierName, tierData] = tierEntries[i];

      console.log(`\n${'='.repeat(60)}`);
      console.log(`Processing tier ${i + 1} of ${tierEntries.length}`);
      console.log(`${'='.repeat(60)}`);

      const success = await setPricesForTier(tierName, tierData);

      if (success) {
        successCount++;
      } else {
        failCount++;
        console.log(`\n⚠️ Failed to complete ${tierName}, continuing to next tier...`);
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log('=== ALL TIERS COMPLETE ===');
    console.log(`✅ Successful: ${successCount}`);
    console.log(`❌ Failed: ${failCount}`);
    console.log('='.repeat(60));
  }

  runAllTiers();
}

