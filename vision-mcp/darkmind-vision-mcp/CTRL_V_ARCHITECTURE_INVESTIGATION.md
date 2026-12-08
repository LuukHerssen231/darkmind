# Ctrl+V Architecture Investigation for VS Code

## Overview
This document investigates how clipboard images (from Win+Shift+S or other screenshot tools) can be accessed in VS Code and integrated with the DARKMIND Vision MCP server.

## Current State Analysis

### VS Code Clipboard Handling
1. **Native VS Code Clipboard API**: VS Code provides `vscode.env.clipboard` API for reading/writing text and images
2. **Extension Access**: Extensions can use `vscode.env.clipboard.readImage()` to get clipboard images as `Uint8Array`
3. **Paste Handling**: VS Code handles `Ctrl+V` natively for images in editors that support it (markdown, notebooks, etc.)

### Windows Clipboard (Win+Shift+S)
- **Snipping Tool**: Win+Shift+S captures screenshot to clipboard as PNG/DIB format
- **Format**: Typically CF_DIB (device-independent bitmap) or CF_PNG
- **Access**: Requires Windows APIs or PowerShell to read raw clipboard data

## Architecture Options

### Option 1: VS Code Extension (Recommended)
Create a VS Code extension that:
1. Listens for paste events or provides a command
2. Reads clipboard image via `vscode.env.clipboard.readImage()`
3. Saves to temporary file
4. Calls MCP tool via stdio or HTTP

```typescript
// Extension activation
export async function activate(context: vscode.ExtensionContext) {
  context.subscriptions.push(
    vscode.commands.registerCommand('darkmind-vision.analyzeClipboard', async () => {
      const image = await vscode.env.clipboard.readImage();
      if (image) {
        const tmpFile = await saveImageToTemp(image);
        // Call MCP server tool
        await callMcpTool('analyze_image', { image_path: tmpFile });
      }
    })
  );
}
```

### Option 2: PowerShell Bridge Script
Standalone script that:
1. Uses Windows Forms/Win32 API to read clipboard
2. Saves image to file
3. Calls MCP server via stdio

```powershell
# PowerShell clipboard access
Add-Type -AssemblyName System.Windows.Forms
$img = [System.Windows.Forms.Clipboard]::GetImage()
if ($img) {
  $img.Save("clipboard_image.png", [System.Drawing.Imaging.ImageFormat]::Png)
  # Call MCP
}
```

### Option 3: Node.js Clipboard Library
Use `clipboardy` or native Node.js addon:
- `clipboardy` supports image reading on Windows
- Can be integrated directly into MCP server as `analyze_clipboard` tool

## MCP Integration Points

### Current MCP Server Capabilities
- **analyze_image**: Takes local file path
- **compare_images**: Takes two local file paths  
- **inspect_ui**: Takes screenshot file path

### Proposed `analyze_clipboard` Tool
```javascript
{
  name: 'analyze_clipboard',
  description: 'Analyze image currently in Windows clipboard (from Win+Shift+S)',
  inputSchema: {
    type: 'object',
    properties: {
      prompt: { type: 'string', default: 'Describe this clipboard image.' },
      max_tokens: { type: 'number', default: 1024 },
      temperature: { type: 'number', default: 0.7 }
    }
  }
}
```

### Implementation in MCP Server
```javascript
import { clipboard } from 'electron'; // or use native addon

async function handleAnalyzeClipboard(args) {
  const image = clipboard.readImage();
  if (image.isEmpty()) {
    throw new McpError(ErrorCode.InvalidParams, 'No image in clipboard');
  }
  const pngBuffer = image.toPNG();
  // Save to temp file, then use existing analyze_image logic
}
```

## Security Considerations
- **Local Only**: All image processing stays local
- **Temp Files**: Auto-cleanup after analysis
- **No Network**: Images never leave machine except to FCC (localhost)
- **Size Limits**: Enforce 20MB limit on clipboard images

## Recommended Implementation Path

### Phase 1: PowerShell Bridge (Quick Win)
1. Create `analyze_clipboard.ps1` script
2. Register as Windows context menu or hotkey
3. Calls MCP server via stdio

### Phase 2: VS Code Extension (Better UX)
1. Create `darkmind-vision` extension
2. Add command palette entry: "DARKMIND: Analyze Clipboard Image"
3. Add keybinding: `Ctrl+Shift+V` (or similar)
4. Show results in VS Code output panel or webview

### Phase 3: Native MCP Tool (Best Integration)
1. Add `analyze_clipboard` to MCP server
2. Use `clipboardy` npm package for cross-platform support
3. Claude Code can directly call the tool

## Testing Checklist
- [ ] Win+Shift+S → Ctrl+V in VS Code markdown works
- [ ] PowerShell can read clipboard image
- [ ] Node.js can read clipboard image via clipboardy
- [ ] VS Code extension can read clipboard image
- [ ] MCP tool receives image and returns analysis
- [ ] Temp files cleaned up properly
- [ ] Error handling for empty clipboard

## Files to Create
1. `scripts/analyze_clipboard.ps1` - PowerShell bridge
2. `extension/package.json` - VS Code extension manifest
3. `extension/src/extension.ts` - Extension entry point
4. Update `src/index.js` - Add `analyze_clipboard` tool

## References
- [VS Code Clipboard API](https://code.visualstudio.com/api/references/vscode-api#env.clipboard)
- [clipboardy npm](https://github.com/sindresorhus/clipboardy)
- [Windows Clipboard Formats](https://learn.microsoft.com/en-us/windows/win32/dataxchg/standard-clipboard-formats)
- [MCP Specification](https://modelcontextprotocol.io/specification/2024-11-05)