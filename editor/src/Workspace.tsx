import React, { useEffect } from 'react';
import { useEditorStore } from './store';
import { X, GripHorizontal } from 'lucide-react';
import { Rnd } from 'react-rnd';
import { PreviewEngine } from './PreviewEngine';
import { PropertiesPanel } from './PropertiesPanel';
import { ExportHub } from './ExportHub';

export const Workspace: React.FC = () => {
  const { closeProject, windows, spawnWindow, updateWindow, closeWindow, toggleExportHub, isExportHubOpen } = useEditorStore();

  // Key listener for multi-window spawning
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Listen for ArrowUp + Scroll (simulated here via Shift+ArrowUp as "scroll" hotkey is vague)
      // Since tracking scroll with arrow up is complex in browser events without a canvas hook,
      // Let's implement a robust shortcut: Shift + ArrowUp
      if (e.shiftKey && e.key === 'ArrowUp') {
        e.preventDefault();
        spawnWindow('2k-preview');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [spawnWindow]);

  return (
    <div className="w-screen h-screen bg-graphite-900 flex flex-col overflow-hidden text-gray-200">

      {/* Top Navbar */}
      <div className="h-12 bg-graphite-800 border-b border-graphite-700 flex items-center justify-between px-4">
        <div className="flex items-center space-x-4">
          <div className="text-accent font-bold tracking-wider">STUDIO<span className="text-white">X</span></div>
          <div className="text-xs text-gray-500 bg-graphite-900 px-2 py-1 rounded">Shift + ↑ : Spawn Preview</div>
        </div>
        <div className="flex space-x-2">
          <button onClick={toggleExportHub} className="text-sm bg-accent hover:bg-accent-hover text-white px-4 py-1 rounded transition-colors font-medium">
            Export Master
          </button>
          <button onClick={closeProject} className="text-sm bg-graphite-700 hover:bg-graphite-600 px-3 py-1 rounded transition-colors text-gray-300">
            Save & Exit
          </button>
        </div>
      </div>

      {/* Main Layout Area */}
      <div className="flex-1 flex flex-col md:flex-row p-2 gap-2 overflow-hidden relative">

        {/* Main Canvas / Preview */}
        <div className="flex-1 bg-black rounded-lg border border-graphite-700 relative overflow-hidden flex flex-col">
           <PreviewEngine />
        </div>

        {/* Side Panel (Effects/Settings) */}
        <PropertiesPanel />

        {/* Floating Windows overlay */}
        {windows.map(win => (
          <Rnd
            key={win.id}
            size={{ width: win.width, height: win.height }}
            position={{ x: win.x, y: win.y }}
            onDragStop={(_e, d) => updateWindow(win.id, { x: d.x, y: d.y })}
            onResizeStop={(_e, _direction, ref, _delta, position) => {
              updateWindow(win.id, {
                width: parseInt(ref.style.width),
                height: parseInt(ref.style.height),
                ...position,
              });
            }}
            minWidth={200}
            minHeight={150}
            bounds="parent"
            className="absolute z-50 bg-graphite-800 rounded-lg shadow-2xl border border-graphite-600 overflow-hidden flex flex-col"
            dragHandleClassName="drag-handle"
          >
            <div className="drag-handle h-8 bg-graphite-700 border-b border-graphite-600 flex items-center justify-between px-2 cursor-move hover:bg-graphite-600 transition-colors">
              <div className="flex items-center text-xs font-medium text-gray-300">
                <GripHorizontal className="w-3 h-3 mr-2" />
                {win.type === '2k-preview' ? 'Detached Preview' : win.type}
              </div>
              <button
                onClick={() => closeWindow(win.id)}
                className="text-gray-400 hover:text-accent p-1"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <div className="flex-1 bg-black p-2 flex items-center justify-center text-xs text-gray-600">
              Floating Content
            </div>
          </Rnd>
        ))}

      </div>

      {/* Timeline Section */}
      <div className="h-64 bg-graphite-800 border-t border-graphite-700 flex flex-col">
        {/* Toolbar */}
        <div className="h-8 bg-graphite-900 border-b border-graphite-700 flex items-center px-4 space-x-2 text-xs">
          <button className="bg-graphite-700 hover:bg-accent px-3 py-1 rounded">Slice Tool (C)</button>
          <button className="bg-graphite-700 hover:bg-accent px-3 py-1 rounded">Select (V)</button>
          <div className="flex-1"></div>
          <div className="text-gray-400">00:00:12:05</div>
        </div>

        {/* Tracks */}
        <div className="flex-1 overflow-auto relative p-2 space-y-1">
          {/* Playhead */}
          <div className="absolute top-0 bottom-0 left-32 w-px bg-accent z-20">
            <div className="absolute -top-1 -translate-x-1/2 w-3 h-3 rotate-45 bg-accent" />
          </div>

          {/* Track 1 (Video) */}
          <div className="flex h-16 bg-graphite-900 rounded border border-graphite-700">
             <div className="w-24 border-r border-graphite-700 p-2 flex flex-col justify-center text-xs text-gray-400">
               V2
             </div>
             <div className="flex-1 relative p-1">
               <div className="absolute left-10 w-48 h-12 bg-blue-600/30 border border-blue-500 rounded flex items-center px-2 text-xs">
                  Gameplay.mp4
               </div>
             </div>
          </div>

          {/* Track 2 (Video) */}
          <div className="flex h-16 bg-graphite-900 rounded border border-graphite-700">
             <div className="w-24 border-r border-graphite-700 p-2 flex flex-col justify-center text-xs text-gray-400">
               V1
             </div>
             <div className="flex-1 relative p-1">
               <div className="absolute left-0 w-96 h-12 bg-green-600/30 border border-green-500 rounded flex items-center px-2 text-xs">
                  Background.mp4
               </div>
             </div>
          </div>

          {/* Track 3 (Audio) */}
          <div className="flex h-16 bg-graphite-900 rounded border border-graphite-700">
             <div className="w-24 border-r border-graphite-700 p-2 flex flex-col justify-center text-xs text-gray-400">
               A1
             </div>
             <div className="flex-1 relative p-1">
               <div className="absolute left-10 w-48 h-12 bg-purple-600/30 border border-purple-500 rounded flex items-center px-2 text-xs">
                  Audio Waveform
               </div>
             </div>
          </div>

        </div>
      </div>

      {isExportHubOpen && <ExportHub />}
    </div>
  );
};