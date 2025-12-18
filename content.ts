
// Fix: Declare chrome global for TypeScript environment
declare const chrome: any;

/**
 * Content Script: Monitors copy and cut events in the DOM.
 */

document.addEventListener('copy', (e: ClipboardEvent) => {
  handleClipboardEvent(e);
});

document.addEventListener('cut', (e: ClipboardEvent) => {
  handleClipboardEvent(e);
});

async function handleClipboardEvent(e: ClipboardEvent) {
  // We need to wait a tiny bit for the OS to update the clipboard,
  // or use the clipboardData from the event.
  const clipboardData = e.clipboardData;
  if (!clipboardData) return;

  // Prioritize Images
  const items = Array.from(clipboardData.items);
  const imageItem = items.find(item => item.type.startsWith('image/'));

  if (imageItem) {
    const file = imageItem.getAsFile();
    if (file) {
      if (file.size > 1024 * 1024) {
        console.warn('ClipKeep: Image too large (>1MB), skipping.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        sendToBackground('image', base64);
      };
      reader.readAsDataURL(file);
      return;
    }
  }

  // Handle Text/Links
  const text = clipboardData.getData('text/plain');
  if (text && text.trim()) {
    const type = isValidUrl(text) ? 'link' : 'text';
    sendToBackground(type, text.trim());
  }
}

function isValidUrl(str: string) {
  try {
    new URL(str);
    return true;
  } catch {
    return false;
  }
}

function sendToBackground(type: string, content: string) {
  if (typeof chrome !== 'undefined' && chrome.runtime) {
    chrome.runtime.sendMessage({
      action: 'ADD_CLIPBOARD_ITEM',
      payload: { type, content }
    });
  }
}
