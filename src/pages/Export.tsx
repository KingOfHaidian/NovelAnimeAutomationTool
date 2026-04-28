import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Sparkles, Share2, FileText } from 'lucide-react';
import { useAppStore } from '../store';

const Export = () => {
  const navigate = useNavigate();
  const { currentProject, setCurrentStep } = useAppStore();
  const [isGeneratingCopy, setIsGeneratingCopy] = useState(false);
  const [promoCopy, setPromoCopy] = useState('');

  const generatePromoCopy = async () => {
    setIsGeneratingCopy(true);
    try {
      const res = await fetch('/api/export/promo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: currentProject?.id })
      });
      const data = await res.json();
      setPromoCopy(data.promoCopy);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingCopy(false);
    }
  };

  const exportProject = async () => {
    try {
      const res = await fetch(`/api/export/${currentProject?.id}`, {
        method: 'POST'
      });
      const data = await res.json();
      window.open(data.downloadUrl, '_blank');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 pl-64 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">导出与发布</h1>
          <p className="text-slate-400">完成您的项目并导出所有内容</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-purple-600/20 rounded-lg">
                <Sparkles className="w-5 h-5 text-purple-400" />
              </div>
              <h3 className="text-xl font-bold text-white">生成宣发文案</h3>
            </div>
            
            <p className="text-slate-400 mb-4">AI自动生成推广文案，用于社交媒体和平台宣传</p>
            
            <button onClick={generatePromoCopy} disabled={isGeneratingCopy} className="flex items-center gap-2 w-full px-4 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors justify-center">
              <Sparkles className="w-4 h-4" />
              {isGeneratingCopy ? '生成中...' : '生成文案'}
            </button>

            {promoCopy && (
              <div className="mt-4 p-4 bg-slate-800 rounded-xl">
                <p className="text-slate-300 text-sm">{promoCopy}</p>
                <button className="mt-3 text-purple-400 hover:text-purple-300 text-sm flex items-center gap-1">
                  <Share2 className="w-4 h-4" />
                  复制文案
                </button>
              </div>
            )}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-green-600/20 rounded-lg">
                <Download className="w-5 h-5 text-green-400" />
              </div>
              <h3 className="text-xl font-bold text-white">导出项目</h3>
            </div>
            
            <p className="text-slate-400 mb-4">下载所有内容，包括视频、图片、脚本等</p>
            
            <button onClick={exportProject} className="flex items-center gap-2 w-full px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-colors justify-center">
              <Download className="w-4 h-4" />
              开始导出
            </button>
          </div>
        </div>

        {currentProject && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-600/20 rounded-lg">
                <FileText className="w-5 h-5 text-blue-400" />
              </div>
              <h3 className="text-xl font-bold text-white">项目概览</h3>
            </div>
            
            <div className="grid md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-slate-800 rounded-xl">
                <p className="text-2xl font-bold text-white">{currentProject.seasons?.length}</p>
                <p className="text-slate-400 text-sm">季数</p>
              </div>
              <div className="text-center p-4 bg-slate-800 rounded-xl">
                <p className="text-2xl font-bold text-white">{currentProject.seasons?.reduce((a,s) => a + (s.episodes?.length || 0), 0)}</p>
                <p className="text-slate-400 text-sm">集数</p>
              </div>
              <div className="text-center p-4 bg-slate-800 rounded-xl">
                <p className="text-2xl font-bold text-white">{currentProject.seasons?.reduce((a,s) => a + (s.episodes?.reduce((b,e) => b + (e.images?.length ||0),0)||0),0)}</p>
                <p className="text-slate-400 text-sm">图片</p>
              </div>
              <div className="text-center p-4 bg-slate-800 rounded-xl">
                <p className="text-2xl font-bold text-white">{currentProject.seasons?.reduce((a,s) => a + (s.episodes?.reduce((b,e) => b + (e.videos?.length ||0),0)||0),0)}</p>
                <p className="text-slate-400 text-sm">视频</p>
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-between mt-8">
          <button onClick={() => { setCurrentStep(5); navigate('/videos'); }} className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-semibold">
            上一步
          </button>
          <button onClick={() => navigate('/')} className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-amber-600 hover:from-indigo-700 hover:to-amber-700 text-white rounded-xl font-semibold shadow-lg transition-all">
            回到首页
          </button>
        </div>
      </div>
    </div>
  );
};

export default Export;
