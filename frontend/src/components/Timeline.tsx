'use client';

import React, { useRef, useEffect, useState } from 'react';
import { useStore } from '@/store/appStore';

interface TimelineTrack {
  id: string;
  layerId: string;
  startTime: number;
  endTime: number;
  color: string;
  label: string;
}

export default function Timeline() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { timeline, setPlayhead, addLayer } = useStore();
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 400 });
  
  const [zoom, setZoom] = useState(50); // pixels per second
  const [scrollX, setScrollX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragType, setDragType] = useState<'playhead' | 'clip' | null>(null);
  const [selectedClip, setSelectedClip] = useState<string | null>(null);
  
  const trackHeight = 60;
  const headerHeight = 40;
  const rulerHeight = 30;
  
  useEffect(() => {
    if (typeof window !== 'undefined' && containerRef.current) {
      setCanvasSize({
        width: containerRef.current.clientWidth || 800,
        height: 400
      });
    }
  }, []);

  useEffect(() => {
    drawTimeline();
  }, [timeline, zoom, scrollX, canvasSize]);
  
  const drawTimeline = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    
    // Clear canvas
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw ruler
    drawRuler(ctx);
    
    // Draw tracks
    timeline.layers.forEach((layer, index) => {
      drawTrack(ctx, layer, index);
    });
    
    // Draw playhead
    drawPlayhead(ctx);
  };
  
  const drawRuler = (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = '#2d3748';
    ctx.fillRect(0, headerHeight, ctx.canvas.width, rulerHeight);
    
    ctx.strokeStyle = '#4a5568';
    ctx.lineWidth = 1;
    
    // Time markers
    const pixelsPerSecond = zoom;
    const secondsVisible = ctx.canvas.width / pixelsPerSecond;
    const startSecond = Math.floor(scrollX / pixelsPerSecond);
    
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '12px sans-serif';
    
    for (let i = 0; i <= secondsVisible + 1; i++) {
      const second = startSecond + i;
      const x = (second * pixelsPerSecond) - scrollX;
      
      // Major tick every 5 seconds
      if (second % 5 === 0) {
        ctx.beginPath();
        ctx.moveTo(x, headerHeight + rulerHeight - 10);
        ctx.lineTo(x, headerHeight + rulerHeight);
        ctx.stroke();
        
        // Time label
        const minutes = Math.floor(second / 60);
        const seconds = second % 60;
        const label = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        ctx.fillText(label, x - 15, headerHeight + 15);
      } else {
        // Minor tick
        ctx.beginPath();
        ctx.moveTo(x, headerHeight + rulerHeight - 5);
        ctx.lineTo(x, headerHeight + rulerHeight);
        ctx.stroke();
      }
    }
  };
  
  const drawTrack = (ctx: CanvasRenderingContext2D, layer: any, index: number) => {
    const y = headerHeight + rulerHeight + (index * trackHeight);
    
    // Track background
    ctx.fillStyle = index % 2 === 0 ? '#2d3748' : '#1a202c';
    ctx.fillRect(0, y, ctx.canvas.width, trackHeight);
    
    // Draw clip
    const clipX = (layer.startTime * zoom) - scrollX;
    const clipWidth = (layer.endTime - layer.startTime) * zoom;
    
    if (clipX + clipWidth > 0 && clipX < ctx.canvas.width) {
      // Clip background
      ctx.fillStyle = selectedClip === layer.id ? '#4299e1' : '#4a5568';
      ctx.fillRect(
        Math.max(0, clipX),
        y + 5,
        Math.min(clipWidth, ctx.canvas.width - clipX),
        trackHeight - 10
      );
      
      // Clip border
      ctx.strokeStyle = selectedClip === layer.id ? '#63b3ed' : '#718096';
      ctx.lineWidth = 2;
      ctx.strokeRect(
        Math.max(0, clipX),
        y + 5,
        Math.min(clipWidth, ctx.canvas.width - clipX),
        trackHeight - 10
      );
      
      // Clip label
      ctx.fillStyle = '#ffffff';
      ctx.font = '14px sans-serif';
      ctx.fillText(
        layer.source.split('/').pop() || 'Media',
        Math.max(5, clipX + 10),
        y + trackHeight / 2 + 5
      );
    }
  };
  
  const drawPlayhead = (ctx: CanvasRenderingContext2D) => {
    const x = (timeline.playhead * zoom) - scrollX;
    
    if (x >= 0 && x <= ctx.canvas.width) {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, ctx.canvas.height);
      ctx.stroke();
      
      // Playhead handle
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(x - 10, headerHeight);
      ctx.lineTo(x + 10, headerHeight);
      ctx.lineTo(x, headerHeight + 15);
      ctx.closePath();
      ctx.fill();
    }
  };
  
  const handleMouseDown = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Check if clicking on playhead
    const playheadX = (timeline.playhead * zoom) - scrollX;
    if (Math.abs(x - playheadX) < 10 && y < headerHeight + rulerHeight) {
      setIsDragging(true);
      setDragType('playhead');
      return;
    }
    
    // Check if clicking on a clip
    timeline.layers.forEach((layer, index) => {
      const trackY = headerHeight + rulerHeight + (index * trackHeight);
      const clipX = (layer.startTime * zoom) - scrollX;
      const clipWidth = (layer.endTime - layer.startTime) * zoom;
      
      if (x >= clipX && x <= clipX + clipWidth &&
          y >= trackY + 5 && y <= trackY + trackHeight - 5) {
        setSelectedClip(layer.id);
        setIsDragging(true);
        setDragType('clip');
      }
    });
  };
  
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = e.clientX - rect.left;
    
    if (dragType === 'playhead') {
      const newTime = Math.max(0, (x + scrollX) / zoom);
      setPlayhead(newTime);
    }
  };
  
  const handleMouseUp = () => {
    setIsDragging(false);
    setDragType(null);
  };
  
  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      // Zoom
      e.preventDefault();
      const newZoom = Math.max(10, Math.min(200, zoom - e.deltaY * 0.1));
      setZoom(newZoom);
    } else {
      // Horizontal scroll
      setScrollX(Math.max(0, scrollX + e.deltaX));
    }
  };
  
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Calculate which track and time
    const trackIndex = Math.floor((y - headerHeight - rulerHeight) / trackHeight);
    const time = (x + scrollX) / zoom;
    
    const mediaData = JSON.parse(e.dataTransfer.getData('media'));
    
    const newLayer = {
      id: `layer-${Date.now()}`,
      layerId: `layer-${trackIndex}-${Date.now()}`,
      source: mediaData.source,
      startTime: time,
      endTime: time + 5, // Default 5 second duration
      transform: {
        position: { x: 0, y: 0, z: trackIndex },
        scale: { x: 1, y: 1, z: 1 },
        rotation: { x: 0, y: 0, z: 0 },
      },
      opacity: 1,
      blendMode: 'normal',
      visible: true,
      playback: {
        loop: false,
        rate: 1,
      },
      effects: [],
    };
    
    addLayer(newLayer);
  };
  
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };
  
  return (
    <div className="w-full h-full bg-gray-900 relative" ref={containerRef}>
      <div className="absolute top-0 left-0 bg-gray-800 p-2 rounded-br-lg z-10">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setZoom(Math.max(10, zoom - 10))}
            className="px-2 py-1 bg-gray-700 text-white rounded hover:bg-gray-600"
          >
            -
          </button>
          <span className="text-white text-sm">{zoom}px/s</span>
          <button
            onClick={() => setZoom(Math.min(200, zoom + 10))}
            className="px-2 py-1 bg-gray-700 text-white rounded hover:bg-gray-600"
          >
            +
          </button>
        </div>
      </div>
      
      <canvas
        ref={canvasRef}
        width={canvasSize.width}
        height={canvasSize.height}
        className="cursor-pointer"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      />
    </div>
  );
}