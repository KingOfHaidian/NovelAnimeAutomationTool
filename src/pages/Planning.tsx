import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Plus, Edit2, Sparkles } from 'lucide-react';
import { useAppStore } from '../store';
import { Season } from '../../shared/types';
import { v4 as uuidv4 } from 'uuid';

const Planning = () => {
  const navigate = useNavigate();
  const { currentProject, updateSeasons, setCurrentStep } = useAppStore();
  const [isGenerating, setIsGenerating] = useState(false);
  const [editingSeason, setEditingSeason] = useState<Season | null>(null);

  const generateSeasons = async () => {
    if (!currentProject) return;
    setIsGenerating(true);
    try {
      const res = await fetch('/api/planning/season', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: currentProject.novelContent })
      });
      const seasons = await res.json();
      updateSeasons(seasons);
    } catch (error) {
      console.error('生成失败', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const generateEpisodes = async (seasonIndex: number) => {
    if (!currentProject) return;
    const res = await fetch('/api/planning/episode', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    const episodes = await res.json();
    const seasons = [...currentProject.seasons];
    seasons[seasonIndex] = { ...seasons[seasonIndex], episodes };
    updateSeasons(seasons);
  };

  const addSeason = () => {
    const newSeason: Season = {
      id: uuidv4(),
      number: (currentProject?.seasons.length || 0) + 1,
      title: '新季',
      summary: '',
      description: '',
      episodes: []
    };
    updateSeasons([...(currentProject?.seasons || []), newSeason]);
  };

  const saveSeason = () => {
    if (!editingSeason || !currentProject) return;
    const seasons = currentProject.seasons.map(s => s.id === editingSeason.id ? editingSeason : s);
    updateSeasons(seasons);
    setEditingSeason(null);
  };

  const goNext = () => {
    if (currentProject) {
      fetch(`/api/projects/${currentProject.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currentProject)
      });
    }
    setCurrentStep(2);
    navigate('/script');
  };

  return (
    <div className="min-h-screen bg-slate-950 pl-64 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">篇章与集数策划</h1>
            <p className="text-slate-400">规划季数和集数，控制内容产出节奏</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={addSeason}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              添加季
            </button>
            <button
              onClick={generateSeasons}
              disabled={isGenerating}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              {isGenerating ? '生成中...' : '自动策划'}
            </button>
          </div>
        </div>

        <div className="space-y-6">
          {currentProject?.seasons.map((season, seasonIndex) => {
            if (editingSeason?.id === season.id) {
              return (
                <div key={season.id} className="bg-slate-900 border border-slate-700 rounded-2xl p-6">
                  <input
                    value={editingSeason.title}
                    onChange={(e) => setEditingSeason({ ...editingSeason, title: e.target.value })}
                    className="w-full bg-slate-800 text-white rounded-lg px-4 py-2 mb-3 text-lg font-semibold"
                  />
                  <textarea
                    value={editingSeason.description}
                    onChange={(e) => setEditingSeason({ ...editingSeason, description: e.target.value })}
                    className="w-full bg-slate-800 text-white rounded-lg px-4 py-2 mb-3"
                    placeholder="描述"
                    rows={2}
                  />
                  <div className="flex gap-2">
                    <button onClick={saveSeason} className="px-4 py-2 bg-indigo-600 text-white rounded-lg">保存</button>
                    <button onClick={() => setEditingSeason(null)} className="px-4 py-2 bg-slate-700 text-white rounded-lg">取消</button>
                  </div>
                </div>
              );
            }
            return (
              <div key={season.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="p-6 bg-gradient-to-r from-slate-800 to-slate-900 border-b border-slate-800">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="bg-indigo-600 p-3 rounded-xl">
                        <Calendar className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-white">{season.title}</h2>
                        <p className="text-slate-400 text-sm">{season.episodes.length} 集</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => generateEpisodes(seasonIndex)} className="px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm">
                        生成集数
                      </button>
                      <button onClick={() => setEditingSeason(season)} className="p-2 text-slate-400 hover:text-white">
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {season.description && <p className="text-slate-400 mt-3">{season.description}</p>}
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {season.episodes.map(ep => (
                      <div key={ep.id} className="bg-slate-800 rounded-lg p-4 text-center">
                        <p className="text-xs text-slate-400 mb-1">第 {ep.number} 集</p>
                        <p className="text-sm text-white font-medium line-clamp-1">{ep.title}</p>
                      </div>
                    ))}
                    {season.episodes.length === 0 && (
                      <p className="col-span-full text-center text-slate-500 py-8">暂无集数，点击生成集数开始</p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {(!currentProject?.seasons || currentProject.seasons.length === 0) && (
            <div className="text-center py-20">
              <Calendar className="w-16 h-16 text-slate-700 mx-auto mb-4" />
              <p className="text-slate-400 mb-4">点击自动策划或添加季开始规划</p>
            </div>
          )}
        </div>

        <div className="flex justify-between mt-8">
          <button onClick={() => navigate('/')} className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-semibold">
            上一步
          </button>
          <button
            onClick={goNext}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-amber-600 hover:from-indigo-700 hover:to-amber-700 text-white rounded-xl font-semibold shadow-lg transition-all"
          >
            下一步：脚本撰写
            <span>→</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Planning;
