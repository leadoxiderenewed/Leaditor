import React, { useState } from 'react';
import { useEditorStore } from './store';
import { Play, Plus, Clock, FolderGit2 } from 'lucide-react';

export const ProjectHub: React.FC = () => {
  const { projects, createProject, openProject } = useEditorStore();
  const [newProjectName, setNewProjectName] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newProjectName.trim()) {
      createProject(newProjectName.trim());
      setNewProjectName('');
    }
  };

  return (
    <div className="min-h-screen bg-graphite-900 text-gray-100 flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-5xl">
        <div className="flex items-center space-x-3 mb-12">
          <div className="w-12 h-12 bg-accent flex items-center justify-center rounded-lg shadow-[0_0_15px_rgba(255,51,102,0.5)]">
            <Play className="text-white w-6 h-6 ml-1" />
          </div>
          <h1 className="text-4xl font-bold tracking-tighter">STUDIO<span className="text-accent">X</span></h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Create New Project Card */}
          <div className="bg-graphite-800 border border-graphite-700 rounded-xl p-6 hover:border-accent transition-colors group flex flex-col justify-between">
            <div>
              <h2 className="text-xl font-semibold mb-2 flex items-center">
                <Plus className="mr-2 text-accent" /> New Project
              </h2>
              <p className="text-gray-400 text-sm mb-6">Create a new isolated universe for your masterpiece.</p>
            </div>

            <form onSubmit={handleCreate} className="mt-auto">
              <input
                type="text"
                placeholder="Enter Project Name..."
                className="w-full bg-graphite-900 border border-graphite-600 rounded p-3 text-sm focus:outline-none focus:border-accent mb-4 transition-colors"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
              />
              <button
                type="submit"
                disabled={!newProjectName.trim()}
                className="w-full bg-accent hover:bg-accent-hover text-white font-medium py-3 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Launch Workspace
              </button>
            </form>
          </div>

          {/* Recent Projects List */}
          <div className="md:col-span-2 bg-graphite-800 border border-graphite-700 rounded-xl p-6 flex flex-col">
            <h2 className="text-xl font-semibold mb-6 flex items-center border-b border-graphite-700 pb-4">
              <Clock className="mr-2 text-gray-400" /> Recent Hub
            </h2>

            <div className="flex-1 overflow-y-auto space-y-3 pr-2">
              {projects.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-500 space-y-4">
                  <FolderGit2 className="w-12 h-12 opacity-50" />
                  <p>Your sanctuary is empty. Create a project to begin.</p>
                </div>
              ) : (
                projects.map(project => (
                  <div
                    key={project.id}
                    onClick={() => openProject(project.id)}
                    className="flex items-center justify-between p-4 bg-graphite-900 border border-transparent hover:border-graphite-600 rounded-lg cursor-pointer transition-all group"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-16 h-9 bg-graphite-700 rounded border border-graphite-600 overflow-hidden flex items-center justify-center">
                         {/* Thumbnail placeholder */}
                         <span className="text-xs text-gray-500">No Thumb</span>
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-200 group-hover:text-white transition-colors">{project.name}</h3>
                        <p className="text-xs text-gray-500">
                          Last edited: {new Date(project.lastEdited).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <button className="opacity-0 group-hover:opacity-100 bg-graphite-700 hover:bg-accent text-white px-4 py-2 rounded text-sm transition-all">
                      Open
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};