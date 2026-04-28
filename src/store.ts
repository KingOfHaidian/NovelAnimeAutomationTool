import { create } from 'zustand';
import type { Project, Config, KnowledgeCard, Season } from '../shared/types';

const defaultConfig: Config = {
  textModel: { apiKey: '', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o' },
  imageModel: { apiKey: '', baseUrl: 'https://api.openai.com/v1', model: 'dall-e-3' },
  videoModel: { apiKey: '', baseUrl: '', model: '' },
  autoMode: false
};

interface AppState {
  currentProject: Project | null;
  projects: Project[];
  config: Config;
  currentStep: number;
  setCurrentProject: (project: Project | null) => void;
  setProjects: (projects: Project[]) => void;
  setConfig: (config: Config) => void;
  setCurrentStep: (step: number) => void;
  updateProject: (updates: Partial<Project>) => void;
  updateKnowledgeCards: (cards: KnowledgeCard[]) => void;
  updateSeasons: (seasons: Season[]) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  currentProject: null,
  projects: [],
  config: defaultConfig,
  currentStep: 0,
  
  setCurrentProject: (project) => set({ currentProject: project }),
  setProjects: (projects) => set({ projects }),
  setConfig: (config) => set({ config }),
  setCurrentStep: (step) => set({ currentStep: step }),
  
  updateProject: (updates) => {
    const { currentProject } = get();
    if (currentProject) {
      set({ currentProject: { ...currentProject, ...updates } });
    }
  },
  
  updateKnowledgeCards: (cards) => {
    const { currentProject } = get();
    if (currentProject) {
      set({ currentProject: { ...currentProject, knowledgeCards: cards } });
    }
  },
  
  updateSeasons: (seasons) => {
    const { currentProject } = get();
    if (currentProject) {
      set({ currentProject: { ...currentProject, seasons } });
    }
  }
}));
