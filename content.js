// Button text patterns to look for (Zoom may vary the wording)
const BUTTON_TEXT_PATTERNS = [
  "Join from Zoom Workplace app",
  "Join from Zoom",
  "Launch Meeting"
];

const OBSERVER_TIMEOUT = 30000;

const INJECTED_BUTTON_PROPERTY = 'data-zoom-browser-join';

// Check if element text matches any pattern
function matchesButtonText(text) {
  const normalized = text.trim();
  return BUTTON_TEXT_PATTERNS.some(pattern => normalized.includes(pattern));
}

// Find the Zoom join button on the page
function findZoomButton() {
  // Look for elements with role="button" that contain target text
  const buttons = document.querySelectorAll('[role="button"]');
  for (const button of buttons) {
    if (matchesButtonText(button.textContent)) {
      return button;
    }
  }
  return null;
}

// Check if button has already been injected
function alreadyInjected() {
  return document.querySelector(`[${INJECTED_BUTTON_PROPERTY}]`) !== null;
}

// Inject the "Join from Browser" button
function injectBrowserButton(originalButton) {
  if (alreadyInjected()) return;

  const parent = originalButton.parentElement;
  const grandparent = parent?.parentElement;
  if (!grandparent) return;

  // Style grandparent
  grandparent.style.rowGap = '8px';

  // Create new button, copying class from original
  const browserButton = document.createElement('div');
  browserButton.className = originalButton.className;
  browserButton.setAttribute('role', 'button');
  browserButton.setAttribute('tabindex', '0');
  browserButton.setAttribute('web_client', '');
  browserButton.setAttribute(INJECTED_BUTTON_PROPERTY, 'true'); // marker to prevent duplicates
  browserButton.textContent = 'Join from Browser';
  browserButton.style.marginTop = '10px';

  // Insert into grandparent (after the parent container)
  grandparent.appendChild(browserButton);

  console.log('[Zoom Join from Browser] Button injected successfully');
}

// Find existing button, inject new under it if not already injected
function tryInjectButton() {
  const zoomButton = findZoomButton();
  if (zoomButton && !alreadyInjected()) {
    injectBrowserButton(zoomButton);
    return true;
  }
  return false;
}

// Initial attempt
tryInjectButton();

// Use MutationObserver to handle dynamically loaded content
const observer = new MutationObserver((mutations) => {
  if (tryInjectButton()) {
    // Button found and injected, stop observing
    observer.disconnect();
  }
});

// Start observing if button has not been injected yet
if (!alreadyInjected()) {
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  // Stop observing after timeout
  setTimeout(() => {
    observer.disconnect();
  }, OBSERVER_TIMEOUT);
}
