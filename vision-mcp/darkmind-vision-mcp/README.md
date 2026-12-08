# DARKMIND Vision MCP (Windows)

This MCP server adds image-analysis tools to Claude Code. It sends images to the FCC Anthropic Messages endpoint at `http://127.0.0.1:8082/v1/messages`.

## Tools
- `analyze_clipboard` — reads an image from the Windows clipboard (use Win+Shift+S first).
- `analyze_image` — analyzes a local PNG/JPG/JPEG/WEBP file.
- `compare_images` — compares two local image files.
- `inspect_ui` — audits a UI screenshot.

## Install
1. Extract this folder to `D:\AI_Projects\DARKMIND\vision-mcp`.
2. Open PowerShell in that folder and run:
   `npm install`
3. Add the `mcpServers` entry below to the `.mcp.json` in the DARKMIND project root (merge it with existing entries; do not overwrite other MCP servers):

```json
{
  "mcpServers": {
    "darkmind-vision": {
      "command": "C:\\Users\\Exostrider\\AppData\\Local\\pi-node\\current\\node.exe",
      "args": ["D:\\AI_Projects\\DARKMIND\\vision-mcp\\src\\index.js"],
      "env": {
        "FCC_BASE_URL": "http://127.0.0.1:8082",
        "FCC_AUTH_TOKEN": "freecc",
        "VISION_MODEL": "anthropic/nvidia_nim/nvidia/nemotron-3.5-super-vl-120b-a12b"
      }
    }
  }
}
```

4. Restart Claude Code / reload the VS Code window. Approve the project MCP server if prompted.
5. In Claude Code, take a screenshot using `Win+Shift+S`, then ask:
   `Use the analyze_clipboard tool from darkmind-vision to analyze the screenshot in my clipboard.`

## Notes
- FCC must be running on port 8082.
- This package does not modify the Claude Code input box or intercept Ctrl+V. It reads the Windows clipboard when Claude invokes `analyze_clipboard`.
- Supported image types: PNG, JPG, JPEG, WEBP. Maximum file size: 12 MB.
- The API token is stored in the MCP environment configuration, not in source code. The example uses the current local FCC token `freecc`.
- Do not commit `.mcp.json` if it contains credentials.
