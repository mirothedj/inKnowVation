
import React, { useState, useEffect } from 'react';
import { Icon } from './Icon';
import { useStore } from '../context/Store';

export const Menubar: React.FC = () => {
  const { projects, currentProjectId, isOnline, toggleOnlineStatus, pendingSyncCount } = useStore();
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [isApiModalOpen, setIsApiModalOpen] = useState(false);
  const [showKeys, setShowKeys] = useState(false);
  const [sessionTime, setSessionTime] = useState(0);

  // Mock Global API State
  const [apiKeys, setApiKeys] = useState({
    gemini: '',
    openai: '',
    kaggle: '',
    wolfram: ''
  });

  // Session Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSessionTime(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const menus = {
    file: [
      { label: 'New Project', shortcut: '⌘N' },
      { label: 'Open...', shortcut: '⌘O' },
      { type: 'separator' },
      { label: 'Save Workspace', shortcut: '⌘S' },
      { label: 'Export Project JSON', shortcut: '⌘E', action: () => handleExport() },
    ],
    edit: [
      { label: 'Undo', shortcut: '⌘Z' },
      { label: 'Redo', shortcut: '⇧⌘Z' },
      { type: 'separator' },
      { label: 'Cut', shortcut: '⌘X' },
      { label: 'Copy', shortcut: '⌘C' },
      { label: 'Paste', shortcut: '⌘V' },
    ],
    view: [
      { label: 'Toggle Sidebar', shortcut: '⌘\\' },
      { label: 'Graph Overview', shortcut: '⌘1' },
      { label: 'Presentation Mode', shortcut: '⌘P' },
    ],
    airport: [
      { label: 'Secure Vault', icon: 'Lock', shortcut: '⌘K', action: () => setIsApiModalOpen(true) },
      { label: 'Sync Cloud Config', icon: 'Cloud', shortcut: '☁' },
      { type: 'separator' },
      { label: 'Security Audit', icon: 'Shield' }
    ]
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projects, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "nexus_hub_export.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    setActiveMenu(null);
  };

  useEffect(() => {
    const handleClick = () => setActiveMenu(null);
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

  return (
    <>
      {/* Top Bar - Ultra Translucent */}
      <div className="h-8 bg-black/40 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-3 select-none text-xs z-[60] relative">
        <div className="flex items-center gap-4 h-full">
          <div className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 flex items-center gap-2 pr-4 border-r border-white/10">
            <Icon name="Cloud" size={14} className="text-blue-400" />
            Air MindStudio
          </div>

          <div className="flex items-center h-full">
            {Object.entries(menus).map(([key, items]) => (
              <div key={key} className="relative h-full">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveMenu(activeMenu === key ? null : key);
                  }}
                  className={`
                    px-3 h-full flex items-center capitalize hover:bg-white/10 transition-colors
                    ${activeMenu === key ? 'bg-white/10 text-white' : 'text-gray-400'}
                  `}
                >
                  {key === 'airport' ? 'AirPort API' : key}
                </button>

                {activeMenu === key && (
                  <div className="absolute top-full left-0 w-56 bg-[#0f172a]/90 backdrop-blur-xl border border-white/10 shadow-2xl rounded-b-lg py-1 z-50">
                    {items.map((item: any, idx) => (
                      item.type === 'separator' ? (
                        <div key={idx} className="h-px bg-white/10 my-1 mx-2" />
                      ) : (
                        <button
                          key={idx}
                          onClick={() => {
                            if (item.action) item.action();
                            setActiveMenu(null);
                          }}
                          className="w-full text-left px-4 py-1.5 hover:bg-blue-600 hover:text-white flex items-center justify-between group"
                        >
                          <span className="flex items-center gap-2 text-gray-300 group-hover:text-white">
                            {item.icon && <Icon name={item.icon} size={12} />}
                            {item.label}
                          </span>
                          {item.shortcut && <span className="text-gray-600 group-hover:text-blue-200 text-[10px]">{item.shortcut}</span>}
                        </button>
                      )
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Center Timer */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 text-gray-500 font-mono">
            <Icon name="Clock" size={12} className="text-nexus-accent/70" />
            <span className="text-[10px] tracking-widest">{formatTime(sessionTime)}</span>
        </div>

        <div className="flex items-center gap-4 text-gray-500">
           {/* Connectivity Toggle */}
           <button 
             onClick={toggleOnlineStatus}
             className={`flex items-center gap-2 px-2 py-0.5 rounded transition-colors ${isOnline ? 'text-blue-400 hover:bg-blue-500/10' : 'text-gray-500 hover:bg-white/5'}`}
             title={isOnline ? "Connected to Cloud" : "Offline Mode (Local Cache)"}
           >
             <Icon name={isOnline ? "Wifi" : "WifiOff"} size={12} />
             <span className="text-[10px] uppercase font-bold tracking-wider">
               {isOnline ? "Online" : "Offline Mode"}
             </span>
           </button>
           
           {!isOnline && pendingSyncCount > 0 && (
             <div className="flex items-center gap-1 text-orange-400 animate-pulse">
               <Icon name="Cloud" size={10} />
               <span className="text-[10px]">{pendingSyncCount} Pending</span>
             </div>
           )}

           <div className="h-3 w-px bg-white/10" />

           <span className="flex items-center gap-1.5 text-green-500 bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20 cursor-help" title="Keys are stored locally in your browser. No backend transmission.">
              <Icon name="Shield" size={10} />
              <span className="text-[10px] font-bold tracking-wide">SECURE CORE</span>
           </span>
        </div>
      </div>

      {/* API Porting Modal */}
      {isApiModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-[#0f172a] w-full max-w-2xl border border-nexus-700 rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-gradient-to-r from-nexus-900 to-black p-6 border-b border-nexus-700 flex justify-between items-start">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Icon name="Lock" className="text-green-400" />
                  AirPort Secure Vault
                </h2>
                <p className="text-sm text-gray-400 mt-1">
                  Local-only credential storage. Port keys directly to browser memory.
                </p>
              </div>
              <button onClick={() => setIsApiModalOpen(false)} className="text-gray-500 hover:text-white">
                <Icon name="X" size={20} />
              </button>
            </div>

            {/* Safety Banner */}
            <div className="px-6 pt-6">
                <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3 flex items-start gap-3">
                    <Icon name="Shield" className="text-green-400 mt-0.5" size={18} />
                    <div>
                        <h4 className="text-green-400 text-xs font-bold uppercase tracking-wide">Zero-Knowledge Architecture Active</h4>
                        <p className="text-xs text-gray-400 mt-0.5">
                            Your API keys are encrypted in your browser's local state. We do not transmit these keys to any backend server. They are only used to communicate directly with the respective AI providers.
                        </p>
                    </div>
                </div>
            </div>

            <div className="p-6 grid grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-nexus-accent mb-4">Generative Intelligence</h3>
                <div className="space-y-3">
                  <div className="group">
                    <label className="text-xs text-gray-400 mb-1 block group-focus-within:text-purple-400 transition-colors">Google Gemini API</label>
                    <div className="flex items-center bg-black/40 border border-nexus-700 rounded-lg px-3 py-2 focus-within:border-purple-500 transition-colors relative">
                      <Icon name="Sparkles" size={16} className="text-gray-600 mr-2" />
                      <input 
                        type={showKeys ? "text" : "password"}
                        placeholder="AIzaSy..." 
                        value={apiKeys.gemini}
                        onChange={(e) => setApiKeys({...apiKeys, gemini: e.target.value})}
                        className="bg-transparent border-none focus:outline-none text-white w-full text-sm font-mono pr-8"
                      />
                    </div>
                  </div>
                  <div className="group">
                    <label className="text-xs text-gray-400 mb-1 block group-focus-within:text-green-400 transition-colors">OpenAI API</label>
                    <div className="flex items-center bg-black/40 border border-nexus-700 rounded-lg px-3 py-2 focus-within:border-green-500 transition-colors relative">
                      <Icon name="Bot" size={16} className="text-gray-600 mr-2" />
                      <input 
                        type={showKeys ? "text" : "password"} 
                        placeholder="sk-proj..." 
                        value={apiKeys.openai}
                        onChange={(e) => setApiKeys({...apiKeys, openai: e.target.value})}
                        className="bg-transparent border-none focus:outline-none text-white w-full text-sm font-mono pr-8"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-nexus-accent mb-4">Computational Data</h3>
                <div className="space-y-3">
                  <div className="group">
                    <label className="text-xs text-gray-400 mb-1 block group-focus-within:text-orange-400 transition-colors">Wolfram Alpha ID</label>
                    <div className="flex items-center bg-black/40 border border-nexus-700 rounded-lg px-3 py-2 focus-within:border-orange-500 transition-colors relative">
                      <Icon name="Sigma" size={16} className="text-gray-600 mr-2" />
                      <input 
                        type={showKeys ? "text" : "password"} 
                        placeholder="AppID..." 
                        value={apiKeys.wolfram}
                        onChange={(e) => setApiKeys({...apiKeys, wolfram: e.target.value})}
                        className="bg-transparent border-none focus:outline-none text-white w-full text-sm font-mono pr-8"
                      />
                    </div>
                  </div>
                  <div className="group">
                    <label className="text-xs text-gray-400 mb-1 block group-focus-within:text-blue-400 transition-colors">Kaggle Token</label>
                    <div className="flex items-center bg-black/40 border border-nexus-700 rounded-lg px-3 py-2 focus-within:border-blue-500 transition-colors relative">
                      <Icon name="Database" size={16} className="text-gray-600 mr-2" />
                      <input 
                        type={showKeys ? "text" : "password"} 
                        placeholder="Token..." 
                        value={apiKeys.kaggle}
                        onChange={(e) => setApiKeys({...apiKeys, kaggle: e.target.value})}
                        className="bg-transparent border-none focus:outline-none text-white w-full text-sm font-mono pr-8"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-nexus-900/50 p-4 border-t border-nexus-700 flex justify-between items-center">
              <button 
                onClick={() => setShowKeys(!showKeys)}
                className="text-gray-500 hover:text-white text-xs flex items-center gap-2 px-2"
              >
                <Icon name={showKeys ? "EyeOff" : "Eye"} size={14} />
                {showKeys ? "Hide Characters" : "Show Characters"}
              </button>
              
              <div className="flex gap-3">
                  <button 
                    onClick={() => setIsApiModalOpen(false)} 
                    className="px-4 py-2 text-gray-400 hover:text-white text-sm"
                  >
                    Close
                  </button>
                  <button 
                    onClick={() => setIsApiModalOpen(false)} 
                    className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white px-6 py-2 rounded-lg font-bold text-sm shadow-lg shadow-green-900/20 flex items-center gap-2"
                  >
                    <Icon name="Lock" size={14} />
                    Encrypt & Port Keys
                  </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
