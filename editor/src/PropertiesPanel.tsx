import React from 'react';
import { Settings, Sliders, Sun, Video, Music, Type } from 'lucide-react';
import { useEditorStore } from './store';

export const PropertiesPanel: React.FC = () => {
  const { is3DMode } = useEditorStore();

  return (
    <div className="w-80 bg-graphite-800 rounded-lg border border-graphite-700 flex flex-col overflow-hidden">
      <div className="p-3 border-b border-graphite-700 flex items-center font-medium text-sm bg-graphite-900">
        <Settings className="w-4 h-4 mr-2 text-accent" /> Inspector
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">

        {/* Visual Effects & Enhancements (2D) */}
        {!is3DMode && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center">
              <Sliders className="w-3 h-3 mr-1" /> Core Visuals
            </h3>

            <div className="space-y-3 bg-graphite-900 p-3 rounded border border-graphite-700">
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Transparency (Blend)</span>
                  <span className="text-accent">100%</span>
                </div>
                <input type="range" className="w-full accent-accent" defaultValue={100} />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Brightness / Rescue</span>
                  <span>0%</span>
                </div>
                <input type="range" className="w-full accent-accent" defaultValue={50} />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Contrast Pop</span>
                  <span>0%</span>
                </div>
                <input type="range" className="w-full accent-accent" defaultValue={50} />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Dynamic Zoom (Punch-in)</span>
                  <span>1.0x</span>
                </div>
                <input type="range" className="w-full accent-accent" defaultValue={0} max={100} />
              </div>
            </div>

            <div className="text-xs text-gray-500 italic px-2">
              Tip: Effects can be isolated to specific keyframes on the timeline.
            </div>
          </div>
        )}

        {/* 3D Lighting & Transform (3D Mode) */}
        {is3DMode && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center">
              <Sun className="w-3 h-3 mr-1" /> Advanced 3D Lighting
            </h3>

            <div className="space-y-3 bg-graphite-900 p-3 rounded border border-graphite-700">
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Ambient Glow</span>
                  <span>50%</span>
                </div>
                <input type="range" className="w-full accent-accent" defaultValue={50} />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Virtual Sun Intensity</span>
                  <span>100%</span>
                </div>
                <input type="range" className="w-full accent-accent" defaultValue={100} />
              </div>
            </div>

            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center pt-2">
              <Video className="w-3 h-3 mr-1" /> Spatial Transform
            </h3>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="bg-graphite-900 border border-graphite-700 p-2 rounded text-center text-gray-400">X: 0.00</div>
              <div className="bg-graphite-900 border border-graphite-700 p-2 rounded text-center text-gray-400">Y: 0.00</div>
              <div className="bg-graphite-900 border border-graphite-700 p-2 rounded text-center text-gray-400">Z: 0.00</div>
            </div>
          </div>
        )}

        {/* Universal Audio & Text Panels */}
        <div className="space-y-4 pt-4 border-t border-graphite-700">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center">
              <Video className="w-3 h-3 mr-1" /> Media Import
            </h3>
            <div className="bg-graphite-900 p-3 rounded border border-graphite-700 space-y-2 relative overflow-hidden group">
               <input
                 type="file"
                 accept="video/*,audio/*,image/*"
                 className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                 onChange={(e) => {
                   const file = e.target.files?.[0];
                   if (file) {
                     const url = URL.createObjectURL(file);
                     const type = file.type.startsWith('video') ? 'video' :
                                  file.type.startsWith('audio') ? 'audio' : 'image';
                     const { activeProjectId, addMedia, addClip } = useEditorStore.getState();
                     if (activeProjectId) {
                       const mediaId = crypto.randomUUID();
                       addMedia(activeProjectId, {
                         id: mediaId,
                         name: file.name,
                         url,
                         type
                       });
                       // Auto-add to timeline for prototype convenience
                       if (type === 'video') {
                         addClip(activeProjectId, {
                           id: crypto.randomUUID(),
                           mediaId,
                           trackId: 'V2', // Top track by default
                           startTime: 0,
                           duration: 10, // Default 10s clip
                           startOffset: 0,
                           opacity: 100
                         });
                       }
                     }
                   }
                 }}
               />
               <button className="w-full bg-accent hover:bg-accent-hover text-white text-xs py-2 rounded transition-colors shadow-lg">
                  Load Local Media File
               </button>
            </div>

            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center pt-2">
              <Music className="w-3 h-3 mr-1" /> Audio Control
            </h3>
            <div className="bg-graphite-900 p-3 rounded border border-graphite-700 space-y-2">
               <button className="w-full bg-graphite-800 hover:bg-graphite-700 text-xs py-2 rounded text-gray-300 transition-colors border border-graphite-600 cursor-not-allowed opacity-50">
                  Detach Video Audio
               </button>
            </div>

            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center pt-2">
              <Type className="w-3 h-3 mr-1" /> Subtitles & Text
            </h3>
            <div className="bg-graphite-900 p-3 rounded border border-graphite-700 space-y-2">
               <button className="w-full bg-graphite-800 hover:bg-graphite-700 text-xs py-2 rounded text-gray-300 transition-colors border border-graphite-600">
                  Import Subtitles (.srt)
               </button>
               <button className="w-full bg-graphite-800 hover:bg-graphite-700 text-xs py-2 rounded text-gray-300 transition-colors border border-graphite-600">
                  Add Custom Text Overlay
               </button>
            </div>
        </div>

      </div>
    </div>
  );
};