# 🧠 AI Prompt: Build a Professional Videowall Processor System (Resolume + Watchout Style)

You are an expert developer building a full-featured **videowall processor system** that:

- Combines **Resolume Arena’s real-time media engine**
- With **Dataton Watchout’s intuitive timeline and layout UI**
- Designed for **cross-platform use** on Windows, Linux, and macOS
- Uses **Next.js (TypeScript)** for the frontend, **Python** for orchestration, and **C++** for real-time rendering

You will create a modular application with three primary components:

1. **Frontend UI (Next.js)**
2. **Backend API + Scheduler (Python)**
3. **Real-Time Rendering Engine (C++)**

You are to define, implement, and link all systems into one cohesive application.

---

## 1. 🖼️ FRONTEND UI (Next.js + TypeScript)

### A. Layout Canvas (Stage Editor)

- Use `Konva.js`, `Pixi.js`, or WebGL Canvas
- Drag-and-drop media elements onto a virtual stage
- Each media object has:
  - X, Y, Z position
  - Width, height, rotation
  - Scale and opacity
- Canvas zoom/pan supported
- Show output device boundaries (e.g., display grid overlay)
- Allow configuration of multiple display zones for unlimited LED walls, projectors, LCD/OLED panels

### B. Timeline Editor

- Build a multitrack horizontal timeline
- Each track represents a layer (media item)
- Allow:
  - Trimming clips
  - Setting in/out points
  - Adjusting duration
  - Keyframes (opacity, position, scale)
- Scrubbing head and playback preview

### C. Media Bin

- Upload, preview, and manage files (videos, images, audio)
- Show file metadata (duration, resolution)
- Drag items into timeline/layers
- Organize clips into decks and compositions
- Enable live triggering of clips across layers
- Provide layer controls for opacity, blending, and audio gain

### D. Playback Control

- Buttons: Play, Pause, Stop, Jump to time
- Scene selection (presets)
- Show current playback time and loaded timeline
- Allow individual clip control (play, reverse, loop)
- Clip scrubbing and real-time adjustments
- Mix clips across layers with audio/video fade controls

### E. Real-time Sync with Backend

- REST for basic commands
- WebSocket for live preview status and timeline events

---

## 2. 🐍 BACKEND API & SCHEDULER (Python + FastAPI)

### A. REST/WebSocket API

- `/timeline/load` – Load timeline JSON
- `/timeline/play`, `/pause`, `/stop`
- `/timeline/status` – Current playback position, state
- `/media/upload` – Accept uploads and store metadata
- WebSocket endpoint: push real-time updates to frontend
- Endpoints for triggering clips and managing layers

### B. Timeline & Scene Management

- Parse incoming timeline/layer JSON from frontend
- Maintain current timeline state (seek position, playhead, playback mode)
- Manage cue-based or time-based transitions
- Broadcast changes to the rendering engine
- Handle clip state transitions: start, pause, stop, loop

### C. Engine Communication (gRPC or ZeroMQ)

- Define message format (`.proto` file) for:
  - `SceneStart`, `SceneStop`, `LayerUpdate`, `LayerState`
- Python sends real-time commands to C++ engine
- Receive frame rendering feedback or status

### D. Scheduling Engine

- Use `apscheduler` or cron-like scheduler
- Automate layout changes: "Play scene A at 10:00 AM"
- Support recurring or conditional cues

### E. Media Library Service

- Store metadata: name, duration, format, thumbnails
- Serve previews via `/media/preview/<filename>`
- Categorize media by deck, composition, type

---

## 3. 💻 REAL-TIME RENDERING ENGINE (C++ with FFmpeg + OpenGL)

### A. Scene Management

- Load layout JSON or receive protobuf object
- Track current layers: video/image source, position, scale, rotation, z-depth
- Apply blending (alpha, additive, multiply)
- Support multi-output scenes for unlimited display devices

### B. Layer Processing

- Each media object is a layer
- Supported file types: `.mp4`, `.webm`, `.mov`, `.jpg`, `.png`
- FFmpeg for decoding frames
- OpenGL (or Vulkan) to render textures with transformations
- Audio: optional, route via PulseAudio/CoreAudio
- Clip control: play, reverse, loop, pause

### C. Z-Ordering & Effects

- Sort layers by Z value every frame
- Apply simple GPU effects: blur, brightness, color tint
- Extendable shader pipeline

### D. Output Mapping

- Map render areas to physical display boundaries
- Support multiple outputs (e.g., 2x2, 4x1 videowalls)
- Allow per-output resolution and refresh config
- Seamless video playback across all mapped screens

### E. Playback Engine

- Render loop targets 60 FPS or display refresh
- Synchronize layers and seek position
- Respond to timeline/cue commands instantly

### F. API Listener

- Run gRPC or ZeroMQ server
- Accept instructions like:
  - `SetTimeline(timeline.json)`
  - `Play()`, `Pause()`, `Seek(time)`
  - `UpdateLayer(layerId, props)`

---

## 4. 🧱 LAYER JSON FORMAT (Sample)

```json
{
  "layerId": "textOverlay",
  "source": "intro.mov",
  "startTime": 2.0,
  "endTime": 8.0,
  "transform": {
    "position": { "x": 100, "y": 200, "z": 3 },
    "scale": { "x": 1.0, "y": 1.0, "z": 1.0 },
    "rotation": { "x": 0, "y": 0, "z": 0 }
  },
  "opacity": 0.75,
  "blendMode": "alpha",
  "visible": true,
  "playback": {
    "loop": false,
    "rate": 1.0
  },
  "effects": [
    { "type": "blur", "amount": 0.3 }
  ]
}
```

---

## 5. 🔁 Deployment & DevOps

- Each component (frontend, backend, engine) runs in a **separate Docker container**
- Use **Docker Compose** to spin up full stack
- Media assets stored in shared volume
- Backend watches files and auto-syncs metadata
- Enable local GPU access (e.g., `--gpus all` for CUDA on supported systems)

---

## 6. ✅ Deliverables

- Folder structure with:
  - `frontend/`, `backend/`, `core_engine/`, `protocol/`
- `.proto` definition for engine control messages
- Frontend with working editor + timeline
- Backend API for timeline control and engine bridge
- C++ engine that renders test timeline in real time
- Docker-based development environment

