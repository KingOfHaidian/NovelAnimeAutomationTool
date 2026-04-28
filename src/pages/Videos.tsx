import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Video as VideoIcon, RefreshCw, Sparkles, Music } from 'lucide-react';
import { useAppStore } from '../store';
import { v4 as uuidv4 } from 'uuid';

const Videos = () => {
  const navigate = useNavigate();
  const { currentProject, updateProject, setCurrentStep } = useAppStore();
  const [selectedEpisode, setSelectedEpisode] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const allEpisodes = currentProject?.seasons.flatMap(s =>
    s.episodes.map(e => ({ ...e, seasonTitle: s.title }))
  ) || [];

  const generateVideos = async () => {
    if (!selectedEpisode || !currentProject) return;
    setIsGenerating(true);
    try {
      const res = await fetch('/api/videos/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();

      const updated = { ...currentProject };
      for (const season of updated.seasons) {
        const ep = season.episodes.find(e => e.id === selectedEpisode.id);
        if (ep) {
          ep.videos = data.videos.map((vid: any, idx: number) => ({
            ...vid,
            id: uuidv4(),
            imageId: ep.images?.[idx]?.id,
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

  const editVideo = async () => {
    setIsEditing(true);
    try {
      await fetch('/api/videos/edit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
    } catch (error) {
      console.error('剪辑失败', error);
    } finally {
      setIsEditing(false);
    }
  };

  const goNext = () => {
    if (currentProject) {
      fetch(`/api/projects/${currentProject.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currentProject)
      });
    }
    setCurrentStep(5);
    navigate('/export');
  };

  return (
    <div className="min-h-screen bg-slate-950 pl-64 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">视频制作</h1>
          <p className="text-slate-400">将图片转化为视频并添加音效</p>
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
                  {ep.videos?.length > 0 && (
                    <span className="text-xs text-green-400 mt-1 inline-block">{ep.videos.length} 个视频</span>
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
                  <div className="flex gap-3">
                    <button
                      onClick={editVideo}
                      disabled={isEditing}
                      className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors"
                    >
                      <Music className="w-4 h-4" />
                      {isEditing ? '剪辑中...' : '添加音效'}
                    </button>
                    <button
                      onClick={generateVideos}
                      disabled={isGenerating}
                      className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
                    >
                      <Sparkles className="w-4 h-4" />
                      {isGenerating ? '生成中...' : '生成视频'}
                    </button>
                  </div>
                </div>

                {selectedEpisode.videos?.length > 0 ? (
                  <div className="grid grid-cols-2 gap-4">
                    {selectedEpisode.videos.map((vid: any, idx: number) => (
                      <div key={vid.id || idx} className="bg-slate-800 rounded-xl overflow-hidden">
                        <div className="aspect-video bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center">
                          <VideoIcon className="w-12 h-12 text-slate-600" />
                        </div>
                        <div className="p-4">
                          <p className="text-sm text-slate-400 mb-2">视频 {idx + 1}</p>
                          <button className="flex items-center gap-2 text-xs text-indigo-400 hover:text-indigo-300">
                            <RefreshCw className="w-3 h-3" />
                            重新生成
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <VideoIcon className="w-16 h-16 text-slate-700 mx-auto mb-4" />
                    <p className="text-slate-400">点击生成视频开始创作</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
                <VideoIcon className="w-16 h-16 text-slate-700 mx-auto mb-4" />
                <p className="text-slate-400">从左侧选择一集开始</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-between mt-8">
          <button onClick={() => navigate('/images')} className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-semibold">
            上一步
          </button>
          <button
            onClick={goNext}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-amber-600 hover:from-indigo-700 hover:to-amber-700 text-white rounded-xl font-semibold shadow-lg transition-all"
          >
            下一步：导出
            <span>→</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Videos;
