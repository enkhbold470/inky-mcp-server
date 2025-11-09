# Testing Inky MCP Server

## Quick Start: Test Before Deploying to Cursor

**Recommended order of testing:**

1. ✅ **Test API endpoint directly** (fastest, validates backend)
2. ✅ **Test MCP server locally** (validates MCP protocol)
3. ✅ **Test with local Cursor config** (validates Cursor integration)

---

## Method 1: Test API Endpoint Directly (Fastest - Recommended First)

Since the MCP server is just a proxy to your API, test the backend API first:

### Using curl

```bash
# Set your credentials
export API_KEY="inky_YOUR_TOKEN_HERE"
export INKY_API_URL="http://localhost:3000"  # or your production URL

# Test 1: List tools
curl -X POST ${INKY_API_URL}/api/mcp \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${API_KEY}" \
  -d '{
    "jsonrpc": "2.0",
    "method": "tools/list",
    "params": {},
    "id": 1
  }'

# Test 2: List all rules
curl -X POST ${INKY_API_URL}/api/mcp \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${API_KEY}" \
  -d '{
    "jsonrpc": "2.0",
    "method": "tools/call",
    "params": {
      "name": "list_rules",
      "arguments": {}
    },
    "id": 2
  }'
```

**Expected:** Both should return JSON-RPC 2.0 responses with `result` field.

### Using Postman

1. Import `postman-mcp-collection.json` from the root directory
2. Set collection variables:
   - `base_url`: `http://localhost:3000` (or your production URL)
   - `mcp_token`: Your `inky_...` token
3. Run "List Tools" request
4. Run "List All Rules" request

---

## Method 2: Test MCP Server Locally (Validates MCP Protocol)

### Option A: Automated Test Script (Easiest)

```bash
# Build first
pnpm build

# Run automated tests
API_KEY="inky_YOUR_TOKEN_HERE" INKY_API_URL="http://localhost:3000" pnpm test
```

This script simulates Cursor's MCP protocol messages and tests:
- `tools/list` request
- `tools/call` with `list_rules` (no args)
- `tools/call` with `list_rules` (with repository_id)

### Option B: Manual Testing

```bash
# Build the package
pnpm install
pnpm build

# Set your API key and URL
export API_KEY="inky_YOUR_TOKEN_HERE"
export INKY_API_URL="http://localhost:3000"  # or your production URL

# Run the server (it will wait for stdio input)
node dist/index.js
```

The server will run on stdio and wait for MCP protocol messages. You can send JSON-RPC messages manually or use the test script above.

---

## Method 3: Test with Cursor Locally (Before Deploying)

**This is the final step before deploying to production!**

### Step 1: Build and Link Locally

```bash
cd packages/mcp-server
pnpm install
pnpm build
pnpm link  # Makes it available globally
```

### Step 2: Configure Cursor to Use Local Build

Edit `~/.cursor/mcp.json` (macOS/Linux) or `%APPDATA%\Cursor\mcp.json` (Windows):

```json
{
  "mcpServers": {
    "inky": {
      "command": "node",
      "args": ["/Users/inky/Desktop/packages/mcp-server/dist/index.js"],
      "env": {
        "API_KEY": "inky_YOUR_TOKEN_HERE",
        "INKY_API_URL": "http://localhost:3000"
      }
    }
  }
}
```

**Note:** Use the absolute path to your local `dist/index.js` file.

### Step 3: Test in Cursor

1. **Restart Cursor IDE** (important!)
2. Open Cursor's MCP panel or chat
3. Try asking: "List all my coding rules"
4. Verify the response is correct

### Step 4: Verify It Works

- ✅ MCP server should appear in Cursor's MCP servers list
- ✅ You should be able to call `list_rules` tool
- ✅ Responses should match your backend API

---

## Method 4: Test via npx (After Publishing)

Once published to npm, you can test the published version:

### Option A: Using npx directly

```bash
API_KEY="inky_YOUR_TOKEN_HERE" INKY_API_URL="http://localhost:3000" npx -y inky-mcp-server
```

### Option B: Link locally for testing

```bash
cd packages/mcp-server
pnpm link

# In another terminal
API_KEY="inky_YOUR_TOKEN_HERE" INKY_API_URL="http://localhost:3000" inky-mcp
```

## Troubleshooting

### Error: "command not found"

If you get `sh: inky-mcp: command not found`, try:
- Use `npx -y inky-mcp-server` (npx will handle the binary)
- Or use the full path: `node node_modules/inky-mcp-server/dist/index.js`

### Error: "API_KEY environment variable is required"

Make sure you've set the `API_KEY` environment variable before running the server.

### Error: "Backend API error"

- Verify your backend is running
- Check that `INKY_API_URL` is correct
- Verify your API token is valid
- Check backend logs for errors

### MCP Server Not Appearing in Cursor

- Make sure you restarted Cursor after editing `mcp.json`
- Check Cursor's developer console for errors
- Verify the path to `dist/index.js` is correct (use absolute path)
- Ensure the file has execute permissions: `chmod +x dist/index.js`

### Test Script Not Working

- Make sure you've built the project: `pnpm build`
- Verify `dist/index.js` exists
- Check that environment variables are set correctly

