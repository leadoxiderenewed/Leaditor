import { create } from 'zustand';

export interface MediaAsset {
  id: string;
  name: string;
  url: string;
  type: 'video' | 'image' | 'audio';
  duration?: number;
}

export interface TimelineClip {
  id: string;
  mediaId: string;
  trackId: string;
  startTime: number; // in seconds
  duration: number; // in seconds
  startOffset: number; // offset into the media
  opacity: number;
}

export interface Project {
  id: string;
  name: string;
  lastEdited: number;
  thumbnail?: string;
  media: MediaAsset[];
  clips: TimelineClip[];
}

export interface FloatingWindow {
  id: string;
  type: 'color-grading' | '2k-preview' | 'effects';
  x: number;
  y: number;
  width: number;
  height: number;
}

interface EditorState {
  projects: Project[];
  activeProjectId: string | null;
  windows: FloatingWindow[];
  createProject: (name: string) => void;
  openProject: (id: string) => void;
  closeProject: () => void;
  spawnWindow: (type: FloatingWindow['type']) => void;
  updateWindow: (id: string, updates: Partial<FloatingWindow>) => void;
  closeWindow: (id: string) => void;
  is3DMode: boolean;
  toggle3DMode: () => void;
  isExportHubOpen: boolean;
  toggleExportHub: () => void;

  // Functional Timeline & Playback
  currentTime: number;
  isPlaying: boolean;
  duration: number; // Total timeline duration
  setCurrentTime: (time: number) => void;
  setIsPlaying: (playing: boolean) => void;
  setDuration: (duration: number) => void;
  addMedia: (projectId: string, media: MediaAsset) => void;
  addClip: (projectId: string, clip: TimelineClip) => void;
  updateClip: (projectId: string, clipId: string, updates: Partial<TimelineClip>) => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  projects: [],
  activeProjectId: null,
  windows: [],
  is3DMode: false,
  isExportHubOpen: false,
  currentTime: 0,
  isPlaying: false,
  duration: 60, // Default 1 minute
  createProject: (name) => set((state) => {
    const newProject: Project = {
      id: crypto.randomUUID(),
      name,
      lastEdited: Date.now(),
      media: [],
      clips: [],
    };
    return {
      projects: [newProject, ...state.projects],
      activeProjectId: newProject.id,
    };
  }),
  openProject: (id) => set({ activeProjectId: id }),
  closeProject: () => set({ activeProjectId: null, windows: [], is3DMode: false, isExportHubOpen: false }),

  spawnWindow: (type) => set((state) => {
    const newWindow: FloatingWindow = {
      id: crypto.randomUUID(),
      type,
      x: window.innerWidth / 4 + (state.windows.length * 40),
      y: window.innerHeight / 4 + (state.windows.length * 40),
      width: 400,
      height: 300
    };
    return { windows: [...state.windows, newWindow] };
  }),
  updateWindow: (id, updates) => set((state) => ({
    windows: state.windows.map(w => w.id === id ? { ...w, ...updates } : w)
  })),
  closeWindow: (id) => set((state) => ({
    windows: state.windows.filter(w => w.id !== id)
  })),

  toggle3DMode: () => set((state) => ({ is3DMode: !state.is3DMode })),
  toggleExportHub: () => set((state) => ({ isExportHubOpen: !state.isExportHubOpen })),

  setCurrentTime: (time) => set({ currentTime: time }),
  setIsPlaying: (playing) => set({ isPlaying: playing }),
  setDuration: (duration) => set({ duration }),

  addMedia: (projectId, media) => set((state) => ({
    projects: state.projects.map(p =>
      p.id === projectId ? { ...p, media: [...p.media, media] } : p
    )
  })),
  addClip: (projectId, clip) => set((state) => ({
    projects: state.projects.map(p =>
      p.id === projectId ? { ...p, clips: [...p.clips, clip] } : p
    )
  })),
  updateClip: (projectId, clipId, updates) => set((state) => ({
    projects: state.projects.map(p =>
      p.id === projectId ? {
        ...p,
        clips: p.clips.map(c => c.id === clipId ? { ...c, ...updates } : c)
      } : p
    )
  }))
}));