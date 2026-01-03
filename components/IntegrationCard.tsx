
import React from 'react';
import { ServiceConfig, ServiceType } from '../types';
import { Icon } from './Icon';
import { NODE_TEMPLATES } from '../constants';

interface IntegrationCardProps {
  serviceType: ServiceType;
  config: ServiceConfig;
  onToggle: (type: ServiceType, enabled: boolean) => void;
  onUpdate: (type: ServiceType, updates: Partial<ServiceConfig>) => void;
}

export const IntegrationCard: React.FC<IntegrationCardProps> = ({ serviceType, config, onToggle, onUpdate }) => {
  const template = NODE_TEMPLATES[serviceType];

  return (
    <div className={`
      relative p-4 rounded-xl border transition-all duration-200
      ${config.isEnabled 
        ? 'bg-nexus-800 border-nexus-accent/50 shadow-lg shadow-blue-900/10' 
        : 'bg-nexus-900/50 border-nexus-700 opacity-75 hover:opacity-100'}
    `}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${config.isEnabled ? 'bg-blue-500/20 text-blue-400' : 'bg-gray-800 text-gray-500'}`}>
            <Icon name={template.icon} size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-white">{template.name}</h3>
            <p className="text-xs text-gray-400">{template.description}</p>
          </div>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input 
            type="checkbox" 
            className="sr-only peer"
            checked={!!config.isEnabled}
            onChange={(e) => onToggle(serviceType, e.target.checked)}
          />
          <div className="w-11 h-6 bg-nexus-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
        </label>
      </div>

      {config.isEnabled && serviceType !== 'GEMINI' && serviceType !== 'NOTEBOOKLM' && (
        <div className="mt-4 pt-4 border-t border-nexus-700/50 space-y-3">
           <div>
             <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">API Key / Token</label>
             <input 
               type="password"
               placeholder="sk-..."
               className="w-full bg-nexus-900 border border-nexus-700 rounded px-3 py-1.5 text-sm text-white focus:border-nexus-accent focus:outline-none"
               value={config.apiKey || ''}
               onChange={(e) => onUpdate(serviceType, { apiKey: e.target.value })}
             />
           </div>
           {(serviceType === 'DATABRICKS' || serviceType === 'JUPYTER') && (
             <div>
                <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">Host URL</label>
                <input 
                  type="text"
                  placeholder="https://..."
                  className="w-full bg-nexus-900 border border-nexus-700 rounded px-3 py-1.5 text-sm text-white focus:border-nexus-accent focus:outline-none"
                  value={config.endpoint || ''}
                  onChange={(e) => onUpdate(serviceType, { endpoint: e.target.value })}
                />
             </div>
           )}
        </div>
      )}
      
      {config.isEnabled && serviceType === 'GEMINI' && (
          <div className="mt-4 pt-4 border-t border-nexus-700/50">
              <p className="text-xs text-green-400 flex items-center gap-1">
                  <Icon name="Sparkles" size={12} />
                  System Integrated (Gemini 2.5/3.0 Ready)
              </p>
          </div>
      )}
    </div>
  );
};
