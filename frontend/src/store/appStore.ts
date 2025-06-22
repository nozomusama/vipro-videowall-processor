import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';

interface MediaElement {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  source: string;
  type: 'video' | 'image';
}

interface TimelineLayer {
  id: string;
  layerId: string;
  source: string;
  startTime: number;
  endTime: number;
  transform: {
    position: { x: number; y: number; z: number };
    scale: { x: number; y: number; z: number };
    rotation: { x: number; y: number; z: number };
  };
  opacity: number;
  blendMode: string;
  visible: boolean;
  playback: {
    loop: boolean;
    rate: number;
  };
  effects: Array<{ type: string; amount: number }>;
}

interface MediaFile {
  filename: string;
  path: string;
  size: number;
  duration?: number;
  thumbnail?: string;
}

interface AppState {
  socket: Socket | null;
  connected: boolean;
  
  elements: MediaElement[];
  addElement: (element: MediaElement) => void;
  updateElement: (id: string, updates: Partial<MediaElement>) => void;
  deleteElement: (id: string) => void;
  
  timeline: {
    layers: TimelineLayer[];
    duration: number;
    playhead: number;
    isPlaying: boolean;
  };
  addLayer: (layer: TimelineLayer) => void;
  updateLayer: (id: string, updates: Partial<TimelineLayer>) => void;
  deleteLayer: (id: string) => void;
  setPlayhead: (position: number) => void;
  setPlaying: (playing: boolean) => void;
  
  mediaLibrary: MediaFile[];
  addMediaFile: (file: MediaFile) => void;
  
  initializeSocket: () => void;
  disconnectSocket: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  socket: null,
  connected: false,
  
  elements: [],
  addElement: (element) => set((state) => ({ 
    elements: [...state.elements, element] 
  })),
  updateElement: (id, updates) => set((state) => ({
    elements: state.elements.map(el => 
      el.id === id ? { ...el, ...updates } : el
    )
  })),
  deleteElement: (id) => set((state) => ({
    elements: state.elements.filter(el => el.id !== id)
  })),
  
  timeline: {
    layers: [],
    duration: 30,
    playhead: 0,
    isPlaying: false,
  },
  addLayer: (layer) => set((state) => ({
    timeline: {
      ...state.timeline,
      layers: [...state.timeline.layers, layer]
    }
  })),
  updateLayer: (id, updates) => set((state) => ({
    timeline: {
      ...state.timeline,
      layers: state.timeline.layers.map(layer =>
        layer.id === id ? { ...layer, ...updates } : layer
      )
    }
  })),
  deleteLayer: (id) => set((state) => ({
    timeline: {
      ...state.timeline,
      layers: state.timeline.layers.filter(layer => layer.id !== id)
    }
  })),
  setPlayhead: (position) => set((state) => ({
    timeline: { ...state.timeline, playhead: position }
  })),
  setPlaying: (playing) => set((state) => ({
    timeline: { ...state.timeline, isPlaying: playing }
  })),
  
  mediaLibrary: [],
  addMediaFile: (file) => set((state) => ({
    mediaLibrary: [...state.mediaLibrary, file]
  })),
  
  initializeSocket: () => {
    try {
      const socket = io(process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000', {
        transports: ['websocket'],
        timeout: 5000,
      });
      
      socket.on('connect', () => {
        console.log('Connected to backend');
        set({ connected: true });
      });
      
      socket.on('disconnect', () => {
        console.log('Disconnected from backend');
        set({ connected: false });
      });
      
      socket.on('connect_error', (error) => {
        console.log('Connection failed:', error.message);
        set({ connected: false });
      });
      
      socket.on('playback_update', (data) => {
        set((state) => ({
          timeline: {
            ...state.timeline,
            playhead: data.position,
          }
        }));
      });
      
      socket.on('playback_status', (data) => {
        set((state) => ({
          timeline: {
            ...state.timeline,
            isPlaying: data.status === 'playing',
            playhead: data.position,
          }
        }));
      });
      
      set({ socket });
    } catch (error) {
      console.log('Failed to initialize socket:', error);
      set({ connected: false });
    }
  },
  
  disconnectSocket: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null, connected: false });
    }
  },
}));