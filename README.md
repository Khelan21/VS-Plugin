# CognitiveTrust VS Code Extension

[cite_start]This extension helps developers write more secure code by identifying and fixing common insecure patterns as they code. [cite: 4]

## Features

- [cite_start]**Security Scanning**: Uses Semgrep to scan your code on save for hardcoded secrets and missing authorization checks. [cite: 10]
- [cite_start]**Auto-Fix**: Provides a one-click fix to replace hardcoded secrets with environment variable placeholders. [cite: 11, 35]
- [cite_start]**Prompt Enrichment**: Enhances your prompts to AI code generators with security requirements. [cite: 8]

## Setup

1. Clone this repository.
2. Run `npm install`.
3. Open the project in VS Code and press `F5` to launch the Extension Development Host window.

## Usage

1. Open a JavaScript or TypeScript file.
2. Add a hardcoded secret like `const api_key = 'some_long_secret_key_12345';`.
3. Save the file. A warning will appear.
4. Click the lightbulb icon to apply the quick fix.
5. Use the Command Palette (`Ctrl+Shift+P`) to run `CognitiveTrust: Enhance Prompt`.