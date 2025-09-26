import * as vscode from 'vscode';

export class HardcodedSecretFixProvider implements vscode.CodeActionProvider {

    public static readonly providedCodeActionKinds = [
        vscode.CodeActionKind.QuickFix
    ];

    provideCodeActions(
        document: vscode.TextDocument,
        range: vscode.Range,
        context: vscode.CodeActionContext,
        token: vscode.CancellationToken
    ): vscode.ProviderResult<(vscode.Command | vscode.CodeAction)[]> {

        console.log("CodeActionProvider triggered.");
        if (context.diagnostics.length === 0) {
            console.log("No diagnostics found at this location.");
            return;
        }

        console.log("Diagnostics present:", context.diagnostics.map(d => ({ message: d.message, code: d.code })));

        // ✅ Match any diagnostic whose code ends with 'generic-hardcoded-secret'
        const diagnostic = context.diagnostics.find(diag => {
            const code = typeof diag.code === 'string' ? diag.code : '';
            return code.endsWith('generic-hardcoded-secret');
        });

        if (!diagnostic) {
            console.log("Did not find a diagnostic with code 'generic-hardcoded-secret'.");
            return;
        }

        console.log("Found matching diagnostic. Creating quick fix…");

        const fixAction = new vscode.CodeAction('Replace with environment variable', vscode.CodeActionKind.QuickFix);
        fixAction.edit = new vscode.WorkspaceEdit();
        const originalText = document.getText(diagnostic.range);

        // Handles both single and double quotes
        const secretValueMatch = originalText.match(/[:=]\s*['"](.*)['"]/);
        if (secretValueMatch && secretValueMatch[1]) {
            const secretValue = secretValueMatch[1];
            const replacementText = originalText.replace(secretValueMatch[0], `= process.env.YOUR_VARIABLE_NAME`);
            fixAction.edit.replace(document.uri, diagnostic.range, replacementText);
        }

        fixAction.diagnostics = [diagnostic];
        fixAction.isPreferred = true;

        return [fixAction];
    }
}
