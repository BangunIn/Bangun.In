# 🏗️ Bangun.In

**Professional web-native 3D creation tool** with real-time collaboration and AI-powered generation.

[![Deploy Status](https://img.shields.io/badge/deploy-ready-brightgreen)](https://github.com/yourusername/Bangun.In)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

## ✨ Features

### 🎨 **3D Modeling**
- 5 primitive shapes (Cube, Sphere, Cylinder, Cone, Torus)
- Boolean operations (Union, Subtract, Intersect)
- Extrusion & Bevel tools
- Full transform controls (Move, Rotate, Scale)
- Color picker with presets

### 👥 **Real-Time Collaboration**
- Multi-user editing with Yjs CRDTs
- Live presence & awareness
- Conflict-free synchronization
- Offline support via IndexedDB

### 🤖 **AI Generation** (Demo Mode)
- Text-to-3D generation
- Smart primitive selection
- Quick prompt templates
- Real-time progress tracking

### 💾 **Data Management**
- Full Undo/Redo (50 command history)
- glTF/GLB import & export
- Auto-save to localStorage
- Keyboard shortcuts (Ctrl+Z, Ctrl+Y, Ctrl+D)

### ⚡ **Performance**
- WebGPU detection & fallback
- Real-time FPS monitoring (Press `P`)
- Optimized rendering pipeline
- Compute shader infrastructure

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Deploy to GitHub Pages
npm run deploy
```

## 🖥️ Demo

**Live Demo**: [Coming Soon - Deploy to see it live!]

### Screenshots

**Main Interface**:
- 5-panel professional layout
- 3D viewport with React Three Fiber
- Tools, Properties, and Outliner panels

**AI Generation**:
![AI Generation Demo](../../../ai_generation_test_1768037731809.webp)

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **3D Rendering**: Three.js, React Three Fiber, Drei
- **State Management**: Zustand
- **Collaboration**: Yjs CRDTs, y-websocket
- **Performance**: WebGPU API, Compute Shaders
- **AI**: Demo mode (production: Tripo3D API ready)

## 📋 Requirements

- Node.js 18+ (tested with v24.12.0)
- Modern browser with WebGL 2.0
- WebGPU support recommended (Chrome 113+, Edge 113+)

## 🎯 Usage

### Basic Modeling
1. Click primitive shapes to add objects
2. Select objects in viewport (click)
3. Use transform tools (Move/Rotate/Scale)
4. Apply colors via Properties panel

### AI Generation
1. Open Tools panel (left side)
2. Enter prompt: "a red apple"
3. Click "Generate 3D Model"
4. Watch progress → Object appears!

### Keyboard Shortcuts
- `Ctrl+Z` / `Cmd+Z`: Undo
- `Ctrl+Y` / `Cmd+Y`: Redo
- `Ctrl+D` / `Cmd+D`: Duplicate
- `P`: Toggle performance monitor

### Collaboration (Optional)
1. Start y-websocket server: `HOST=localhost PORT=1234 y-websocket`
2. Open Collaboration panel (right side)
3. Enter room name and username
4. Click Connect
5. Open in multiple tabs to test!

## 📦 Project Structure

```
Bangun.In/
├── src/
│   ├── components/     # React components
│   │   ├── AI/        # AI generation UI
│   │   ├── Collaboration/  # Real-time features
│   │   ├── Panels/    # UI panels
│   │   ├── Tools/     # Modeling tools
│   │   └── Viewport/  # 3D viewport
│   ├── store/         # Zustand state management
│   ├── ai/            # AI generation logic
│   ├── collaboration/ # Yjs CRDT integration
│   ├── compute/       # WebGPU compute shaders
│   ├── io/            # File import/export
│   ├── renderer/      # WebGPU/WebGL management
│   └── wasm/          # WASM utilities
├── public/            # Static assets
└── dist/              # Production build
```

## 🧪 Development

### Run Tests
```bash
npm test
```

### Build Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## 🌐 Deployment

### GitHub Pages
```bash
npm run deploy
```

See [DEPLOY.md](DEPLOY.md) for detailed deployment instructions.

### Other Platforms
- **Vercel**: `vercel --prod`
- **Netlify**: `netlify deploy --prod --dir=dist`
- **Manual**: Upload `dist/` folder to any static host

## 📚 Documentation

- [**Walkthrough**](walkthrough.md) - Complete project overview
- [**Deployment Guide**](DEPLOY.md) - GitHub Pages setup
- [**Phase Documentation**](PHASE*.md) - Development phases

## 🗺️ Roadmap

### ✅ Completed (v1.0)
- Phase 1: MVP Foundation
- Phase 2: Modeling Kernel
- Phase 3: Data Persistence
- Phase 4: Real-Time Collaboration
- Phase 5: WebGPU Performance
- Phase 6: AI Integration (Demo)

### 🚧 Upcoming
- Real AI generation (Tripo3D/Meshy integration)
- Three.js WebGPU renderer (r161+)
- Mobile touch controls
- PBR materials & texturing
- Animation timeline
- Plugin system

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - feel free to use for personal or commercial projects!

## 🙏 Acknowledgments

- **Three.js** - 3D rendering library
- **React Three Fiber** - React renderer for Three.js
- **Yjs** - CRDT for collaboration
- **Manifold 3D** - Geometry kernel inspiration
- **Blender** - UI/UX inspiration

---

**Built with ❤️ using React + Three.js + WebGPU**

*Making 3D creation accessible to everyone, right in the browser.* 🌐✨
