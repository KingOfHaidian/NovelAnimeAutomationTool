import express from 'express';
import multer from 'multer';
import mammoth from 'mammoth';
import { v4 as uuidv4 } from 'uuid';
import type { Request, Response } from 'express';
import type { Project, Season, Episode, KnowledgeCard } from '../../shared/types.js';
import { initStorage, saveProject, loadProject, listProjects, saveConfig, loadConfig } from '../services/storage.js';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.get('/health', async (req, res) => {
  await initStorage();
  res.json({ status: 'ok' });
});

router.get('/config', async (req, res) => {
  const config = await loadConfig();
  res.json(config);
});

router.put('/config', async (req, res) => {
  const config = await saveConfig(req.body);
  res.json(config);
});

router.get('/projects', async (req, res) => {
  const projects = await listProjects();
  res.json(projects);
});

router.get('/projects/:id', async (req: Request<{ id: string }>, res: Response) => {
  const project = await loadProject(req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  res.json(project);
});

router.put('/projects/:id', async (req: Request<{ id: string }>, res: Response) => {
  const project = await saveProject(req.body);
  res.json(project);
});

router.post('/upload', upload.single('file'), async (req: Request, res: Response) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  let content = '';
  
  if (req.file.originalname.endsWith('.txt')) {
    content = await import('fs/promises').then(fs => fs.readFile(req.file.path, 'utf-8'));
  } else if (req.file.originalname.endsWith('.docx')) {
    const result = await mammoth.extractRawText({ path: req.file.path });
    content = result.value;
  }

  const title = req.file.originalname.replace(/\.(txt|docx)$/, '');
  const project: Project = {
    id: uuidv4(),
    title,
    description: '',
    rawContent: content,
    knowledgeCards: [],
    seasons: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  await saveProject(project);
  await import('fs/promises').then(fs => fs.unlink(req.file.path));
  
  res.json(project);
});

router.post('/knowledge/extract', async (req: Request, res: Response) => {
  const { projectId } = req.body;
  const project = await loadProject(projectId);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const mockCards: KnowledgeCard[] = [
    { id: uuidv4(), type: 'character', name: '主角', description: '故事的主要角色', metadata: {} },
    { id: uuidv4(), type: 'location', name: '起始城镇', description: '故事开始的地方', metadata: {} }
  ];

  project.knowledgeCards = mockCards;
  project.updatedAt = new Date().toISOString();
  await saveProject(project);

  res.json({ knowledgeCards: mockCards, project });
});

router.post('/planning/seasons', async (req: Request, res: Response) => {
  const { projectId, numSeasons } = req.body;
  const project = await loadProject(projectId);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const seasons: Season[] = [];
  for (let i = 0; i < numSeasons; i++) {
    seasons.push({
      id: uuidv4(),
      number: i + 1,
      title: `第 ${i + 1} 季`,
      summary: `第 ${i + 1} 季的内容概要`,
      episodes: []
    });
  }

  project.seasons = seasons;
  project.updatedAt = new Date().toISOString();
  await saveProject(project);

  res.json({ seasons, project });
});

router.post('/planning/episodes', async (req: Request, res: Response) => {
  const { projectId, seasonId, numEpisodes } = req.body;
  const project = await loadProject(projectId);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const season = project.seasons.find(s => s.id === seasonId);
  if (!season) return res.status(404).json({ error: 'Season not found' });

  const episodes: Episode[] = [];
  for (let i = 0; i < numEpisodes; i++) {
    episodes.push({
      id: uuidv4(),
      number: i + 1,
      title: `第 ${i + 1} 集`,
      summary: `第 ${i + 1} 集的概要`,
      images: [],
      videos: []
    });
  }

  season.episodes = episodes;
  project.updatedAt = new Date().toISOString();
  await saveProject(project);

  res.json({ episodes, project });
});

router.post('/script/generate', async (req: Request, res: Response) => {
  const { projectId, episodeId } = req.body;
  const project = await loadProject(projectId);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  for (const season of project.seasons) {
    const episode = season.episodes.find(e => e.id === episodeId);
    if (episode) {
      episode.script = '这是生成的脚本内容...\n\n场景1：...';
      break;
    }
  }

  project.updatedAt = new Date().toISOString();
  await saveProject(project);

  res.json({ project });
});

router.post('/images/generate', async (req: Request, res: Response) => {
  res.json({ images: [
    { id: uuidv4(), index: 0, prompt: req.body.prompt, status: 'completed' },
    { id: uuidv4(), index: 1, prompt: req.body.prompt, status: 'completed' },
    { id: uuidv4(), index: 2, prompt: req.body.prompt, status: 'completed' }
  ] });
});

router.post('/videos/generate', async (req: Request, res: Response) => {
  res.json({ videos: [
    { id: uuidv4(), imageId: '', status: 'completed' },
    { id: uuidv4(), imageId: '', status: 'completed' },
    { id: uuidv4(), imageId: '', status: 'completed' }
  ] });
});

router.post('/videos/edit', async (req: Request, res: Response) => {
  res.json({ success: true, message: '视频剪辑完成' });
});

router.post('/export/promo', async (req: Request, res: Response) => {
  res.json({ promoCopy: '这是一段精彩的宣传文案，展示了您的作品的核心魅力！' });
});

router.post('/export/:projectId', async (req: Request, res: Response) => {
  res.json({ downloadUrl: '#' });
});

export default router;
