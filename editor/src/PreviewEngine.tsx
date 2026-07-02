import React, { useEffect } from 'react';
import { useEditorStore } from './store';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, PivotControls } from '@react-three/drei';

// 3D Scene Component
const Scene3D = () => {
  return (
    <>
      <Environment preset="city" />
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />

      {/* Example 3D Asset with translation gizmos */}
      <PivotControls activeAxes={[true, true, true]} scale={100} depthTest={false}>
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[2, 2, 2]} />
          <meshStandardMaterial color="#ff3366" roughness={0.4} metalness={0.7} />
        </mesh>
      </PivotControls>

      <OrbitControls makeDefault />
    </>
  );
};

export const PreviewEngine: React.FC = () => {
  const { is3DMode, toggle3DMode, currentTime, activeProjectId, projects, isPlaying } = useEditorStore();

  const activeProject = projects.find(p => p.id === activeProjectId);
  const clips = activeProject?.clips || [];
  const mediaAssets = activeProject?.media || [];

  // Get active video clips based on current playhead
  const activeVideoClips = clips.filter(clip =>
    clip.trackId.startsWith('V') &&
    currentTime >= clip.startTime &&
    currentTime < (clip.startTime + clip.duration)
  );

  // The spatial hotkey transition: Q + W + E + R + Shift
  useEffect(() => {
    const keysPressed = new Set<string>();

    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.add(e.key.toLowerCase());

      if (
        e.shiftKey &&
        keysPressed.has('q') &&
        keysPressed.has('w') &&
        keysPressed.has('e') &&
        keysPressed.has('r')
      ) {
        e.preventDefault();
        // Since React state updates asynchronously, we toggle.
        // In reality, this specific combination is hard to trigger at exactly the same time,
        // so we'll check it and immediately toggle if matched.
        toggle3DMode();
        // Clear immediately to prevent rapid toggling
        keysPressed.clear();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.delete(e.key.toLowerCase());
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [toggle3DMode]);

  return (
    <div className="w-full h-full relative bg-[#050505] overflow-hidden rounded-lg">
      <div className="absolute top-2 right-2 z-20">
         <div className={`px-3 py-1 rounded text-xs font-bold ${is3DMode ? 'bg-accent text-white' : 'bg-graphite-700 text-gray-400'}`}>
           {is3DMode ? 'SPATIAL 3D ENGINE ACTIVE' : '2D ENGINE ACTIVE'}
         </div>
         {!is3DMode && <div className="text-[10px] text-gray-600 mt-1 text-right">Hold Shift+Q+W+E+R to toggle</div>}
      </div>

      {is3DMode ? (
        /* 3D Viewport overlaid on top of 2D (or replacing it) */
        <div className="w-full h-full relative z-10">
          <Canvas shadows camera={{ position: [5, 5, 5], fov: 50 }}>
            <Scene3D />
          </Canvas>
          {/* Simulated 2D background playing behind */}
          <div className="absolute inset-0 z-[-1] opacity-30 flex items-center justify-center bg-[url('https://picsum.photos/1920/1080')] bg-cover bg-center">
             <span className="text-white text-2xl font-bold opacity-50">Background 2D Video</span>
          </div>
        </div>
      ) : (
        /* Standard 2D Viewport */
        <div className="w-full h-full flex items-center justify-center relative">
          <div className="w-3/4 h-3/4 bg-graphite-800 border border-graphite-700 shadow-2xl flex items-center justify-center relative overflow-hidden">
             <div className="absolute inset-0 bg-black" />
             {activeVideoClips.length === 0 ? (
               <div className="text-center relative z-10">
                  <div className="text-4xl text-gray-600 mb-2 font-light">2K Render Preview</div>
                  <div className="text-sm text-gray-500">Import media and drop on timeline</div>
               </div>
             ) : (
               activeVideoClips.map(clip => {
                 const media = mediaAssets.find(m => m.id === clip.mediaId);
                 if (!media || media.type !== 'video') return null;

                 // We calculate the time we should seek the video to
                 const videoTime = (currentTime - clip.startTime) + clip.startOffset;

                 return (
                   <video
                     key={clip.id}
                     src={media.url}
                     className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                     style={{ opacity: clip.opacity / 100 }}
                     // A real engine would sync this perfectly via requestAnimationFrame.
                     // For the browser prototype, setting currentTime directly works for scrubbing.
                     ref={(el) => {
                       if (el) {
                         // Only seek if we are scrubbing or drifted too far
                         if (!isPlaying || Math.abs(el.currentTime - videoTime) > 0.1) {
                           el.currentTime = videoTime;
                         }
                         if (isPlaying && el.paused) el.play().catch(e=>console.log(e));
                         if (!isPlaying && !el.paused) el.pause();
                       }
                     }}
                     muted // Mute here, handle audio separately in a real engine
                   />
                 );
               })
             )}
          </div>
        </div>
      )}
    </div>
  );
};