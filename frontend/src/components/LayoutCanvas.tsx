'use client';

import React, { useRef, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useStore } from '@/store/appStore';

// Dynamically import Konva components to avoid SSR issues
const Stage = dynamic(() => import('react-konva').then(mod => mod.Stage), { ssr: false });
const Layer = dynamic(() => import('react-konva').then(mod => mod.Layer), { ssr: false });
const Rect = dynamic(() => import('react-konva').then(mod => mod.Rect), { ssr: false });
const Text = dynamic(() => import('react-konva').then(mod => mod.Text), { ssr: false });
const Group = dynamic(() => import('react-konva').then(mod => mod.Group), { ssr: false });
const Transformer = dynamic(() => import('react-konva').then(mod => mod.Transformer), { ssr: false });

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

export default function LayoutCanvas() {
  const stageRef = useRef<any>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const { elements, addElement, updateElement, deleteElement } = useStore();

  useEffect(() => {
    setIsClient(true);
    setDimensions({
      width: window.innerWidth * 0.7,
      height: window.innerHeight * 0.6
    });
  }, []);
  
  const handleDragEnd = (e: any, id: string) => {
    updateElement(id, {
      x: e.target.x(),
      y: e.target.y(),
    });
  };

  const handleTransformEnd = (e: any, id: string) => {
    const node = e.target;
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();

    node.scaleX(1);
    node.scaleY(1);

    updateElement(id, {
      x: node.x(),
      y: node.y(),
      rotation: node.rotation(),
      width: Math.max(5, node.width() * scaleX),
      height: Math.max(5, node.height() * scaleY),
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const stage = stageRef.current;
    if (!stage) return;

    stage.setPointersPositions(e);
    const pos = stage.getPointerPosition();
    
    const mediaData = JSON.parse(e.dataTransfer.getData('media'));
    
    const newElement: MediaElement = {
      id: `element-${Date.now()}`,
      x: pos?.x || 0,
      y: pos?.y || 0,
      width: 200,
      height: 150,
      rotation: 0,
      opacity: 1,
      source: mediaData.source,
      type: mediaData.type,
    };
    
    addElement(newElement);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const checkDeselect = (e: any) => {
    const clickedOnEmpty = e.target === e.target.getStage();
    if (clickedOnEmpty) {
      setSelectedId(null);
    }
  };

  if (!isClient) {
    return (
      <div className="w-full h-full bg-gray-900 flex items-center justify-center">
        <div className="text-white text-lg">Loading Canvas...</div>
      </div>
    );
  }

  return (
    <div 
      className="w-full h-full bg-gray-900 relative"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      <Stage
        ref={stageRef}
        width={dimensions.width}
        height={dimensions.height}
        onMouseDown={checkDeselect}
        onTouchStart={checkDeselect}
      >
        <Layer>
          <Rect
            x={0}
            y={0}
            width={window.innerWidth * 0.7}
            height={window.innerHeight * 0.6}
            fill="#1a1a1a"
          />
          
          {elements.map((elem) => (
            <Group
              key={elem.id}
              id={elem.id}
              x={elem.x}
              y={elem.y}
              rotation={elem.rotation}
              opacity={elem.opacity}
              draggable
              onDragEnd={(e) => handleDragEnd(e, elem.id)}
              onTransformEnd={(e) => handleTransformEnd(e, elem.id)}
              onClick={() => setSelectedId(elem.id)}
              onTap={() => setSelectedId(elem.id)}
            >
              <Rect
                width={elem.width}
                height={elem.height}
                fill="#4a5568"
                stroke={selectedId === elem.id ? '#4299e1' : '#2d3748'}
                strokeWidth={selectedId === elem.id ? 2 : 1}
              />
              <Text
                text={elem.source}
                fontSize={14}
                fill="white"
                width={elem.width}
                padding={10}
                align="center"
                verticalAlign="middle"
              />
              {selectedId === elem.id && (
                <Transformer
                  boundBoxFunc={(oldBox, newBox) => {
                    if (newBox.width < 5 || newBox.height < 5) {
                      return oldBox;
                    }
                    return newBox;
                  }}
                />
              )}
            </Group>
          ))}
        </Layer>
      </Stage>
      
      <div className="absolute top-4 right-4 bg-gray-800 p-4 rounded-lg">
        <h3 className="text-white font-semibold mb-2">Canvas Controls</h3>
        <div className="text-gray-300 text-sm">
          <p>• Drag media from bin to add</p>
          <p>• Click to select</p>
          <p>• Drag to move</p>
          <p>• Resize handles when selected</p>
        </div>
      </div>
    </div>
  );
}