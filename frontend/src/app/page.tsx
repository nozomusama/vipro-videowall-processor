'use client';

import { useEffect } from 'react';
import SimpleCanvas from '@/components/SimpleCanvas';
import Timeline from '@/components/Timeline';
import MediaBin from '@/components/MediaBin';
import PlaybackControls from '@/components/PlaybackControls';
import { useStore } from '@/store/appStore';

export default function Home() {
  const { initializeSocket, disconnectSocket } = useStore();
  
  useEffect(() => {
    initializeSocket();
    
    return () => {
      disconnectSocket();
    };
  }, []);
  
  return (
    <div className="flex flex-col h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold text-white">ViPro</h1>
            <span className="text-gray-400 text-sm">Professional Videowall Processor</span>
          </div>
          <div className="flex items-center space-x-4">
            <button className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600">
              Settings
            </button>
            <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
              Export
            </button>
          </div>
        </div>
      </header>
      
      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Media Bin */}
        <div className="w-80 border-r border-gray-700 overflow-hidden">
          <MediaBin />
        </div>
        
        {/* Center - Canvas and Timeline */}
        <div className="flex-1 flex flex-col">
          {/* Canvas */}
          <div className="flex-1 overflow-hidden">
            <SimpleCanvas />
          </div>
          
          {/* Timeline */}
          <div className="h-96 border-t border-gray-700">
            <Timeline />
          </div>
        </div>
        
        {/* Right Sidebar - Properties (placeholder) */}
        <div className="w-80 border-l border-gray-700 bg-gray-800 p-4">
          <h3 className="text-white font-semibold mb-4">Properties</h3>
          <div className="text-gray-400 text-sm">
            <p>Select an element to edit properties</p>
          </div>
        </div>
      </div>
      
      {/* Bottom - Playback Controls */}
      <div className="border-t border-gray-700">
        <PlaybackControls />
      </div>
    </div>
  );
}
