import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { Project, Config } from '../../shared/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const STORAGE_DIR = path.join(__dirname, '../../storage');
const PROJECTS_DIR = path.join(STORAGE_DIR, 'projects');
const CONFIG_PATH = path.join(STORAGE_DIR, 'config.json');

export const initStorage = async () => {
  if (!fs.existsSync(STORAGE_DIR)) fs.mkdirSync(STORAGE_DIR, { recursive: true });
  if (!fs.existsSync(PROJECTS_DIR)) fs.mkdirSync(PROJECTS_DIR, { recursive: true });
  if (!fs.existsSync(CONFIG_PATH)) {
    const defaultConfig: Config = {
      textModel: { apiKey: '', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o' },
      imageModel: { apiKey: '', baseUrl: 'https://api.openai.com/v1', model: 'dall-e-3' },
      videoModel: { apiKey: '', baseUrl: '', model: '' },
      autoMode: false
    };
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(defaultConfig, null, 2));
  }
};

export const saveProject = async (project: Project) => {
  const projectPath = path.join(PROJECTS_DIR, `${project.id}.json`);
  fs.writeFileSync(projectPath, JSON.stringify(project, null, 2));
  return project;
};

export const loadProject = async (id: string) => {
  const projectPath = path.join(PROJECTS_DIR, `${id}.json`);
  if (!fs.existsSync(projectPath)) return null;
  return JSON.parse(fs.readFileSync(projectPath, 'utf-8')) as Project;
};

export const listProjects = async () => {
  const files = fs.readdirSync(PROJECTS_DIR);
  const projects = files
    .filter(f => f.endsWith('.json'))
    .map(f => {
      const content = fs.readFileSync(path.join(PROJECTS_DIR, f), 'utf-8');
      return JSON.parse(content) as Project;
    })
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  return projects;
};

export const saveConfig = async (config: Config) => {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
  return config;
};

export const loadConfig = async () => {
  if (!fs.existsSync(CONFIG_PATH)) {
    const defaultConfig: Config = {
      textModel: { apiKey: '', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o' },
      imageModel: { apiKey: '', baseUrl: 'https://api.openai.com/v1', model: 'dall-e-3' },
      videoModel: { apiKey: '', baseUrl: '', model: '' },
      autoMode: false
    };
    await saveConfig(defaultConfig);
    return defaultConfig;
  }
  return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8')) as Config;
};
