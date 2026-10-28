import * as vscode from 'vscode';

export class DevSentinelViewProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = 'devsentinel.sidebarView';
  private _view?: vscode.WebviewView;

  constructor(
    private readonly _extensionUri: vscode.Uri,
    private readonly _apiUrl: string
  ) {}

  public resolveWebviewView(
    webviewView: vscode.WebviewView,
    _context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken
  ) {
    this._view = webviewView;

    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [this._extensionUri],
    };

    webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

    // Message bridge: React Webview <-> VS Code Extension Host
    webviewView.webview.onDidReceiveMessage(async (data) => {
      switch (data.type) {
        case 'openFile': {
          const { filePath, lineNumber } = data.payload;
          if (!filePath) return;
          try {
            const workspaceFolders = vscode.workspace.workspaceFolders;
            let targetUri: vscode.Uri;

            if (filePath.startsWith('/') || filePath.includes(':')) {
              targetUri = vscode.Uri.file(filePath);
            } else if (workspaceFolders && workspaceFolders.length > 0) {
              targetUri = vscode.Uri.joinPath(workspaceFolders[0].uri, filePath);
            } else {
              targetUri = vscode.Uri.file(filePath);
            }

            const doc = await vscode.workspace.openTextDocument(targetUri);
            const editor = await vscode.window.showTextDocument(doc);

            if (lineNumber && lineNumber > 0) {
              const pos = new vscode.Position(lineNumber - 1, 0);
              editor.selection = new vscode.Selection(pos, pos);
              editor.revealRange(new vscode.Range(pos, pos), vscode.TextEditorRevealType.InCenter);
            }
          } catch (err: any) {
            vscode.window.showErrorMessage(`Failed to open file ${filePath}: ${err.message}`);
          }
          break;
        }

        case 'insertPrompt': {
          const { text } = data.payload;
          const editor = vscode.window.activeTextEditor;
          if (editor) {
            editor.edit((editBuilder) => {
              editBuilder.insert(editor.selection.active, text);
            });
            vscode.window.showInformationMessage('DevSentinel: Injected reusable component prompt into editor.');
          } else {
            await vscode.env.clipboard.writeText(text);
            vscode.window.showInformationMessage('DevSentinel: Copied reusable component prompt to clipboard.');
          }
          break;
        }

        case 'triggerScan': {
          vscode.commands.executeCommand('devsentinel.scanWorkspace');
          break;
        }

        case 'openDashboard': {
          const config = vscode.workspace.getConfiguration('devsentinel');
          const url = config.get<string>('apiUrl', 'http://localhost:5173');
          vscode.env.openExternal(vscode.Uri.parse(url));
          break;
        }

        case 'showInfo': {
          vscode.window.showInformationMessage(data.payload.message);
          break;
        }
      }
    });
  }

  public postMessage(message: any) {
    if (this._view) {
      this._view.webview.postMessage(message);
    }
  }

  private _getHtmlForWebview(webview: vscode.Webview): string {
    const config = vscode.workspace.getConfiguration('devsentinel');
    const apiUrl = config.get<string>('apiUrl', 'http://localhost:8000');
    const webviewUrl = config.get<string>('dashboardUrl', 'http://localhost:3001');

    // In production, load bundled React app. In dev, connect to Vite or local dev server.
    return `<!DOCTYPE html>
<html lang="en" class="theme-vscode">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>DevSentinel IDE Dock</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: var(--vscode-sideBar-background, #1e1e1e);
      color: var(--vscode-editor-foreground, #cccccc);
      font-family: var(--vscode-font-family, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif);
      font-size: var(--vscode-font-size, 13px);
      overflow-x: hidden;
    }
    iframe {
      width: 100%;
      height: 100vh;
      border: none;
      background: transparent;
    }
  </style>
</head>
<body>
  <iframe 
    id="devsentinel-frame" 
    src="${webviewUrl}?mode=extension&api=${encodeURIComponent(apiUrl)}" 
    allow="clipboard-write; clipboard-read"
  ></iframe>
  <script>
    const vscode = acquireVsCodeApi();
    const iframe = document.getElementById('devsentinel-frame');

    // Forward messages from iframe React app to VS Code Extension Host
    window.addEventListener('message', (event) => {
      if (event.data && event.data.source === 'devsentinel-webview') {
        vscode.postMessage(event.data);
      }
    });

    // Forward messages from VS Code Extension Host to React iframe
    window.addEventListener('message', (event) => {
      if (event.data && event.data.source === 'devsentinel-extension') {
        iframe.contentWindow?.postMessage(event.data, '*');
      }
    });
  </script>
</body>
</html>`;
  }
}
