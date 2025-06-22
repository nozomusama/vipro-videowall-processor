# ViPro - Professional Videowall Processor System

A modular videowall processor system combining real-time media engine capabilities with intuitive timeline and layout UI, similar to Resolume Arena and Dataton Watchout.

## 🎯 Features

### Layout Canvas
- **Drag-and-drop interface** for positioning media elements
- **Real-time transformations** (position, scale, rotation, opacity)
- **Multi-output support** for complex videowall configurations
- **Visual guides** and snapping for precise positioning

### Timeline Editor
- **Multi-track timeline** with unlimited layers
- **Clip trimming** and in/out point editing
- **Keyframe animation** support
- **Real-time scrubbing** and preview
- **Zoom and scroll** controls

### Media Management
- **Media bin** with drag-and-drop workflow
- **File upload** with automatic metadata extraction
- **Thumbnail generation** for quick preview
- **Format support**: MP4, MOV, JPG, PNG, and more

### Playback Engine
- **Real-time rendering** at 60fps
- **GPU acceleration** with OpenGL
- **Layer blending** and effects
- **Synchronized playback** across multiple outputs

## 🏗 Architecture

- **Frontend**: Next.js (TypeScript) - Web UI with canvas-based layout editor
- **Backend**: Python (FastAPI) - Orchestration, API, and scheduling
- **Engine**: C++ - Real-time rendering with FFmpeg and OpenGL
- **Protocol**: gRPC/Protobuf - Communication between backend and engine

## 🚀 Quick Start

### Using Docker (Recommended)

```bash
# Start the entire stack
./start.sh

# Or manually
docker-compose up
```

Access the application at http://localhost:3000

### Development Setup

```bash
# Set up development environment
./dev-setup.sh

# Start services individually
cd frontend && npm run dev          # Frontend at :3000
cd backend && python main.py        # Backend at :8000
cd core_engine/build && ./vipro_engine  # Engine at :50051
```

## 📁 Project Structure

```
ViPro/
├── frontend/                 # Next.js UI Application
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── LayoutCanvas.tsx    # Drag-and-drop canvas
│   │   │   ├── Timeline.tsx        # Multi-track timeline
│   │   │   ├── MediaBin.tsx        # Media library
│   │   │   └── PlaybackControls.tsx # Transport controls
│   │   ├── store/           # Zustand state management
│   │   └── app/             # Next.js pages
│   └── package.json
│
├── backend/                  # Python FastAPI Server
│   ├── main.py              # FastAPI application
│   ├── requirements.txt     # Python dependencies
│   └── Dockerfile
│
├── core_engine/             # C++ Rendering Engine
│   ├── src/
│   │   ├── engine.cpp       # Main engine class
│   │   ├── renderer.cpp     # OpenGL renderer
│   │   ├── layer_manager.cpp # Layer management
│   │   ├── media_decoder.cpp # FFmpeg integration
│   │   └── grpc_server.cpp  # gRPC communication
│   ├── CMakeLists.txt
│   └── Dockerfile
│
├── protocol/                # Protocol Definitions
│   └── engine_protocol.proto # gRPC service definitions
│
├── docker-compose.yml       # Multi-service orchestration
├── start.sh                 # Quick start script
├── stop.sh                  # Stop all services
└── dev-setup.sh            # Development setup
```

## 🔧 API Endpoints

### Timeline Control
- `POST /timeline/load` - Load timeline configuration
- `POST /timeline/play` - Start playback
- `POST /timeline/pause` - Pause playback
- `POST /timeline/stop` - Stop and reset
- `GET /timeline/status` - Get current state

### Media Management
- `POST /media/upload` - Upload media files
- `GET /media/list` - List all media
- `GET /media/preview/{filename}` - Get media preview

### WebSocket Events
- `playback_update` - Real-time playhead position
- `playback_status` - Playback state changes
- `timeline_loaded` - Timeline load confirmation

## 🎨 Usage Guide

### 1. Upload Media
- Use the "Upload Media" button in the media bin
- Drag files directly into the media bin area
- Supported formats: MP4, MOV, JPG, PNG

### 2. Create Layout
- Drag media from the bin to the canvas
- Use transform handles to resize and position
- Adjust layer order with Z-position

### 3. Build Timeline
- Drag media from bin to timeline tracks
- Trim clips by dragging edges
- Set keyframes for animations

### 4. Playback Control
- Use transport controls (play, pause, stop)
- Scrub timeline for precise positioning
- Monitor real-time preview

## 🔗 Communication Flow

```
Frontend (React) 
    ↕ WebSocket/REST
Backend (FastAPI)
    ↕ gRPC
Engine (C++/OpenGL)
```

## 🛠 Development

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (for local frontend dev)
- Python 3.11+ (for local backend dev)
- CMake, GCC, OpenGL libs (for local engine dev)

### Building Components

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

#### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:socket_app --reload
```

#### Engine
```bash
cd core_engine
mkdir build && cd build
cmake ..
make -j$(nproc)
./vipro_engine
```

## 📊 Performance

- **Rendering**: 60fps real-time output
- **Latency**: <16ms frame processing
- **Memory**: Efficient GPU texture management
- **Scaling**: Multi-output configurations supported

## 🔐 Security

- Input validation on all API endpoints
- File type restrictions for uploads
- Memory-safe C++ implementation with RAII
- No execution of user-provided code

## 📝 License

Professional videowall processor system for educational and development purposes.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make changes following code style
4. Test all components
5. Submit pull request

## 📞 Support

For technical support or feature requests, please open an issue in the repository.