// Play Console automation script
// This script handles price tier automation for Google Play Console

function runPlayConsoleAutomation(BASE_USD_PRICE, SELECTED_TIERS) {
  // Price tiers based on purchasing power parity relative to USD
  const priceTiers = {
    tier1_110: {
      multiplier: 1.10,
      countries: ['switzerland', 'norway', 'iceland', 'luxembourg', 'qatar', 'united arab emirates', 'kuwait']
    },
    tier2_100: {
      multiplier: 1.0,
      countries: ['united states', 'australia', 'denmark', 'sweden', 'netherlands', 'germany', 'austria', 'belgium', 'finland', 'ireland', 'singapore', 'hong kong', 'macao', 'New countries / regions (EUR)', 'New countries / regions (USD)', 'united kingdom', 'canada']
    },
    tier3_85: {
      multiplier: 0.85,
      countries: ['france', 'japan', 'south korea', 'new zealand', 'israel']
    },
    tier4_70: {
      multiplier: 0.70,
      countries: ['italy', 'spain', 'saudi arabia', 'bahrain', 'oman', 'taiwan', 'portugal', 'greece', 'cyprus', 'malta']
    },
    tier5_60: {
      multiplier: 0.60,
      countries: ['estonia', 'czechia', 'slovenia', 'lithuania', 'latvia', 'slovakia', 'poland', 'croatia', 'hungary', 'chile', 'uruguay', 'costa rica', 'panama', 'aruba']
    },
    tier6_50: {
      multiplier: 0.50,
      countries: ['romania', 'bulgaria', 'serbia', 'montenegro', 'north macedonia', 'albania', 'bosnia & herzegovina', 'russia', 'belarus', 'ukraine', 'moldova', 'türkiye', 'mexico', 'brazil', 'argentina', 'china', 'malaysia', 'thailand']
    },
    tier7_40: {
      multiplier: 0.40,
      countries: ['andorra', 'monaco', 'san marino', 'vatican city', 'liechtenstein', 'kosovo', 'colombia', 'peru', 'ecuador', 'dominican republic', 'jamaica', 'south africa', 'botswana', 'namibia', 'jordan', 'lebanon', 'iran', 'bermuda', 'british virgin islands', 'cayman islands', 'gibraltar', 'turks & caicos islands', 'antigua & barbuda', 'dominica', 'grenada', 'st. kitts & nevis', 'st. lucia']
    },
    tier8_30: {
      multiplier: 0.30,
      countries: ['bolivia', 'paraguay', 'el salvador', 'guatemala', 'honduras', 'nicaragua', 'cuba', 'haiti', 'trinidad & tobago', 'barbados', 'bahamas', 'guyana', 'suriname', 'belize', 'venezuela', 'vietnam', 'indonesia', 'philippines', 'cambodia', 'laos', 'myanmar (burma)', 'sri lanka', 'mongolia', 'kazakhstan', 'uzbekistan', 'kyrgyzstan', 'tajikistan', 'turkmenistan', 'azerbaijan', 'armenia', 'georgia', 'egypt', 'morocco', 'algeria', 'tunisia', 'libya', 'mauritius', 'seychelles']
    },
    tier9_25: {
      multiplier: 0.25,
      countries: ['india', 'pakistan', 'bangladesh', 'nepal', 'bhutan', 'maldives', 'afghanistan', 'iraq', 'syria', 'yemen', 'palestine', 'kenya', 'tanzania', 'uganda', 'rwanda', 'ethiopia', 'ghana', 'nigeria', 'senegal', "Cote d'Ivoire", 'cameroon', 'angola', 'zambia', 'zimbabwe', 'mozambique', 'madagascar', 'malawi', 'benin', 'burkina faso', 'mali', 'niger', 'chad', 'sudan', 'south sudan', 'eritrea', 'djibouti', 'somalia', 'mauritania', 'gabon', 'congo - brazzaville', 'congo - kinshasa', 'central african republic', 'burundi', 'lesotho', 'eswatini', 'comoros']
    },
    tier10_20: {
      multiplier: 0.20,
      countries: ['guinea', 'guinea-bissau', 'sierra leone', 'liberia', 'gambia', 'togo', 'equatorial guinea', 'sao tome and principe', 'cape verde', 'north korea', 'timor-leste', 'papua new guinea', 'fiji', 'solomon islands', 'vanuatu', 'samoa', 'tonga', 'kiribati', 'micronesia', 'marshall islands', 'palau', 'nauru', 'tuvalu']
    }
  };

  function toggleCheckbox(checkbox) {
    const ngComponent = checkbox.__ngContext__;

    if (ngComponent) {
      const componentIndex = ngComponent.findIndex(item => item && typeof item === 'object' && 'toggle' in item);
      if (componentIndex !== -1) {
        ngComponent[componentIndex].toggle();
        return true;
      }
    }

    checkbox.focus();
    checkbox.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', keyCode: 32, bubbles: true }));
    checkbox.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', keyCode: 32, bubbles: true }));
    return true;
  }

  function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  function expandCollapsedSections() {
    console.log('Expanding collapsed country sections...');

    // Find all zippy buttons (expand/collapse buttons)
    const zippyButtons = document.querySelectorAll('material-button[debug-id="zippy-button"]');
    let expandedCount = 0;

    zippyButtons.forEach(button => {
      const ariaLabel = button.querySelector('button')?.getAttribute('aria-label') || '';

      // Check if it's collapsed (contains "Expand row" in aria-label)
      if (ariaLabel.includes('Expand row')) {
        console.log(`  Expanding: ${ariaLabel}`);
        const innerButton = button.querySelector('button');
        if (innerButton) {
          innerButton.click();
          expandedCount++;
        }
      }
    });

    console.log(`✓ Expanded ${expandedCount} sections`);
    return expandedCount;
  }

  function getAllAvailableCountries() {
    // Debug helper: Get all available country names from checkboxes
    const checkboxes = document.querySelectorAll('mat-checkbox');
    const countries = [];
    checkboxes.forEach(checkbox => {
      let label = checkbox.getAttribute('aria-label');
      if (!label) {
        const mainTextSpan = checkbox.querySelector('span.main-text');
        if (mainTextSpan) {
          label = mainTextSpan.textContent.trim();
        }
      }
      if (label) {
        countries.push(label);
      }
    });
    return countries.sort();
  }

  function normalizeText(text) {
    // Normalize Unicode characters, apostrophe variants, and convert to lowercase
    return text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')  // Remove diacritical marks
      .replace(/[\u2018\u2019\u201B\u02BC\u02BB`]/g, "'")  // Normalize all apostrophe/quote variants to straight apostrophe
      .toLowerCase()
      .trim();
  }

  function selectCountries(countryList) {
    const checkboxes = document.querySelectorAll('mat-checkbox');
    let selectedCount = 0;
    const notFound = [];

    // Normalize country list for matching (handle variations)
    // First try exact match (case-insensitive), then normalized
    const exactMatchList = countryList.map(c => c.toLowerCase().trim());
    const normalizedList = countryList.map(c => normalizeText(c));
    
    checkboxes.forEach(checkbox => {
      // Try to get label from span.main-text first (most reliable for Google Play Console)
      let label = null;
      const mainTextSpan = checkbox.querySelector('span.main-text');
      if (mainTextSpan) {
        label = mainTextSpan.textContent.trim();
      }
      
      // Fallback to aria-label if main-text not found
      if (!label) {
        label = checkbox.getAttribute('aria-label');
      }
      
      if (label) {
        const exactLabel = label.toLowerCase().trim();
        const normalizedLabel = normalizeText(label);
        
        // Try exact match first (case-insensitive)
        if (exactMatchList.includes(exactLabel)) {
          const isChecked = checkbox.getAttribute('aria-checked') === 'true';
          if (!isChecked) {
            toggleCheckbox(checkbox);
            selectedCount++;
            console.log(`  ✓ Selected: ${label}`);
          }
        } else if (normalizedList.includes(normalizedLabel)) {
          // Try normalized match (handles accented characters)
          const isChecked = checkbox.getAttribute('aria-checked') === 'true';
          if (!isChecked) {
            toggleCheckbox(checkbox);
            selectedCount++;
            console.log(`  ✓ Selected: ${label} (normalized match)`);
          }
        } else {
          // Try fuzzy matching for common variations
          const matches = normalizedList.some(country => {
            // Handle variations like "&" vs "and", parentheses, etc.
            const countryNormalized = country.replace(/&/g, 'and').replace(/\([^)]*\)/g, '').trim();
            const labelNormalized = normalizedLabel.replace(/&/g, 'and').replace(/\([^)]*\)/g, '').trim();
            return countryNormalized === labelNormalized;
          });
          
          if (matches) {
            const isChecked = checkbox.getAttribute('aria-checked') === 'true';
            if (!isChecked) {
              toggleCheckbox(checkbox);
              selectedCount++;
              console.log(`  ✓ Selected: ${label} (fuzzy match)`);
            }
          }
        }
      }
    });

    // Log countries that weren't found
    countryList.forEach(country => {
      const found = Array.from(checkboxes).some(checkbox => {
        let label = checkbox.getAttribute('aria-label');
        if (!label) {
          const mainTextSpan = checkbox.querySelector('span.main-text');
          if (mainTextSpan) {
            label = mainTextSpan.textContent.trim();
          }
        }
        if (!label) return false;
        
        const exactLabel = label.toLowerCase().trim();
        const normalizedLabel = normalizeText(label);
        const normalizedCountry = normalizeText(country);
        
        return exactLabel === country.toLowerCase().trim() ||
               normalizedLabel === normalizedCountry ||
               country.replace(/&/g, 'and').replace(/\([^)]*\)/g, '').trim().toLowerCase() === 
               label.replace(/&/g, 'and').replace(/\([^)]*\)/g, '').trim().toLowerCase();
      });
      if (!found) {
        notFound.push(country);
      }
    });

    if (notFound.length > 0) {
      console.log(`  ⚠️ Could not find checkboxes for: ${notFound.join(', ')}`);
    }

    return selectedCount;
  }

  async function setPricesByTier() {
    console.log('=== Starting Play Console Price Update Process ===\n');
    console.log(`Base USD Price: $${BASE_USD_PRICE}\n`);

    let totalCountries = 0;
    Object.values(priceTiers).forEach(tier => {
      totalCountries += tier.countries.length;
    });
    console.log(`Total countries to process: ${totalCountries}\n`);

    const tierEntries = Object
      .entries(priceTiers)
      .filter(([key]) => !Array.isArray(SELECTED_TIERS) || SELECTED_TIERS.length === 0 || SELECTED_TIERS.includes(key));

    if (tierEntries.length === 0) {
      console.log('No tiers selected to process. Exiting.');
      return;
    }

    for (let i = 0; i < tierEntries.length; i++) {
      const [tierName, tierData] = tierEntries[i];
      const price = Math.round(BASE_USD_PRICE * tierData.multiplier * 100) / 100;

      console.log(`\n--- Processing ${tierName} (${i + 1}/${tierEntries.length}) ---`);
      console.log(`Price: $${price} (${tierData.multiplier * 100}% of base)`);
      console.log(`Countries: ${tierData.countries.length}`);

      // Step 1: Click "Set prices" button to open modal
      console.log('\nStep 1: Clicking "Set prices" button...');
      const setPricesButton = Array.from(document.querySelectorAll('button')).find(btn =>
        btn.textContent.trim() === 'Set prices'
      );

      if (!setPricesButton) {
        console.error('❌ Could not find "Set prices" button');
        continue;
      }

      setPricesButton.click();
      await wait(1000);

      // Step 1b: Expand collapsed sections
      console.log('\nStep 1b: Expanding collapsed country sections...');
      expandCollapsedSections();
      await wait(500);

      // Debug: Log all available countries (only on first tier to avoid spam)
      if (i === 0) {
        console.log('\nDebug: Available countries in Google Play Console:');
        const availableCountries = getAllAvailableCountries();
        console.log(availableCountries.slice(0, 20).join(', '), '... (showing first 20)');
        console.log(`Total available countries: ${availableCountries.length}`);
      }

      // Step 2: Select countries in the modal
      console.log('\nStep 2: Selecting countries in modal:');
      const selectedCount = selectCountries(tierData.countries);
      console.log(`\nSelected ${selectedCount} countries`);

      if (selectedCount === 0) {
        console.log('⚠️ No countries selected, skipping tier');
        continue;
      }

      await wait(500);

      // Step 3: Click "Set price" button (singular, inside modal)
      console.log('\nStep 3: Clicking "Set price" button...');
      const setPriceButton = Array.from(document.querySelectorAll('button')).find(btn =>
        btn.textContent.trim() === 'Set price'
      );

      if (!setPriceButton) {
        console.error('❌ Could not find "Set price" button');
        continue;
      }

      setPriceButton.click();
      await wait(1000);

      // Step 4: Enter price in input field
      console.log(`\nStep 4: Entering price: $${price}...`);
      const priceInput = document.querySelector('input[aria-label="New price in USD"]');

      if (!priceInput) {
        console.error('❌ Could not find price input field');
        continue;
      }

      priceInput.value = price.toString();
      priceInput.dispatchEvent(new Event('input', { bubbles: true }));
      priceInput.dispatchEvent(new Event('change', { bubbles: true }));
      await wait(500);

      // Step 5: Click "Update" button
      console.log('\nStep 5: Clicking "Update" button...');
      const updateButton = document.querySelector('button.yes-button');

      if (!updateButton) {
        console.error('❌ Could not find "Update" button');
        continue;
      }

      updateButton.click();

      console.log(`✅ Completed ${tierName}`);
      console.log('⏳ Step 6: Waiting 6 seconds for async operations...\n');
      await wait(6000);
    }

    console.log('\n=== Play Console Price Update Process Complete ===');
    console.log('Remember to click "Save changes" when you\'re ready!');
  }

  setPricesByTier();
}

