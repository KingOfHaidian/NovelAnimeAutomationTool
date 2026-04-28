export interface KnowledgeCard {
  id: string;
  type: 'character' | 'location' | 'item' | 'other';
  name: string;
  description: string;
  attributes?: Record<string, any>;
  metadata?: Record<string, any>;
}

export interface Image {
  id: string;
  index: number;
  prompt: string;
  url?: string;
  status: 'pending' | 'generating' | 'completed' | 'failed';
}

export interface Video {
  id: string;
  imageId: string;
  url?: string;
  status: 'pending' | 'generating' | 'completed' | 'failed';
}

export interface Episode {
  id: string;
  number: number;
  title: string;
  summary: string;
  script?: string;
  images: Image[];
  videos: Video[];
}

export interface Season {
  id: string;
  number: number;
  title: string;
  summary: string;
  description?: string;
  episodes: Episode[];
}

export interface Project {
  id: string;
  title: string;
  name?: string;
  description: string;
  rawContent: string;
  novelContent?: string;
  knowledgeCards: KnowledgeCard[];
  seasons: Season[];
  createdAt: string;
  updatedAt: string;
}

export interface ModelConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export interface Config {
  textModel: ModelConfig;
  imageModel: ModelConfig;
  videoModel: ModelConfig;
  autoMode: boolean;
}
