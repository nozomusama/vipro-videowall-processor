from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
import socketio
import uvicorn
from pydantic import BaseModel
from typing import Dict, List, Optional
import asyncio
import json
import os
from pathlib import Path
import time
from datetime import datetime

app = FastAPI()
sio = socketio.AsyncServer(async_mode='asgi', cors_allowed_origins='*')
socket_app = socketio.ASGIApp(sio, app)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MEDIA_FOLDER = Path("media")
MEDIA_FOLDER.mkdir(exist_ok=True)
THUMBNAILS_FOLDER = Path("thumbnails")
THUMBNAILS_FOLDER.mkdir(exist_ok=True)

class TimelineState:
    def __init__(self):
        self.timeline = None
        self.playhead_position = 0.0
        self.is_playing = False
        self.start_time = None
        self.layers = {}
        
timeline_state = TimelineState()

class Layer(BaseModel):
    layerId: str
    source: str
    startTime: float
    endTime: float
    transform: Dict
    opacity: float
    blendMode: str
    visible: bool
    playback: Dict
    effects: List[Dict]

class Timeline(BaseModel):
    id: str
    name: str
    duration: float
    layers: List[Layer]

class PlaybackCommand(BaseModel):
    command: str
    position: Optional[float] = None

@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

@app.post("/timeline/load")
async def load_timeline(timeline: Timeline):
    timeline_state.timeline = timeline
    timeline_state.playhead_position = 0.0
    timeline_state.is_playing = False
    
    await sio.emit('timeline_loaded', {
        'timeline': timeline.dict(),
        'status': 'loaded'
    })
    
    return {"status": "timeline loaded", "id": timeline.id}

@app.post("/timeline/play")
async def play_timeline():
    # Allow playing even without a loaded timeline for demo purposes
    timeline_state.is_playing = True
    timeline_state.start_time = time.time() - timeline_state.playhead_position
    
    # If no timeline is loaded, create a default one
    if not timeline_state.timeline:
        default_timeline = Timeline(
            id="default-timeline",
            name="Default Timeline", 
            duration=30.0,
            layers=[]
        )
        timeline_state.timeline = default_timeline
    
    await sio.emit('playback_status', {
        'status': 'playing',
        'position': timeline_state.playhead_position
    })
    
    asyncio.create_task(playback_loop())
    
    return {"status": "playing", "timeline_id": timeline_state.timeline.id if timeline_state.timeline else "default"}

@app.post("/timeline/pause")
async def pause_timeline():
    timeline_state.is_playing = False
    
    await sio.emit('playback_status', {
        'status': 'paused',
        'position': timeline_state.playhead_position
    })
    
    return {"status": "paused"}

@app.post("/timeline/stop")
async def stop_timeline():
    timeline_state.is_playing = False
    timeline_state.playhead_position = 0.0
    
    await sio.emit('playback_status', {
        'status': 'stopped',
        'position': 0.0
    })
    
    return {"status": "stopped"}

@app.get("/timeline/status")
async def get_timeline_status():
    return {
        'is_playing': timeline_state.is_playing,
        'position': timeline_state.playhead_position,
        'timeline_loaded': timeline_state.timeline is not None,
        'timeline_id': timeline_state.timeline.id if timeline_state.timeline else None
    }

@app.post("/media/upload")
async def upload_media(file: UploadFile = File(...)):
    file_path = MEDIA_FOLDER / file.filename
    
    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)
    
    metadata = {
        "filename": file.filename,
        "path": str(file_path),
        "size": len(content),
        "upload_time": datetime.now().isoformat()
    }
    
    await sio.emit('media_uploaded', metadata)
    
    return metadata

@app.get("/media/list")
async def list_media():
    media_files = []
    for file_path in MEDIA_FOLDER.iterdir():
        if file_path.is_file():
            media_files.append({
                "filename": file_path.name,
                "path": str(file_path),
                "size": file_path.stat().st_size,
                "modified": datetime.fromtimestamp(file_path.stat().st_mtime).isoformat()
            })
    
    return {"files": media_files}

@app.get("/media/preview/{filename}")
async def get_media_preview(filename: str):
    file_path = MEDIA_FOLDER / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    
    return FileResponse(file_path)

async def playback_loop():
    while timeline_state.is_playing:
        current_time = time.time()
        timeline_state.playhead_position = current_time - timeline_state.start_time
        
        if timeline_state.timeline and timeline_state.playhead_position >= timeline_state.timeline.duration:
            timeline_state.is_playing = False
            timeline_state.playhead_position = timeline_state.timeline.duration
            
            await sio.emit('playback_complete', {
                'position': timeline_state.playhead_position
            })
            break
        
        active_layers = []
        if timeline_state.timeline:
            for layer in timeline_state.timeline.layers:
                if layer.startTime <= timeline_state.playhead_position <= layer.endTime:
                    active_layers.append(layer.layerId)
        
        await sio.emit('playback_update', {
            'position': timeline_state.playhead_position,
            'active_layers': active_layers
        })
        
        await asyncio.sleep(1/60)  # 60 FPS update rate

@sio.event
async def connect(sid, environ):
    print(f"Client connected: {sid}")
    await sio.emit('connected', {'sid': sid}, to=sid)

@sio.event
async def disconnect(sid):
    print(f"Client disconnected: {sid}")

@sio.on('seek')
async def handle_seek(sid, data):
    position = data.get('position', 0)
    timeline_state.playhead_position = position
    
    if timeline_state.is_playing:
        timeline_state.start_time = time.time() - position
    
    await sio.emit('playback_status', {
        'status': 'playing' if timeline_state.is_playing else 'paused',
        'position': position
    })

if __name__ == "__main__":
    uvicorn.run(socket_app, host="0.0.0.0", port=8000)