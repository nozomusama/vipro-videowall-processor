'use client';

import React, { useState, useRef } from 'react';
import { useStore } from '@/store/appStore';
import axios from 'axios';

interface MediaItem {
  id: string;
  filename: string;
  path: string;
  type: 'video' | 'image' | 'audio';
  thumbnail?: string;
  duration?: number;
}

export default function MediaBin() {
  const { mediaLibrary, addMediaFile } = useStore();
  const [isUploading, setIsUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    setIsUploading(true);
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      try {
        // Check if backend is available
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        
        const formData = new FormData();
        formData.append('file', file);
        
        const response = await axios.post(
          `${apiUrl}/media/upload`,
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
            timeout: 5000,
          }
        );
        
        const fileType = file.type.startsWith('video/') ? 'video' :
                        file.type.startsWith('image/') ? 'image' : 'audio';
        
        addMediaFile({
          filename: response.data.filename,
          path: response.data.path,
          size: response.data.size,
          duration: fileType === 'video' ? 10 : undefined,
          thumbnail: fileType === 'image' ? response.data.path : undefined,
        });
      } catch (error) {
        console.warn('Backend not available, adding file locally:', file.name);
        // Fallback: add file to local state without backend
        const fileType = file.type.startsWith('video/') ? 'video' :
                        file.type.startsWith('image/') ? 'image' : 'audio';
        
        addMediaFile({
          filename: file.name,
          path: URL.createObjectURL(file),
          size: file.size,
          duration: fileType === 'video' ? 10 : undefined,
          thumbnail: fileType === 'image' ? URL.createObjectURL(file) : undefined,
        });
      }
    }
    
    setIsUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  const handleDragStart = (e: React.DragEvent, item: any) => {
    const mediaData = {
      source: item.filename,
      path: item.path,
      type: item.filename.match(/\.(mp4|mov|webm)$/i) ? 'video' : 'image',
    };
    e.dataTransfer.setData('media', JSON.stringify(mediaData));
  };
  
  const filteredMedia = mediaLibrary.filter(item =>
    item.filename.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const getFileIcon = (filename: string) => {
    if (filename.match(/\.(mp4|mov|webm|avi)$/i)) {
      return '🎬';
    } else if (filename.match(/\.(jpg|jpeg|png|gif|webp)$/i)) {
      return '🖼️';
    } else if (filename.match(/\.(mp3|wav|ogg|m4a)$/i)) {
      return '🎵';
    }
    return '📄';
  };
  
  const formatFileSize = (bytes: number) => {
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    let unitIndex = 0;
    
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }
    
    return `${size.toFixed(1)} ${units[unitIndex]}`;
  };
  
  return (
    <div className="h-full bg-gray-800 p-4 flex flex-col">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-white mb-3">Media Bin</h2>
        
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Search media..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          
          <div className="flex gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUploading ? 'Uploading...' : 'Upload Media'}
            </button>
            
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="video/*,image/*,audio/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-1 gap-2">
          {filteredMedia.length === 0 ? (
            <div className="text-gray-400 text-center py-8">
              <p className="mb-2">No media files</p>
              <p className="text-sm">Upload files to get started</p>
            </div>
          ) : (
            filteredMedia.map((item) => (
              <div
                key={item.path}
                draggable
                onDragStart={(e) => handleDragStart(e, item)}
                className="bg-gray-700 rounded-lg p-3 cursor-move hover:bg-gray-600 transition-colors"
              >
                <div className="flex items-start space-x-3">
                  <div className="text-2xl flex-shrink-0">
                    {getFileIcon(item.filename)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">
                      {item.filename}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-gray-400 text-xs">
                        {formatFileSize(item.size)}
                      </span>
                      {item.duration && (
                        <span className="text-gray-400 text-xs">
                          • {Math.floor(item.duration / 60)}:{(item.duration % 60).toString().padStart(2, '0')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                
                {item.thumbnail && (
                  <div className="mt-2">
                    <img
                      src={`${process.env.NEXT_PUBLIC_API_URL}/media/preview/${item.filename}`}
                      alt={item.filename}
                      className="w-full h-20 object-cover rounded"
                    />
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
      
      <div className="mt-4 pt-4 border-t border-gray-700">
        <div className="text-sm text-gray-400">
          <p>Drag media to canvas or timeline</p>
          <p className="mt-1">Supported: MP4, MOV, JPG, PNG</p>
        </div>
      </div>
    </div>
  );
}