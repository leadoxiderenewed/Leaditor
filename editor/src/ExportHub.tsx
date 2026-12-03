import React from 'react';
import { Download, Monitor, Rocket } from 'lucide-react';
import { useEditorStore } from './store';

export const ExportHub: React.FC = () => {
  const { toggleExportHub, setIsPlaying, setCurrentTime } = useEditorStore();

  const handleExport = () => {
    // Basic prototype export simulation
    // A real engine would render the `<video>` elements to a hidden `<canvas>`
    // frame by frame and record it using MediaRecorder.
    // Here we will simulate the start of the render process.
    setCurrentTime(0);
    setIsPlaying(true);

    // Simulate recording end after 5 seconds
    setTimeout(() => {
       setIsPlaying(false);
       toggleExportHub();
       alert("Export simulation complete. The video would have been downloaded here in a fully implemented MediaRecorder pipeline.");
    }, 5000);
  };

  return (
    <div className="absolute inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-graphite-900 border border-graphite-600 rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col">

        <div className="bg-graphite-800 p-6 border-b border-graphite-700 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center">
              <Rocket className="text-accent mr-3 w-6 h-6" /> The 2K Master Export
            </h2>
            <p className="text-gray-400 text-sm mt-1">Stripped of bloated options. Pure, crisp delivery.</p>
          </div>
          <button
            onClick={toggleExportHub}
            className="text-gray-500 hover:text-white transition-colors"
          >
            Close
          </button>
        </div>

        <div className="p-8 grid grid-cols-2 gap-6">
          {/* 1080p Option */}
          <div className="bg-graphite-800 border border-graphite-700 hover:border-graphite-500 p-6 rounded-xl cursor-pointer transition-all group">
            <div className="flex justify-between items-start mb-4">
              <Monitor className="w-8 h-8 text-gray-400 group-hover:text-white transition-colors" />
              <div className="text-xs bg-graphite-900 px-2 py-1 rounded text-gray-500">Fast</div>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">1080p HD</h3>
            <p className="text-sm text-gray-400">1920 x 1080 • 60 FPS</p>
            <p className="text-xs text-gray-500 mt-4">Optimized for quick social media clips and standard streaming.</p>
          </div>

          {/* 2K Option */}
          <div className="bg-graphite-800 border border-accent hover:shadow-[0_0_15px_rgba(255,51,102,0.2)] p-6 rounded-xl cursor-pointer transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-accent text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg">RECOMMENDED</div>
            <div className="flex justify-between items-start mb-4">
              <Monitor className="w-8 h-8 text-accent" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">1440p (2K) Master</h3>
            <p className="text-sm text-gray-300">2560 x 1440 • 60 FPS • High Bitrate</p>
            <p className="text-xs text-gray-400 mt-4">Flawless, crisp delivery optimized perfectly for modern content platforms.</p>
          </div>
        </div>

        <div className="p-6 bg-graphite-800 border-t border-graphite-700 flex justify-end">
          <button
             onClick={handleExport}
             className="bg-accent hover:bg-accent-hover text-white font-bold py-3 px-8 rounded flex items-center transition-colors"
          >
            <Download className="w-5 h-5 mr-2" /> Render Masterpiece
          </button>
        </div>

      </div>
    </div>
  );
};