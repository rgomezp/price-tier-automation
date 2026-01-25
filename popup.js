// Auto-detect platform when popup opens
async function detectPlatform() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const url = tab.url;
    
    if (!url) {
      return null;
    }

    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();

    // Check for App Store Connect
    if (hostname.includes('appstoreconnect.apple.com')) {
      return {
        type: 'apple',
        name: 'App Store Connect',
        scriptFile: 'app-store-connect.js',
        functionName: 'runAppStoreConnectAutomation'
      };
    }

    // Check for Google Play Console
    if (hostname.includes('play.google.com') || hostname.includes('console.cloud.google.com')) {
      return {
        type: 'play',
        name: 'Google Play Console',
        scriptFile: 'play-console.js',
        functionName: 'runPlayConsoleAutomation'
      };
    }

    return null;
  } catch (error) {
    console.error('Error detecting platform:', error);
    return null;
  }
}

// Update platform info when popup loads
(async () => {
  const platformInfo = document.getElementById('platform-info');
  const platformName = document.getElementById('platform-name');
  const startButton = document.getElementById('startButton');
  
  const detected = await detectPlatform();
  if (detected) {
    platformName.textContent = detected.name;
    platformInfo.style.display = 'block';
    platformInfo.style.backgroundColor = '#d4edda';
    platformInfo.style.border = '1px solid #c3e6cb';
    startButton.disabled = false;
  } else {
    platformName.textContent = 'Unknown - Please navigate to App Store Connect or Google Play Console';
    platformInfo.style.display = 'block';
    platformInfo.style.backgroundColor = '#f8d7da';
    platformInfo.style.border = '1px solid #f5c6cb';
    startButton.disabled = true;
  }
})();

document.getElementById('startButton').addEventListener('click', async () => {
  const basePrice = parseFloat(document.getElementById('basePrice').value);
  const button = document.getElementById('startButton');
  const status = document.getElementById('status');

  if (!basePrice || basePrice <= 0) {
    showStatus('Please enter a valid price', 'error');
    return;
  }

  const selectedTiers = Array.from(
    document.querySelectorAll('.tier-option input[type="checkbox"]:checked')
  ).map(cb => cb.id);

  if (selectedTiers.length === 0) {
    showStatus('Please select at least one tier to run', 'error');
    return;
  }

  // Auto-detect platform
  const platform = await detectPlatform();
  if (!platform) {
    showStatus('Could not detect platform. Please navigate to App Store Connect or Google Play Console.', 'error');
    return;
  }

  button.disabled = true;
  showStatus('Starting automation...', 'running');

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    // Use detected platform
    const scriptFile = platform.scriptFile;
    const functionName = platform.functionName;

    // First, inject the platform-specific script file
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: [scriptFile]
    });

    // Then, execute the automation function
    // We need to wait a moment for the script to fully load
    await new Promise(resolve => setTimeout(resolve, 100));

    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (BASE_USD_PRICE, SELECTED_TIERS, functionName) => {
        if (typeof window[functionName] === 'function') {
          window[functionName](BASE_USD_PRICE, SELECTED_TIERS);
        } else {
          console.error(`Function ${functionName} not found. Make sure the script was loaded correctly.`);
          console.log('Available functions:', Object.keys(window).filter(k => typeof window[k] === 'function'));
        }
      },
      args: [basePrice, selectedTiers, functionName]
    });

    showStatus(`Automation started for ${platform.name}! Check the browser console for progress.`, 'success');

    // Re-enable button after 5 seconds
    setTimeout(() => {
      button.disabled = false;
    }, 5000);

  } catch (error) {
    showStatus(`Error: ${error.message}`, 'error');
    button.disabled = false;
  }
});

function showStatus(message, type) {
  const status = document.getElementById('status');
  status.textContent = message;
  status.className = type;
  status.style.display = 'block';
}

// Update the select/deselect all button text based on checkbox state
function updateSelectAllButton() {
  const deselectAllTiersEl = document.getElementById('deselectAllTiers');
  if (!deselectAllTiersEl) return;
  
  const checkboxes = document.querySelectorAll('.tier-option input[type="checkbox"]');
  const allChecked = Array.from(checkboxes).every(cb => cb.checked);
  const allUnchecked = Array.from(checkboxes).every(cb => !cb.checked);
  
  if (allUnchecked) {
    deselectAllTiersEl.textContent = 'Select all';
  } else {
    deselectAllTiersEl.textContent = 'Deselect all';
  }
}

// Select/deselect all tiers in the popup modal
function initializeSelectAllButton() {
  const deselectAllTiersEl = document.getElementById('deselectAllTiers');
  if (deselectAllTiersEl) {
    deselectAllTiersEl.addEventListener('click', () => {
      const checkboxes = document.querySelectorAll('.tier-option input[type="checkbox"]');
      const allChecked = Array.from(checkboxes).every(cb => cb.checked);
      
      // If all are checked, deselect all. Otherwise, select all.
      checkboxes.forEach(cb => {
        cb.checked = !allChecked;
      });
      
      updateSelectAllButton();
    });
    
    // Update button text when individual checkboxes change
    document.querySelectorAll('.tier-option input[type="checkbox"]').forEach(checkbox => {
      checkbox.addEventListener('change', updateSelectAllButton);
    });
    
    // Initialize button text
    updateSelectAllButton();
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeSelectAllButton);
} else {
  // DOM is already loaded
  initializeSelectAllButton();
}

// Tier country mappings (matching app-store-connect.js)
const tierCountries = {
  tier1_110: ['CHE', 'NOR', 'ISL', 'LUX', 'QAT', 'ARE', 'KWT'],
  tier2_100: ['USA', 'AUS', 'DNK', 'SWE', 'NLD', 'DEU', 'AUT', 'BEL', 'FIN', 'IRL', 'SGP', 'HKG', 'BRN', 'MAC', 'GBR', 'CAN'],
  tier3_85: ['FRA', 'JPN', 'KOR', 'NZL', 'ISR'],
  tier4_70: ['ITA', 'ESP', 'SAU', 'BHR', 'OMN', 'TWN', 'PRT', 'GRC', 'CYP', 'MLT'],
  tier5_60: ['EST', 'CZE', 'SVN', 'LTU', 'LVA', 'SVK', 'POL', 'HRV', 'HUN', 'CHL', 'URY', 'CRI', 'PAN'],
  tier6_50: ['ROU', 'BGR', 'SRB', 'MNE', 'MKD', 'ALB', 'BIH', 'RUS', 'BLR', 'UKR', 'MDA', 'TUR', 'MEX', 'BRA', 'ARG', 'CHN', 'MYS', 'THA'],
  tier7_40: ['XKS', 'COL', 'PER', 'ECU', 'DOM', 'JAM', 'ZAF', 'BWA', 'JOR', 'LBN', 'AIA', 'ATG', 'BMU', 'CYM', 'DMA', 'GRD', 'KNA', 'LCA', 'MSR', 'TCA', 'VCT', 'VGB'],
  tier8_30: ['BOL', 'PRY', 'SLV', 'GTM', 'HND', 'NIC', 'TTO', 'BRB', 'BHS', 'GUY', 'SUR', 'BLZ', 'VEN', 'VNM', 'IDN', 'PHL', 'KHM', 'LAO', 'MMR', 'LKA', 'MNG', 'KAZ', 'UZB', 'KGZ', 'TJK', 'TKM', 'AZE', 'ARM', 'GEO', 'EGY', 'MAR', 'DZA', 'TUN', 'LBY', 'MUS', 'SYC'],
  tier9_25: ['IND', 'PAK', 'NPL', 'BTN', 'MDV', 'AFG', 'IRQ', 'YEM', 'KEN', 'TZA', 'UGA', 'RWA', 'GHA', 'NGA', 'SEN', 'CIV', 'CMR', 'AGO', 'ZMB', 'ZWE', 'MOZ', 'MDG', 'MWI', 'BEN', 'BFA', 'MLI', 'NER', 'TCD', 'MRT', 'GAB', 'COG', 'COD', 'CAF', 'SWZ'],
  tier10_20: ['GNB', 'SLE', 'LBR', 'GMB', 'STP', 'CPV', 'PNG', 'FJI', 'SLB', 'VUT', 'TON', 'FSM', 'PLW', 'NRU']
};

// Initialize tier expand functionality
function initializeTierExpand() {
  // Populate country lists
  Object.keys(tierCountries).forEach(tierId => {
    const countriesDiv = document.getElementById(`${tierId}-countries`);
    if (countriesDiv) {
      const countries = tierCountries[tierId];
      countriesDiv.textContent = countries.join(', ');
    }
  });

  // Add click handlers for expand links
  document.querySelectorAll('.tier-expand').forEach(expandLink => {
    expandLink.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation(); // Prevent triggering the checkbox
      const tierId = expandLink.getAttribute('data-tier');
      const countriesDiv = document.getElementById(`${tierId}-countries`);
      
      if (countriesDiv) {
        const isExpanded = countriesDiv.classList.contains('expanded');
        if (isExpanded) {
          countriesDiv.classList.remove('expanded');
          expandLink.textContent = 'Expand';
        } else {
          countriesDiv.classList.add('expanded');
          expandLink.textContent = 'Collapse';
        }
      }
    });
  });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeTierExpand);
} else {
  // DOM is already loaded
  initializeTierExpand();
}
