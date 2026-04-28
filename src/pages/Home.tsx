import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Plus, Trash2, Edit, Users, MapPin, Building, Box, Sparkles } from 'lucide-react';
import { useAppStore } from '../store';
import { KnowledgeCard } from '../../shared/types';
import { v4 as uuidv4 } from 'uuid';

const Home = () => {
  const navigate = useNavigate();
  const { currentProject, setCurrentProject, updateProject, updateKnowledgeCards, setCurrentStep } = useAppStore();
  const [isUploading, setIsUploading] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [editingCard, setEditingCard] = useState<KnowledgeCard | null>(null);

  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();

      if (res.ok) {
        const projectName = file.name.replace(/\.(txt|docx)$/, '');
        if (!currentProject) {
          const newProject = await (await fetch('/api/projects', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: projectName })
          })).json();
          setCurrentProject(newProject);
          updateProject({ name: projectName, novelContent: data.content });
        } else {
          updateProject({ novelContent: data.content });
        }
      }
    } catch (error) {
      console.error('上传失败', error);
    } finally {
      setIsUploading(false);
    }
  }, [currentProject, setCurrentProject, updateProject]);

  const extractKnowledgeCards = async () => {
    if (!currentProject) return;
    setIsExtracting(true);
    try {
      const res = await fetch('/api/knowledge/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: currentProject.novelContent })
      });
      const cards = await res.json();
      updateKnowledgeCards(cards);
    } catch (error) {
      console.error('提取失败', error);
    } finally {
      setIsExtracting(false);
    }
  };

  const addCard = () => {
    const newCard: KnowledgeCard = {
      id: uuidv4(),
      type: 'character',
      name: '新角色',
      description: '',
      attributes: {}
    };
    updateKnowledgeCards([...(currentProject?.knowledgeCards || []), newCard]);
    setEditingCard(newCard);
  };

  const saveCard = () => {
    if (!editingCard || !currentProject) return;
    const cards = currentProject.knowledgeCards.map(c => c.id === editingCard.id ? editingCard : c);
    updateKnowledgeCards(cards);
    setEditingCard(null);
  };

  const deleteCard = (id: string) => {
    if (!currentProject) return;
    updateKnowledgeCards(currentProject.knowledgeCards.filter(c => c.id !== id));
  };

  const goNext = () => {
    if (currentProject) {
      fetch(`/api/projects/${currentProject.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currentProject)
      });
    }
    setCurrentStep(1);
    navigate('/planning');
  };

  const getCardIcon = (type: string) => {
    switch (type) {
      case 'character': return Users;
      case 'location': return MapPin;
      case 'organization': return Building;
      default: return Box;
    }
  };

  const getCardColor = (type: string) => {
    switch (type) {
      case 'character': return 'bg-blue-500';
      case 'location': return 'bg-green-500';
      case 'organization': return 'bg-purple-500';
      default: return 'bg-amber-500';
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 pl-64 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">文件上传与知识卡</h1>
          <p className="text-slate-400">上传小说文件，自动提取角色、场景等元素</p>
        </div>

        <div className="mb-8">
          {!currentProject?.novelContent ? (
            <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-slate-700 rounded-2xl cursor-pointer bg-slate-900 hover:border-indigo-500 hover:bg-slate-800 transition-all">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-12 h-12 mb-4 text-indigo-400" />
                <p className="mb-2 text-sm text-slate-300"><span className="font-semibold">点击上传</span> 或拖拽文件</p>
                <p className="text-xs text-slate-500">支持 TXT 和 DOCX</p>
              </div>
              <input type="file" className="hidden" accept=".txt,.docx" onChange={handleFileUpload} disabled={isUploading} />
              {isUploading && <span className="text-indigo-400 mt-2">上传中...</span>}
            </label>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">{currentProject.name}</h3>
                <button
                  onClick={extractKnowledgeCards}
                  disabled={isExtracting}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  {isExtracting ? '提取中...' : '提取知识卡'}
                </button>
              </div>
              <div className="text-slate-400 text-sm max-h-32 overflow-y-auto">
                {currentProject.novelContent.slice(0, 500)}...
              </div>
            </div>
          )}
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white">知识卡</h2>
            <button
              onClick={addCard}
              className="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              添加
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {currentProject?.knowledgeCards.map(card => {
              const Icon = getCardIcon(card.type);
              if (editingCard?.id === card.id) {
                return (
                  <div key={card.id} className="bg-slate-900 border border-slate-700 rounded-xl p-5">
                    <select
                      value={editingCard.type}
                      onChange={(e) => setEditingCard({ ...editingCard, type: e.target.value as any })}
                      className="w-full bg-slate-800 text-white rounded-lg px-3 py-2 mb-3"
                    >
                      <option value="character">角色</option>
                      <option value="location">地点</option>
                      <option value="organization">组织</option>
                      <option value="item">物品</option>
                    </select>
                    <input
                      value={editingCard.name}
                      onChange={(e) => setEditingCard({ ...editingCard, name: e.target.value })}
                      className="w-full bg-slate-800 text-white rounded-lg px-3 py-2 mb-3"
                      placeholder="名称"
                    />
                    <textarea
                      value={editingCard.description}
                      onChange={(e) => setEditingCard({ ...editingCard, description: e.target.value })}
                      className="w-full bg-slate-800 text-white rounded-lg px-3 py-2 mb-3"
                      placeholder="描述"
                      rows={3}
                    />
                    <div className="flex gap-2">
                      <button onClick={saveCard} className="flex-1 px-3 py-2 bg-indigo-600 text-white rounded-lg">保存</button>
                      <button onClick={() => setEditingCard(null)} className="px-3 py-2 bg-slate-700 text-white rounded-lg">取消</button>
                    </div>
                  </div>
                );
              }
              return (
                <div key={card.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div className={`${getCardColor(card.type)} p-2 rounded-lg`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => setEditingCard(card)} className="p-1.5 text-slate-400 hover:text-white">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => deleteCard(card.id)} className="p-1.5 text-slate-400 hover:text-red-500">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{card.name}</h3>
                  <p className="text-sm text-slate-400 line-clamp-3">{card.description || '暂无描述'}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={goNext}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-amber-600 hover:from-indigo-700 hover:to-amber-700 text-white rounded-xl font-semibold shadow-lg transition-all"
          >
            下一步：篇章策划
            <span>→</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Home;
