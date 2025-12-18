
export type ClipboardItemType = 'text' | 'link' | 'image';

export interface ClipboardItem {
  id: string;
  type: ClipboardItemType;
  content: string; // Raw text, URL, or Base64 Image
  timestamp: number;
  preview?: string; // Optional shortened preview for UI
}

export interface ExtensionStorage {
  clipboardHistory: ClipboardItem[];
}
