
## 1. Architecture Design
```mermaid
graph TB
    subgraph Frontend
        A[React SPA]
        B[Zustand 状态管理]
        C[React Router 路由]
        D[Tailwind CSS 样式]
    end
    
    subgraph Backend
        E[Express API Server]
        F[文件处理服务]
        G[AI模型集成服务]
        H[项目存储服务]
    end
    
    subgraph ExternalServices
        I[文案大模型 API]
        J[图片生成大模型 API]
        K[视频生成大模型 API]
    end
    
    subgraph LocalStorage
        L[项目数据]
        M[配置数据]
    end
    
    A --&gt; E
    E --&gt; F
    E --&gt; G
    G --&gt; I
    G --&gt; J
    G --&gt; K
    E --&gt; H
    H --&gt; L
    H --&gt; M
```

## 2. Technology Description
- Frontend: React@18 + TypeScript + tailwindcss@3 + vite + zustand + react-router-dom + lucide-react
- Initialization Tool: vite-init
- Backend: Express@4 + TypeScript
- Database: 本地文件系统存储(无需数据库)
- 文件处理: mammoth(docx), 原生fs模块

## 3. Route Definitions
| Route | Purpose |
|-------|---------|
| / | 文件上传与知识卡识别页 |
| /planning | 篇章与集数规划页 |
| /script | 脚本撰写页 |
| /images | 图片生成页 |
| /videos | 视频生成与剪辑页 |
| /config | 配置管理页 |
| /export | 成果导出页 |

## 4. API Definitions

### 4.1 Type Definitions
```typescript
interface KnowledgeCard {
  id: string;
  type: 'character' | 'location' | 'organization' | 'item';
  name: string;
  description: string;
  attributes: Record&lt;string, string&gt;;
}

interface Season {
  id: string;
  number: number;
  title: string;
  description: string;
  episodes: Episode[];
}

interface Episode {
  id: string;
  number: number;
  title: string;
  description: string;
  script: string;
  images: Image[];
  videos: Video[];
}

interface Image {
  id: string;
  index: number;
  prompt: string;
  url: string;
  status: 'pending' | 'generating' | 'completed' | 'failed';
}

interface Video {
  id: string;
  imageId: string;
  url: string;
  status: 'pending' | 'generating' | 'completed' | 'failed';
}

interface Project {
  id: string;
  name: string;
  novelContent: string;
  knowledgeCards: KnowledgeCard[];
  seasons: Season[];
  config: Config;
  createdAt: Date;
  updatedAt: Date;
}

interface Config {
  textModel: {
    apiKey: string;
    baseUrl: string;
    model: string;
  };
  imageModel: {
    apiKey: string;
    baseUrl: string;
    model: string;
  };
  videoModel: {
    apiKey: string;
    baseUrl: string;
    model: string;
  };
  autoMode: boolean;
}
```

### 4.2 API Endpoints
| Method | Path | Purpose |
|--------|------|---------|
| POST | /api/upload | 上传小说文件 |
| POST | /api/knowledge/extract | 提取知识卡 |
| POST | /api/planning/season | 生成篇章规划 |
| POST | /api/planning/episode | 生成集数规划 |
| POST | /api/script/generate | 生成脚本 |
| POST | /api/images/generate | 生成图片 |
| POST | /api/videos/generate | 生成视频 |
| POST | /api/videos/edit | 视频剪辑 |
| POST | /api/export/promotion | 生成宣发文案 |
| GET | /api/projects | 获取项目列表 |
| POST | /api/projects | 创建项目 |
| PUT | /api/projects/:id | 更新项目 |
| GET | /api/projects/:id | 获取项目详情 |
| POST | /api/config/save | 保存配置 |
| GET | /api/config | 获取配置 |

## 5. Server Architecture Diagram
```mermaid
graph TB
    Controller[API Controllers] --&gt; Service[Business Services]
    Service --&gt; Storage[File Storage]
    Service --&gt; AI[AI Service Wrappers]
    AI --&gt; External[External APIs]
```

## 6. Data Model
不使用数据库，使用本地文件系统JSON存储。

### 6.1 Project File Structure
```
/workspace/storage/
├── projects/
│   ├── {project-id}.json
│   └── ...
├── config.json
└── assets/
    ├── {project-id}/
    │   ├── images/
    │   └── videos/
    └── ...
```
