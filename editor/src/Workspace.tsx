import React, { useEffect } from 'react';
import { useEditorStore } from './store';
import { X, GripHorizontal } from 'lucide-react';
import { Rnd } from 'react-rnd';
import { PreviewEngine } from './PreviewEngine';
import { PropertiesPanel } from './PropertiesPanel';
import { ExportHub } from './ExportHub';

export const Workspace: React.FC = () => {
  const { closeProject, windows, spawnWindow, updateWindow, closeWindow, toggleExportHub, isExportHubOpen, currentTime, duration, isPlaying, setIsPlaying, setCurrentTime, activeProjectId, projects } = useEditorStore();

  const activeProject = projects.find(p => p.id === activeProjectId);
  const clips = activeProject?.clips || [];
  const mediaAssets = activeProject?.media || [];

  // Basic Timeline loop
  useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();

    const loop = (now: number) => {
      if (isPlaying) {
        const delta = (now - lastTime) / 1000;
        const { currentTime: current, duration: currentDuration } = useEditorStore.getState();
        const next = current + delta;
        if (next >= currentDuration) {
          setIsPlaying(false);
          setCurrentTime(0);
        } else {
          setCurrentTime(next);
        }
      }
      lastTime = now;
      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isPlaying, duration, setCurrentTime, setIsPlaying]);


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
          <button
             onClick={() => setIsPlaying(!isPlaying)}
             className={`px-4 py-1 rounded font-bold ${isPlaying ? 'bg-accent text-white' : 'bg-graphite-700 text-gray-300 hover:bg-graphite-600'}`}
          >
            {isPlaying ? 'PAUSE' : 'PLAY'}
          </button>
          <div className="w-px h-4 bg-graphite-600 mx-2" />
          <button className="bg-graphite-700 hover:bg-accent px-3 py-1 rounded">Slice Tool (C)</button>
          <button className="bg-graphite-700 hover:bg-accent px-3 py-1 rounded">Select (V)</button>
          <div className="flex-1"></div>
          <div className="text-accent font-mono bg-black px-3 py-1 rounded border border-graphite-700">
            {Math.floor(currentTime / 60).toString().padStart(2, '0')}:
            {Math.floor(currentTime % 60).toString().padStart(2, '0')}:
            {Math.floor((currentTime % 1) * 60).toString().padStart(2, '0')}
          </div>
        </div>

        {/* Tracks */}
        <div className="flex-1 overflow-x-auto overflow-y-hidden relative flex">
          {/* Track Headers */}
          <div className="w-24 flex-shrink-0 bg-graphite-900 border-r border-graphite-700 z-30 sticky left-0 space-y-1 py-1">
            <div className="h-16 flex items-center justify-center text-xs text-gray-400 font-bold border-b border-graphite-800">V2</div>
            <div className="h-16 flex items-center justify-center text-xs text-gray-400 font-bold border-b border-graphite-800">V1</div>
            <div className="h-16 flex items-center justify-center text-xs text-gray-400 font-bold border-b border-graphite-800">A1</div>
          </div>

          {/* Timeline Grid (100px per second for prototype) */}
          <div
             className="relative bg-graphite-800 flex-1 py-1 space-y-1"
             style={{ width: `${duration * 100}px` }}
             onMouseDown={(e) => {
               const rect = e.currentTarget.getBoundingClientRect();
               const x = e.clientX - rect.left;
               setCurrentTime(Math.max(0, x / 100));
             }}
          >
            {/* Playhead */}
            <div
              className="absolute top-0 bottom-0 w-px bg-accent z-20 pointer-events-none"
              style={{ left: `${currentTime * 100}px` }}
            >
              <div className="absolute -top-1 -translate-x-1/2 w-3 h-3 rotate-45 bg-accent" />
            </div>

            {/* V2 Track */}
            <div className="h-16 relative bg-graphite-900/50 border-b border-graphite-800 border-dashed">
              {clips.filter(c => c.trackId === 'V2').map(clip => {
                const media = mediaAssets.find(m => m.id === clip.mediaId);
                return (
                  <div
                    key={clip.id}
                    className="absolute h-14 top-1 bg-blue-600/50 border border-blue-400 rounded cursor-pointer overflow-hidden px-2 text-xs flex items-center shadow-lg hover:border-white"
                    style={{ left: `${clip.startTime * 100}px`, width: `${clip.duration * 100}px` }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="truncate text-blue-100 font-medium">{media?.name || 'Clip'}</div>
                  </div>
                )
              })}
            </div>

            {/* V1 Track */}
            <div className="h-16 relative bg-graphite-900/50 border-b border-graphite-800 border-dashed">
              {clips.filter(c => c.trackId === 'V1').map(clip => {
                const media = mediaAssets.find(m => m.id === clip.mediaId);
                return (
                  <div
                    key={clip.id}
                    className="absolute h-14 top-1 bg-green-600/50 border border-green-400 rounded cursor-pointer overflow-hidden px-2 text-xs flex items-center shadow-lg hover:border-white"
                    style={{ left: `${clip.startTime * 100}px`, width: `${clip.duration * 100}px` }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="truncate text-green-100 font-medium">{media?.name || 'Clip'}</div>
                  </div>
                )
              })}
            </div>

            {/* A1 Track */}
            <div className="h-16 relative bg-graphite-900/50 border-b border-graphite-800 border-dashed">
               {/* Stub Audio */}
            </div>

          </div>
        </div>
      </div>

      {isExportHubOpen && <ExportHub />}
    </div>
  );
};