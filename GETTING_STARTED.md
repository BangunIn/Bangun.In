# 🚀 Getting Started with Bangun.In

## Welcome!

You're about to experience the first truly collaborative browser-based 3D modeling tool. This guide will get you up and running in 5 minutes.

---

## Step 1: Upgrade Node.js (REQUIRED)

**Current Version**: 14.21.3  
**Required Version**: 18.0.0 or higher

### Option A: Using NVM (Recommended)

NVM lets you switch between Node.js versions easily.

**Windows**:
1. Download NVM for Windows: https://github.com/coreybutler/nvm-windows/releases
2. Run the installer (nvm-setup.exe)
3. Open PowerShell/Command Prompt
4. Run:
   ```bash
   nvm install 18
   nvm use 18
   node --version  # Should show v18.x.x
   ```

**macOS/Linux**:
```bash
# If you don't have nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Then install Node 18
nvm install 18
nvm use 18
node --version  # Should show v18.x.x
```

### Option B: Direct Download

1. Visit https://nodejs.org
2. Download **LTS** version (18.x or 20.x)
3. Run installer
4. Restart your terminal/PowerShell
5. Verify: `node --version`

---

## Step 2: Start the Application

```bash
# Navigate to project
cd d:\Bangun.In

# Install dependencies (if not done)
npm install

# Start development server
npm run dev
```

The application will open at `http://localhost:3000` 🎉

---

## Step 3: Basic Usage

### Create Your First 3D Scene

1. **Add a Cube**:
   - Look at the **left panel** (Tools)
   - Click "➕ Add Cube"
   - A cube appears at the center!

2. **Select and Transform**:
   - Click the cube in the **viewport** (it turns blue)
   - Click "Move" in the **top toolbar**
   - Drag the arrows to move the cube
   - Try "Rotate" and "Scale" too!

3. **Use Undo/Redo**:
   - Move the cube somewhere
   - Press `Ctrl+Z` to undo
   - Press `Ctrl+Y` to redo
   - Or use buttons in toolbar

4. **Boolean Operations**:
   - Add another cube
   - Move it to overlap the first cube
   - Select **both** (Shift+click second cube)
   - In **Tools Panel**, find "Boolean Operations"
   - Choose "Union (A + B)"
   - Click "Execute Boolean"
   - The two cubes merge into one! ✨

5. **Save Your Work**:
   - Click "📤 Export GLB" in toolbar
   - File downloads as `bangun-scene.glb`
   - You can open this in Blender, Unity, etc.

---

## Step 4: Try Collaboration (Optional)

### Setup

**Terminal 1** - Start WebSocket Server:
```bash
npm install -g y-websocket
HOST=localhost PORT=1234 y-websocket
```

**Terminal 2** - Start Bangun.In:
```bash
npm run dev
```

### Connect

1. In the app, find **bottom-right panel** (Outliner)
2. You'll see "Collaboration" section
3. Fill in:
   - **Server**: `ws://localhost:1234`
   - **Room**: `my-test-room` (or any name)
   - **Name**: Your name
4. Click "🔗 Connect to Room"
5. See green "✓ Connected" status

### Test Multi-User

1. Open **another browser tab** (or different browser)
2. Go to `http://localhost:3000`
3. Connect to **same room name**: `my-test-room`
4. Use different username

**Now the magic happens**:
- Add a cube in Tab 1 → Appears in Tab 2 instantly!
- Move cube in Tab 2 → Tab 1 sees the movement!
- Both see each other in "Online Users" list!

---

## Step 5: Explore Features

### Modeling Tools

**Extrude** (in Tools Panel):
- Select a cube
- Adjust "Extrude Distance" slider
- Click "Extrude"
- Cube extends outward!

**Bevel** (in Tools Panel):
- Select a cube
- Adjust "Bevel Offset" slider
- Click "Apply Bevel"
- Edges become smooth!

### File Operations

**Import** (in Toolbar):
- Click "📥 Import glTF"
- Select a .glb or .gltf file
- Model appears in scene

**Export** (in Toolbar):
- Create some objects
- Click "📤 Export GLB"
- Downloads your scene

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Ctrl+Z` | Undo |
| `Ctrl+Y` | Redo |
| `Left Mouse` | Orbit camera |
| `Middle Mouse` | Pan camera |
| `Scroll Wheel` | Zoom camera |
| `Shift+Click` | Multi-select objects |

---

## Troubleshooting

### "Cannot find module" errors

```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### "Port 3000 already in use"

```bash
# Kill the process using port 3000
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux:
lsof -ti:3000 | xargs kill -9
```

### Collaboration not connecting

1. Make sure y-websocket server is running
2. Check server URL matches (ws://localhost:1234)
3. Verify port 1234 is not blocked by firewall
4. Try different room name

### 3D viewport is black

1. Refresh the page (F5)
2. Try different browser (Chrome recommended)
3. Check browser console for errors (F12)

---

## What's Next?

### Learn More

- Read **README.md** for full feature list
- Check **PHASE2_PROGRESS.md** for modeling tools docs
- See **PHASE3_COMPLETE.md** for undo/redo details
- Review **PHASE4_COLLABORATION.md** for collaboration deep-dive

### Build Something Cool

Ideas to try:
- Model a simple house
- Create an abstract sculpture
- Design a game character
- Build with a friend in real-time!

### Deploy to Production

When ready to share with the world:
1. Build: `npm run build`
2. Deploy `dist/` folder to:
   - Vercel (free)
   - Netlify (free)
   - GitHub Pages (free)
3. Deploy y-websocket server to Heroku/Railway

---

## Need Help?

- Check documentation files in project root
- Review `implementation_plan.md` for architecture
- Inspect browser console (F12) for errors
- Test in different browsers if issues persist

---

## Have Fun! 🎨

You now have a professional 3D modeling tool with:
- ✅ Real-time collaboration
- ✅ Professional boolean operations
- ✅ Full undo/redo
- ✅ File import/export
- ✅ Zero installation required

**Create something amazing and share it with the world!** 🚀

---

*Made with ❤️ using React, Three.js, WebAssembly, and Yjs*
