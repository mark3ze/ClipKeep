
// Fix: Declare chrome global for TypeScript environment
declare const chrome: any;

import { ClipboardItem } from './types';

/**
 * Background Service Worker (Manifest V3)
 */

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'ADD_CLIPBOARD_ITEM') {
    processNewItem(message.payload);
  }
  return true; // Keep message channel open
});

async function processNewItem(payload: { type: any, content: string }) {
  const { type, content } = payload;

  // Retrieve existing history
  const result = await chrome.storage.local.get(['clipboardHistory']);
  let history: ClipboardItem[] = result.clipboardHistory || [];

  // 1. Avoid Duplicates (don't save if it's identical to the most recent item)
  if (history.length > 0 && history[0].content === content) {
    return;
  }

  // 2. Create New Item
  const newItem: ClipboardItem = {
    id: crypto.randomUUID(),
    type,
    content,
    timestamp: Date.now()
  };

  // 3. FIFO Logic (Add to start, keep max 5)
  const newHistory = [newItem, ...history].slice(0, 5);

  // 4. Update Storage
  await chrome.storage.local.set({ clipboardHistory: newHistory });
}
