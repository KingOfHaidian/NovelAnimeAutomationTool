import { useNavigate, useLocation } from 'react-router-dom';
import { Book, Layout, FileText, Image, Video, Settings, Download, Zap } from 'lucide-react';
import { useAppStore } from '../store';

const steps = [
  { id: 0, label: '上传与知识卡', icon: Book, path: '/' },
  { id: 1, label: '篇章策划', icon: Layout, path: '/planning' },
  { id: 2, label: '脚本撰写', icon: FileText, path: '/script' },
  { id: 3, label: '图片生成', icon: Image, path: '/images' },
  { id: 4, label: '视频制作', icon: Video, path: '/videos' },
  { id: 5, label: '导出与发布', icon: Download, path: '/export' }
];

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentStep, setCurrentStep } = useAppStore();

  return (
    <div className="fixed left-0 top-0 h-full w-64 bg-slate-900 border-r border-slate-800 flex flex-col z-50">
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-amber-600 rounded-lg flex items-center justify-center">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">小说动漫自动化工具</h1>
            <p className="text-xs text-slate-500">AI驱动的内容创作平台</p>
          </div>
        </div>
      </div>

      <div className="flex-1 p-4">
        <div className="space-y-1">
          {steps.map((step) => {
            const Icon = step.icon;
            const isActive = location.pathname === step.path;
            const isCompleted = currentStep > step.id;
            
            return (
              <button
                key={step.id}
                onClick={() => {
                  setCurrentStep(step.id);
                  navigate(step.path);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600/20 to-amber-600/20 text-white border border-indigo-500/30'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  isActive ? 'bg-indigo-600 text-white' : isCompleted ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-400'
                }`}>
                  {isCompleted ? '✓' : step.id + 1}
                </div>
                <Icon className="w-5 h-5" />
                <span className="text-sm font-medium">{step.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4 border-t border-slate-800">
        <button
          onClick={() => navigate('/config')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
            location.pathname === '/config'
              ? 'bg-gradient-to-r from-indigo-600/20 to-amber-600/20 text-white border border-indigo-500/30'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <Settings className="w-5 h-5" />
          <span className="text-sm font-medium">配置管理</span>
        </button>
      </div>
    </div>
  );
};

export default Navbar;
