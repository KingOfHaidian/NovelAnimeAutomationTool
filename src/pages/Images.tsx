import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Image as ImageIcon, RefreshCw, Sparkles } from 'lucide-react';
import { useAppStore } from '../store';
import { v4 as uuidv4 } from 'uuid';

const Images = () => {
  const navigate = useNavigate();
  const { currentProject, updateProject, setCurrentStep } = useAppStore();
  const [selectedEpisode, setSelectedEpisode] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const allEpisodes = currentProject?.seasons.flatMap(s =>
    s.episodes.map(e => ({ ...e, seasonTitle: s.title }))
  ) || [];

  const generateImages = async () => {
    if (!selectedEpisode || !currentProject) return;
    setIsGenerating(true);
    try {
      const res = await fetch('/api/images/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: selectedEpisode.title })
      });
      const data = await res.json();

      const updated = { ...currentProject };
      for (const season of updated.seasons) {
        const ep = season.episodes.find(e => e.id === selectedEpisode.id);
        if (ep) {
          ep.images = data.images.map((img: any, idx: number) => ({
            ...img,
            id: uuidv4(),
            index: idx,
            prompt: selectedEpisode.title,
            status: 'completed'
          }));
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

  const regenerateImage = (index: number) => {
    console.log('重新生成第', index, '张图片');
  };

  const goNext = () => {
    if (currentProject) {
      fetch(`/api/projects/${currentProject.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currentProject)
      });
    }
    setCurrentStep(4);
    navigate('/videos');
  };

  return (
    <div className="min-h-screen bg-slate-950 pl-64 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">图片生成</h1>
          <p className="text-slate-400">根据脚本生成对应的插画</p>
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
                  <p className="text-xs text-slate-400 mb-1">{ep.seasonTitle} 第 {ep.number} 集</p>
                  <p className="font-medium">{ep.title}</p>
                  {ep.images?.length > 0 && (
                    <span className="text-xs text-green-400 mt-1 inline-block">{ep.images.length} 张图片</span>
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
                    <p className="text-slate-400">{selectedEpisode.seasonTitle} 第 {selectedEpisode.number} 集</p>
                  </div>
                  <button
                    onClick={generateImages}
                    disabled={isGenerating}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
                  >
                    <Sparkles className="w-4 h-4" />
                    {isGenerating ? '生成中...' : '生成图片'}
                  </button>
                </div>

                {selectedEpisode.images?.length > 0 ? (
                  <div className="grid grid-cols-2 gap-4">
                    {selectedEpisode.images.map((img: any, idx: number) => (
                      <div key={img.id || idx} className="bg-slate-800 rounded-xl overflow-hidden">
                        <div className="aspect-video bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center">
                          <ImageIcon className="w-12 h-12 text-slate-600" />
                        </div>
                        <div className="p-4">
                          <p className="text-sm text-slate-400 mb-2">图片 {idx + 1}</p>
                          <button onClick={() => regenerateImage(idx)} className="flex items-center gap-2 text-xs text-indigo-400 hover:text-indigo-300">
                            <RefreshCw className="w-3 h-3" />
                            重新生成
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <ImageIcon className="w-16 h-16 text-slate-700 mx-auto mb-4" />
                    <p className="text-slate-400">点击生成图片开始创作</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
                <ImageIcon className="w-16 h-16 text-slate-700 mx-auto mb-4" />
                <p className="text-slate-400">从左侧选择一集开始</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-between mt-8">
          <button onClick={() => navigate('/script')} className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-semibold">
            上一步
          </button>
          <button
            onClick={goNext}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-amber-600 hover:from-indigo-700 hover:to-amber-700 text-white rounded-xl font-semibold shadow-lg transition-all"
          >
            下一步：视频制作
            <span>→</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Images;
