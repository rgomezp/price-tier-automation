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

// Deselect all tiers in the popup modal
const deselectAllTiersEl = document.getElementById('deselectAllTiers');
if (deselectAllTiersEl) {
  deselectAllTiersEl.addEventListener('click', () => {
    const checkboxes = document.querySelectorAll('.tier-option input[type="checkbox"]');
    checkboxes.forEach(cb => {
      cb.checked = false;
    });
  });
}
