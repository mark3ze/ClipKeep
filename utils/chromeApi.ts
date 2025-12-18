
// Fix: Declare chrome global for TypeScript environment
declare const chrome: any;

import { ExtensionStorage, ClipboardItem } from '../types';

/**
 * Detects if we are running inside a Chrome Extension environment.
 */
const isExtension = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;

/**
 * Mock storage for browser preview
 */
let mockHistory: ClipboardItem[] = [];

export const storage = {
  getHistory: async (): Promise<ClipboardItem[]> => {
    if (isExtension) {
      return new Promise((resolve) => {
        chrome.storage.local.get(['clipboardHistory'], (result) => {
          resolve(result.clipboardHistory || []);
        });
      });
    } else {
      const saved = localStorage.getItem('clipkeep_mock_history');
      return saved ? JSON.parse(saved) : [];
    }
  },

  setHistory: async (history: ClipboardItem[]): Promise<void> => {
    const limitedHistory = history.slice(0, 5);
    if (isExtension) {
      return new Promise((resolve) => {
        chrome.storage.local.set({ clipboardHistory: limitedHistory }, () => {
          resolve();
        });
      });
    } else {
      localStorage.setItem('clipkeep_mock_history', JSON.stringify(limitedHistory));
    }
  },

  clearHistory: async (): Promise<void> => {
    if (isExtension) {
      return new Promise((resolve) => {
        chrome.storage.local.set({ clipboardHistory: [] }, () => {
          resolve();
        });
      });
    } else {
      localStorage.removeItem('clipkeep_mock_history');
    }
  }
};

export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy: ', err);
    return false;
  }
};
