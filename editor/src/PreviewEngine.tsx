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
  const { is3DMode, toggle3DMode } = useEditorStore();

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
             <div className="absolute inset-0 bg-gradient-to-tr from-purple-900/20 to-blue-900/20" />
             <div className="text-center relative z-10">
                <div className="text-4xl text-gray-600 mb-2 font-light">2K Render Preview</div>
                <div className="text-sm text-gray-500">1440p / 60fps</div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};