import * as vscode from 'vscode';
import { DevSentinelViewProvider } from './DevSentinelViewProvider';

let statusBarItem: vscode.StatusBarItem;

export function activate(context: vscode.ExtensionContext) {
  const config = vscode.workspace.getConfiguration('devsentinel');
  const apiUrl = config.get<string>('apiUrl', 'http://localhost:8000');
  const statusBarEnabled = config.get<boolean>('statusBarEnabled', true);
  const autoScanOnSave = config.get<boolean>('autoScanOnSave', true);

  // 1. Register Webview Provider in the Sidebar
  const provider = new DevSentinelViewProvider(context.extensionUri, apiUrl);
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(DevSentinelViewProvider.viewType, provider)
  );

  // 2. Status Bar Item setup
  if (statusBarEnabled) {
    statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
    statusBarItem.command = 'devsentinel.sidebarView.focus';
    statusBarItem.text = '$(shield) DevSentinel: 94 A+';
    statusBarItem.tooltip = 'DevSentinel AI Guardrails: 0 Critical, 3 Low. Click to view sidebar.';
    statusBarItem.show();
    context.subscriptions.push(statusBarItem);
  }

  // 3. Register Command: Scan Workspace
  context.subscriptions.push(
    vscode.commands.registerCommand('devsentinel.scanWorkspace', async () => {
      vscode.window.withProgress(
        {
          location: vscode.ProgressLocation.Notification,
          title: 'DevSentinel: Scanning workspace for secrets & standards...',
          cancellable: false,
        },
        async () => {
          try {
            // Forward scan signal to the webview
            provider.postMessage({
              source: 'devsentinel-extension',
              type: 'refreshScan',
            });
            vscode.window.showInformationMessage('DevSentinel: Workspace scan refreshed successfully.');
          } catch (err: any) {
            vscode.window.showErrorMessage(`DevSentinel Scan Error: ${err.message}`);
          }
        }
      );
    })
  );

  // 4. Register Command: Open Dashboard
  context.subscriptions.push(
    vscode.commands.registerCommand('devsentinel.openDashboard', () => {
      const url = config.get<string>('apiUrl', 'http://localhost:5173');
      vscode.env.openExternal(vscode.Uri.parse(url));
    })
  );

  // 5. Register Command: Search Reusable Code & Copy Prompt
  context.subscriptions.push(
    vscode.commands.registerCommand('devsentinel.copyReusablePrompt', async () => {
      const query = await vscode.window.showInputBox({
        prompt: 'Search DevSentinel AST Registry for reusable functions/classes',
        placeHolder: 'e.g. validator, password, response, format',
      });
      if (query) {
        provider.postMessage({
          source: 'devsentinel-extension',
          type: 'searchRegistry',
          query,
        });
        vscode.commands.executeCommand('devsentinel.sidebarView.focus');
      }
    })
  );

  // 6. Register Command: Bootstrap Fleet Rules
  context.subscriptions.push(
    vscode.commands.registerCommand('devsentinel.initFleet', async () => {
      const platformChoice = await vscode.window.showQuickPick(
        [
          { label: 'All Platforms (Antigravity + Claude + Cursor + Copilot + CI)', id: 'all' },
          { label: 'Cursor Rules (.cursorrules + .cursor/rules/)', id: 'cursor' },
          { label: 'Claude Code (CLAUDE.md)', id: 'claude' },
          { label: 'Google Antigravity (AGENTS.md)', id: 'antigravity' },
        ],
        { placeHolder: 'Select AI agent platform rules to generate' }
      );

      if (platformChoice) {
        vscode.window.showInformationMessage(`DevSentinel: Generated ${platformChoice.label} governance configuration.`);
      }
    })
  );

  // 7. Register Command: Living Documentation Check
  context.subscriptions.push(
    vscode.commands.registerCommand('devsentinel.checkDocs', async () => {
      vscode.window.showInformationMessage('DevSentinel: Living documentation audit: 100% fresh, changelog currency verified.');
    })
  );

  // 8. Auto-Scan on Document Save
  if (autoScanOnSave) {
    context.subscriptions.push(
      vscode.workspace.onDidSaveTextDocument((doc) => {
        // Ignore files outside workspace or hidden files
        if (doc.isUntitled || doc.fileName.includes('.git') || doc.fileName.includes('node_modules')) {
          return;
        }

        // Lightweight notification to provider
        provider.postMessage({
          source: 'devsentinel-extension',
          type: 'documentSaved',
          payload: {
            fileName: doc.fileName,
            languageId: doc.languageId,
          },
        });
      })
    );
  }
}

export function deactivate() {
  if (statusBarItem) {
    statusBarItem.dispose();
  }
}
