import * as vscode from 'vscode';
import { exec } from 'child_process';
import * as path from 'path';
import { HardcodedSecretFixProvider } from './CodeActionProvider';

let diagnosticCollection: vscode.DiagnosticCollection;

export function activate(context: vscode.ExtensionContext) {
    console.log('CognitiveTrust extension is now active!');

    diagnosticCollection = vscode.languages.createDiagnosticCollection('cognitiveTrust');
    context.subscriptions.push(diagnosticCollection);

    // Prompt enrichment command
    const disposable = vscode.commands.registerCommand('cognitivetrust.enhancePrompt', async () => {
        const prompt = await vscode.window.showInputBox({
            prompt: 'Enter your prompt for code generation',
            placeHolder: 'e.g., create a login endpoint'
        });

        if (prompt) {
            let enhancedPrompt = prompt;
            if (prompt.toLowerCase().includes('login') || prompt.toLowerCase().includes('user')) {
                enhancedPrompt += ' -- Please ensure to include password hashing and input validation for security.';
            }
            if (prompt.toLowerCase().includes('api') || prompt.toLowerCase().includes('route')) {
                enhancedPrompt += ' -- Please ensure to include authorization middleware to protect the endpoint.';
            }
            vscode.window.showInformationMessage(`Enhanced Prompt: ${enhancedPrompt}`);
        }
    });
    context.subscriptions.push(disposable);

    // Scan on save
    context.subscriptions.push(
        vscode.workspace.onDidSaveTextDocument(document => {
            if (document.languageId === 'javascript' || document.languageId === 'typescript') {
                scanDocument(document, context);
            }
        })
    );

    // Register quick-fix provider
    context.subscriptions.push(
        vscode.languages.registerCodeActionsProvider(
            { pattern: '**/*.{js,ts}' },
            new HardcodedSecretFixProvider(),
            { providedCodeActionKinds: HardcodedSecretFixProvider.providedCodeActionKinds }
        )
    );
}

function scanDocument(doc: vscode.TextDocument, context: vscode.ExtensionContext) {
    const rulesPath = path.join(context.extensionPath, 'rules');
    const command = `semgrep --config "${rulesPath}" --json "${doc.fileName}"`;

    console.log(`Running command: ${command}`);

    exec(command, (error, stdout, stderr) => {
        if (error && !stdout) {
            console.error(`Semgrep execution error: ${error.message}`);
            vscode.window.showErrorMessage('Semgrep failed. Make sure it is installed and in your PATH.');
            return;
        }

        if (stderr) {
            console.log(`Semgrep stderr: ${stderr}`);
        }

        if (!stdout) {
            diagnosticCollection.set(doc.uri, []); // clear diagnostics if nothing found
            return;
        }

        const diagnostics: vscode.Diagnostic[] = [];
        try {
            const results = JSON.parse(stdout).results;
            console.log(`Found ${results.length} issues.`);

            results.forEach((issue: any) => {
                const range = new vscode.Range(
                    new vscode.Position(issue.start.line - 1, issue.start.col - 1),
                    new vscode.Position(issue.end.line - 1, issue.end.col - 1)
                );

                const severity = issue.extra.severity === 'ERROR'
                    ? vscode.DiagnosticSeverity.Error
                    : vscode.DiagnosticSeverity.Warning;

                const diagnostic = new vscode.Diagnostic(range, issue.extra.message, severity);

                // ✅ Normalize the code so it always matches our provider
                diagnostic.code = issue.check_id.split('.').pop();

                diagnostics.push(diagnostic);
            });

            diagnosticCollection.set(doc.uri, diagnostics);
        } catch (e) {
            console.error('Failed to parse Semgrep JSON output:', e);
            console.error('Raw stdout:', stdout);
            vscode.window.showErrorMessage('Error parsing Semgrep output. See Debug Console for details.');
        }
    });
}

export function deactivate() {}
