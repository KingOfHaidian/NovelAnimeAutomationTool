import { useState, useEffect } from 'react';
import { Settings, Eye, EyeOff } from 'lucide-react';
import { useAppStore } from '../store';
import type { Config } from '../../shared/types';

const ConfigPage = () => {
  const { config, setConfig } = useAppStore();
  const [localConfig, setLocalConfig] = useState<Config>(config);
  const [showApiKey, setShowApiKey] = useState<{ [key: string]: boolean }>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadConfig = async () => {
      const res = await fetch('/api/config');
      const data = await res.json();
      setLocalConfig(data);
    };
    loadConfig();
  }, []);

  const saveConfig = async () => {
    setIsSaving(true);
    try {
      const res = await fetch('/api/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(localConfig)
      });
      const data = await res.json();
      setConfig(data);
    } finally {
      setIsSaving(false);
    }
  };

  const updateModel = (modelType: 'textModel' | 'imageModel' | 'videoModel', field: keyof Config['textModel'], value: string) => {
    setLocalConfig(prev => ({
      ...prev,
      [modelType]: {
        ...prev[modelType],
        [field]: value
      }
    }));
  };

  return (
    <div className="min-h-screen bg-slate-950 pl-64 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">配置管理</h1>
          <p className="text-slate-400">配置您的AI模型API</p>
        </div>

        <div className="grid gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-600/20 rounded-lg">
                <Settings className="w-5 h-5 text-blue-400" />
              </div>
              <h3 className="text-xl font-bold text-white">文案大模型</h3>
            </div>
            
            <div className="grid gap-4">
              <div>
                <label className="text-sm font-medium text-slate-300 mb-2 block">API地址</label>
                <input
                  type="text"
                  value={localConfig.textModel.baseUrl}
                  onChange={(e) => updateModel('textModel', 'baseUrl', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-300 mb-2 block">API密钥</label>
                <div className="relative">
                  <input
                    type={showApiKey.text ? 'text' : 'password'}
                    value={localConfig.textModel.apiKey}
                    onChange={(e) => updateModel('textModel', 'apiKey', e.target.value)}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                  <button
                    onClick={() => setShowApiKey({ ...showApiKey, text: !showApiKey.text })}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300"
                  >
                    {showApiKey.text ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-300 mb-2 block">模型</label>
                <input
                  type="text"
                  value={localConfig.textModel.model}
                  onChange={(e) => updateModel('textModel', 'model', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-purple-600/20 rounded-lg">
                <Settings className="w-5 h-5 text-purple-400" />
              </div>
              <h3 className="text-xl font-bold text-white">图片生成大模型</h3>
            </div>
            
            <div className="grid gap-4">
              <div>
                <label className="text-sm font-medium text-slate-300 mb-2 block">API地址</label>
                <input
                  type="text"
                  value={localConfig.imageModel.baseUrl}
                  onChange={(e) => updateModel('imageModel', 'baseUrl', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-300 mb-2 block">API密钥</label>
                <div className="relative">
                  <input
                    type={showApiKey.image ? 'text' : 'password'}
                    value={localConfig.imageModel.apiKey}
                    onChange={(e) => updateModel('imageModel', 'apiKey', e.target.value)}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                  />
                  <button
                    onClick={() => setShowApiKey({ ...showApiKey, image: !showApiKey.image })}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300"
                  >
                    {showApiKey.image ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-300 mb-2 block">模型</label>
                <input
                  type="text"
                  value={localConfig.imageModel.model}
                  onChange={(e) => updateModel('imageModel', 'model', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-amber-600/20 rounded-lg">
                <Settings className="w-5 h-5 text-amber-400" />
              </div>
              <h3 className="text-xl font-bold text-white">视频生成大模型</h3>
            </div>
            
            <div className="grid gap-4">
              <div>
                <label className="text-sm font-medium text-slate-300 mb-2 block">API地址</label>
                <input
                  type="text"
                  value={localConfig.videoModel.baseUrl}
                  onChange={(e) => updateModel('videoModel', 'baseUrl', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-300 mb-2 block">API密钥</label>
                <div className="relative">
                  <input
                    type={showApiKey.video ? 'text' : 'password'}
                    value={localConfig.videoModel.apiKey}
                    onChange={(e) => updateModel('videoModel', 'apiKey', e.target.value)}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                  <button
                    onClick={() => setShowApiKey({ ...showApiKey, video: !showApiKey.video })}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300"
                  >
                    {showApiKey.video ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-300 mb-2 block">模型</label>
                <input
                  type="text"
                  value={localConfig.videoModel.model}
                  onChange={(e) => updateModel('videoModel', 'model', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-green-600/20 rounded-lg">
                <Settings className="w-5 h-5 text-green-400" />
              </div>
              <h3 className="text-xl font-bold text-white">工作流程设置</h3>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">全自动模式</p>
                <p className="text-slate-400 text-sm">自动执行所有步骤</p>
              </div>
              <button
                onClick={() => setLocalConfig(prev => ({ ...prev, autoMode: !prev.autoMode }))}
                className={`w-12 h-6 rounded-full transition-colors ${localConfig.autoMode ? 'bg-green-600' : 'bg-slate-700'}`}
              >
                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${localConfig.autoMode ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={saveConfig}
              disabled={isSaving}
              className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-amber-600 hover:from-indigo-700 hover:to-amber-700 text-white rounded-xl font-semibold shadow-lg transition-all"
            >
              {isSaving ? '保存中...' : '保存配置'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfigPage;
