'use client';

import React, { useEffect, useState } from 'react';
import { useStore } from '@/store/appStore';
import axios from 'axios';

export default function PlaybackControls() {
  const { timeline, setPlaying, setPlayhead, socket } = useStore();
  const [scenes, setScenes] = useState<Array<{ id: string; name: string }>>([
    { id: 'scene1', name: 'Scene 1' },
    { id: 'scene2', name: 'Scene 2' },
    { id: 'scene3', name: 'Scene 3' },
  ]);
  const [selectedScene, setSelectedScene] = useState('scene1');
  
  const handlePlay = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const response = await axios.post(`${apiUrl}/timeline/play`, {}, { timeout: 2000 });
      console.log('Playback started:', response.data);
      setPlaying(true);
    } catch (error: any) {
      if (error.response?.status === 400) {
        // Timeline not loaded is ok, backend will create default
        console.log('Starting playback with default timeline');
        setPlaying(true);
      } else {
        console.warn('Using local playback simulation');
        setPlaying(true);
        // Simulate local playback
        const interval = setInterval(() => {
          setPlayhead(prev => prev + 0.1);
        }, 100);
        // Store interval to clear it later
        (window as any).playbackInterval = interval;
      }
    }
  };
  
  const handlePause = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      await axios.post(`${apiUrl}/timeline/pause`, {}, { timeout: 2000 });
      setPlaying(false);
    } catch (error) {
      console.warn('Backend not available, using local pause simulation');
      setPlaying(false);
      if ((window as any).playbackInterval) {
        clearInterval((window as any).playbackInterval);
      }
    }
  };
  
  const handleStop = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      await axios.post(`${apiUrl}/timeline/stop`, {}, { timeout: 2000 });
      setPlaying(false);
      setPlayhead(0);
    } catch (error) {
      console.warn('Backend not available, using local stop simulation');
      setPlaying(false);
      setPlayhead(0);
      if ((window as any).playbackInterval) {
        clearInterval((window as any).playbackInterval);
      }
    }
  };
  
  const handleSeek = (position: number) => {
    setPlayhead(position);
    if (socket) {
      socket.emit('seek', { position });
    }
  };
  
  const handleJumpToTime = () => {
    const input = prompt('Jump to time (seconds):');
    if (input) {
      const time = parseFloat(input);
      if (!isNaN(time) && time >= 0) {
        handleSeek(time);
      }
    }
  };
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };
  
  return (
    <div className="bg-gray-800 p-4 flex items-center justify-between">
      <div className="flex items-center space-x-4">
        {/* Transport Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleStop}
            className="p-2 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors"
            title="Stop"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <rect x="4" y="4" width="12" height="12" />
            </svg>
          </button>
          
          {timeline.isPlaying ? (
            <button
              onClick={handlePause}
              className="p-2 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors"
              title="Pause"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <rect x="5" y="4" width="3" height="12" />
                <rect x="12" y="4" width="3" height="12" />
              </svg>
            </button>
          ) : (
            <button
              onClick={handlePlay}
              className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
              title="Play"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path d="M6 4v12l10-6z" />
              </svg>
            </button>
          )}
          
          <button
            onClick={handleJumpToTime}
            className="p-2 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors"
            title="Jump to time"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
        </div>
        
        {/* Time Display */}
        <div className="flex items-center space-x-2 text-white">
          <span className="font-mono text-lg">
            {formatTime(timeline.playhead)}
          </span>
          <span className="text-gray-400">/</span>
          <span className="font-mono text-gray-400">
            {formatTime(timeline.duration)}
          </span>
        </div>
      </div>
      
      {/* Scene Selection */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <label className="text-gray-400 text-sm">Scene:</label>
          <select
            value={selectedScene}
            onChange={(e) => setSelectedScene(e.target.value)}
            className="bg-gray-700 text-white px-3 py-1 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {scenes.map((scene) => (
              <option key={scene.id} value={scene.id}>
                {scene.name}
              </option>
            ))}
          </select>
        </div>
        
        {/* Status Indicator */}
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${timeline.isPlaying ? 'bg-green-500' : 'bg-gray-500'}`} />
          <span className="text-gray-400 text-sm">
            {timeline.isPlaying ? 'Playing' : 'Stopped'}
          </span>
        </div>
      </div>
      
      {/* Layer Controls */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <button
            className="px-3 py-1 bg-gray-700 text-white text-sm rounded hover:bg-gray-600"
            title="Previous clip"
          >
            Prev
          </button>
          <button
            className="px-3 py-1 bg-gray-700 text-white text-sm rounded hover:bg-gray-600"
            title="Next clip"
          >
            Next
          </button>
        </div>
        
        <div className="flex items-center space-x-2">
          <label className="text-gray-400 text-sm">Master:</label>
          <input
            type="range"
            min="0"
            max="100"
            defaultValue="100"
            className="w-20"
            title="Master opacity"
          />
        </div>
      </div>
    </div>
  );
}