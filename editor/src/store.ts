import { create } from 'zustand';

export interface Project {
  id: string;
  name: string;
  lastEdited: number;
  thumbnail?: string;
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
}

export const useEditorStore = create<EditorState>((set) => ({
  projects: [],
  activeProjectId: null,
  windows: [],
  is3DMode: false,
  isExportHubOpen: false,
  createProject: (name) => set((state) => {
    const newProject: Project = {
      id: crypto.randomUUID(),
      name,
      lastEdited: Date.now(),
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
  toggleExportHub: () => set((state) => ({ isExportHubOpen: !state.isExportHubOpen }))
}));