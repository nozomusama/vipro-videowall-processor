'use client';

import React, { useState } from 'react';

interface MediaElement {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  source: string;
}

export default function SimpleCanvas() {
  const [elements, setElements] = useState<MediaElement[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    try {
      const mediaData = JSON.parse(e.dataTransfer.getData('media'));
      const newElement: MediaElement = {
        id: `element-${Date.now()}`,
        x: x - 100,
        y: y - 75,
        width: 200,
        height: 150,
        source: mediaData.source || 'Sample Media',
      };
      setElements(prev => [...prev, newElement]);
    } catch (error) {
      // Fallback for when no media data is available
      const newElement: MediaElement = {
        id: `element-${Date.now()}`,
        x: x - 100,
        y: y - 75,
        width: 200,
        height: 150,
        source: 'Sample Media',
      };
      setElements(prev => [...prev, newElement]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div 
      className="w-full h-full bg-gray-900 relative overflow-hidden"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      {/* Canvas background */}
      <div className="w-full h-full bg-gray-800 relative">
        {/* Grid pattern */}
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px'
          }}
        />
        
        {/* Media elements */}
        {elements.map((element) => (
          <div
            key={element.id}
            className={`absolute bg-blue-600 border-2 cursor-move flex items-center justify-center text-white text-sm font-medium ${
              selectedId === element.id ? 'border-blue-400' : 'border-gray-600'
            }`}
            style={{
              left: element.x,
              top: element.y,
              width: element.width,
              height: element.height,
            }}
            onClick={() => setSelectedId(element.id)}
            onMouseDown={(e) => {
              const startX = e.clientX - element.x;
              const startY = e.clientY - element.y;
              
              const handleMouseMove = (e: MouseEvent) => {
                setElements(prev => prev.map(el => 
                  el.id === element.id 
                    ? { ...el, x: e.clientX - startX, y: e.clientY - startY }
                    : el
                ));
              };
              
              const handleMouseUp = () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
              };
              
              document.addEventListener('mousemove', handleMouseMove);
              document.addEventListener('mouseup', handleMouseUp);
            }}
          >
            {element.source}
          </div>
        ))}
      </div>
      
      {/* Instructions */}
      <div className="absolute top-4 right-4 bg-gray-800 p-4 rounded-lg max-w-xs">
        <h3 className="text-white font-semibold mb-2">Canvas Controls</h3>
        <div className="text-gray-300 text-sm space-y-1">
          <p>• Drag media from bin to add</p>
          <p>• Click to select elements</p>
          <p>• Drag to move elements</p>
          <p>• Drop anywhere to create sample</p>
        </div>
      </div>
    </div>
  );
}