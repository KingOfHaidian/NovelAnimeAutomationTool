import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Planning from './pages/Planning';
import Script from './pages/Script';
import Images from './pages/Images';
import Videos from './pages/Videos';
import Export from './pages/Export';
import Config from './pages/Config';
import { useAppStore } from './store';
import { useEffect } from 'react';

function App() {
  const { setConfig, setProjects } = useAppStore();

  useEffect(() => {
    const init = async () => {
      try {
        const configRes = await fetch('/api/config');
        const configData = await configRes.json();
        setConfig(configData);

        const projectsRes = await fetch('/api/projects');
        const projectsData = await projectsRes.json();
        setProjects(projectsData);
      } catch (e) {
        console.error('Failed to load initial data:', e);
      }
    };
    init();
  }, [setConfig, setProjects]);

  return (
    <Router>
      <div className="min-h-screen bg-slate-950">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/planning" element={<Planning />} />
            <Route path="/script" element={<Script />} />
            <Route path="/images" element={<Images />} />
            <Route path="/videos" element={<Videos />} />
            <Route path="/export" element={<Export />} />
            <Route path="/config" element={<Config />} />
          </Routes>
        </main>
      </div>
      <Toaster theme="dark" />
    </Router>
  );
}

export default App;
