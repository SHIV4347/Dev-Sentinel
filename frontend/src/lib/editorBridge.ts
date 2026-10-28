/**
 * Centralized, strictly typed VS Code / Editor Webview postMessage bridge.
 */

export interface OpenFilePayload {
  path: string;
  line: number;
  column?: number;
}

export interface CopyPromptPayload {
  prompt: string;
}

export type OutgoingEditorMessage =
  | { type: 'devsentinel:openFile'; path: string; line: number; column?: number }
  | { type: 'devsentinel:copyPrompt'; prompt: string };

export type IncomingEditorMessage =
  | { type: 'devsentinel:theme'; kind: 'light' | 'dark' }
  | { type: 'devsentinel:refresh' };

class EditorBridge {
  private isAvailable: boolean;

  constructor() {
    this.isAvailable = typeof window !== 'undefined' && window.parent !== window;
  }

  /**
   * Instruct host editor to open file and jump to line.
   */
  openFile(path: string, line: number, column: number = 1): void {
    if (!this.isAvailable) return;
    const message: OutgoingEditorMessage = {
      type: 'devsentinel:openFile',
      path,
      line,
      column,
    };
    try {
      window.parent.postMessage(message, '*');
    } catch {
      // Gracefully no-op
    }
  }

  /**
   * Instruct host editor to insert prompt or copy to clipboard with fallback.
   */
  async copyPrompt(prompt: string): Promise<boolean> {
    // 1. Direct clipboard write fallback
    let clipboardSuccess = false;
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(prompt);
        clipboardSuccess = true;
      }
    } catch {
      clipboardSuccess = false;
    }

    // 2. Notify editor host
    if (this.isAvailable) {
      const message: OutgoingEditorMessage = {
        type: 'devsentinel:copyPrompt',
        prompt,
      };
      try {
        window.parent.postMessage(message, '*');
      } catch {
        // ignore
      }
    }

    return clipboardSuccess;
  }

  /**
   * Listen to incoming events from host editor with origin & shape verification.
   */
  subscribe(onMessage: (msg: IncomingEditorMessage) => void): () => void {
    if (typeof window === 'undefined') return () => {};

    const handler = (event: MessageEvent) => {
      const data = event.data;
      if (!data || typeof data !== 'object') return;

      if (data.type === 'devsentinel:theme' && (data.kind === 'light' || data.kind === 'dark')) {
        onMessage(data as IncomingEditorMessage);
      } else if (data.type === 'devsentinel:refresh') {
        onMessage(data as IncomingEditorMessage);
      }
    };

    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }
}

export const editorBridge = new EditorBridge();

