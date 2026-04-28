import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Sparkles } from 'lucide-react';
import { useAppStore } from '../store';

const Script = () => {
  const navigate = useNavigate();
  const { currentProject, updateProject, setCurrentStep } = useAppStore();
  const [selectedEpisode, setSelectedEpisode] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const allEpisodes = currentProject?.seasons.flatMap(s =>
    s.episodes.map(e => ({ ...e, seasonTitle: s.title }))
  ) || [];

  const generateScript = async () => {
    if (!selectedEpisode || !currentProject) return;
    setIsGenerating(true);
    try {
      const res = await fetch('/api/script/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();

      const updated = { ...currentProject };
      for (const season of updated.seasons) {
        const ep = season.episodes.find(e => e.id === selectedEpisode.id);
        if (ep) {
          ep.script = data.script;
          break;
        }
      }
      updateProject(updated);
      setSelectedEpisode(updated.seasons.flatMap(s => s.episodes).find(e => e.id === selectedEpisode.id));
    } catch (error) {
      console.error('生成失败', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const updateScript = (script: string) => {
    if (!selectedEpisode || !currentProject) return;
    const updated = { ...currentProject };
    for (const season of updated.seasons) {
      const ep = season.episodes.find(e => e.id === selectedEpisode.id);
      if (ep) {
        ep.script = script;
        break;
      }
    }
    updateProject(updated);
  };

  const goNext = () => {
    if (currentProject) {
      fetch(`/api/projects/${currentProject.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currentProject)
      });
    }
    setCurrentStep(3);
    navigate('/images');
  };

  return (
    <div className="min-h-screen bg-slate-950 pl-64 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">脚本撰写</h1>
          <p className="text-slate-400">为每一集撰写或自动生成剧本</p>
        </div>

        <div className="flex gap-6">
          <div className="w-80 flex-shrink-0">
            <h3 className="text-lg font-semibold text-white mb-4">集数列表</h3>
            <div className="space-y-2 max-h-[calc(100vh-200px)] overflow-y-auto">
              {allEpisodes.map(ep => (
                <button
                  key={ep.id}
                  onClick={() => setSelectedEpisode(ep)}
                  className={`w-full text-left p-4 rounded-xl transition-all ${selectedEpisode?.id === ep.id ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'}`}
                >
                  <p className="text-xs text-slate-400 mb-1">{ep.seasonTitle} · 第 {ep.number} 集</p>
                  <p className="font-medium">{ep.title}</p>
                  {ep.script && (
                    <span className="text-xs text-green-400 mt-1 inline-block">✓ 已完成</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1">
            {selectedEpisode ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-2">{selectedEpisode.title}</h2>
                    <p className="text-slate-400">{selectedEpisode.seasonTitle} · 第 {selectedEpisode.number} 集</p>
                  </div>
                  <button
                    onClick={generateScript}
                    disabled={isGenerating}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
                  >
                    <Sparkles className="w-4 h-4" />
                    {isGenerating ? '生成中...' : '自动生成脚本'}
                  </button>
                </div>

                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-slate-400 mb-2">知识卡</h4>
                  <div className="flex flex-wrap gap-2">
                    {currentProject?.knowledgeCards.map(card => (
                      <span key={card.id} className="px-3 py-1 bg-slate-800 text-slate-300 rounded-full text-sm">
                        {card.name}
                      </span>
                    ))}
                  </div>
                </div>

                <textarea
                  value={selectedEpisode.script || ''}
                  onChange={(e) => updateScript(e.target.value)}
                  placeholder="在此撰写脚本内容..."
                  className="w-full h-[500px] bg-slate-800 text-white rounded-xl p-4 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
                <FileText className="w-16 h-16 text-slate-700 mx-auto mb-4" />
                <p className="text-slate-400">从左侧选择一集开始撰写</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-between mt-8">
          <button onClick={() => navigate('/planning')} className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-semibold">
            ← 上一步
          </button>
          <button
            onClick={goNext}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-amber-600 hover:from-indigo-700 hover:to-amber-700 text-white rounded-xl font-semibold shadow-lg transition-all"
          >
            下一步：图片生成
            <span>→</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Script;
