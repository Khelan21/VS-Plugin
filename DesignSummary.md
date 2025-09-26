# Design Summary

## How It Works

[cite_start]The extension hooks into the `onDidSaveTextDocument` event in VS Code.  When a supported file is saved, it executes the Semgrep command-line tool as a subprocess, passing it the file path and a custom set of rules. The JSON output from Semgrep is parsed to create VS Code Diagnostics (warnings), which are displayed in the editor. A `CodeActionProvider` is used to offer quick fixes for specific diagnostic codes.

## [cite_start]Supported Security Issues [cite: 57]

1.  [cite_start]**Hardcoded Secrets**: Detects API keys, tokens, and passwords directly in the code. [cite: 23, 40]
2.  [cite_start]**Missing Authorization Checks**: Detects Express.js routes that may be missing authorization middleware. [cite: 25, 41]

## [cite_start]How to Scale Further [cite: 58]

To scale the extension, we would:
- Add more `.yml` rule files to the `/rules` directory to support more languages and vulnerability types.
- Enhance the `CodeActionProvider` to offer fixes for other issues.
- Improve performance by only scanning changed lines (`git diff`) instead of the whole file.