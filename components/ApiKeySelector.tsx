import React, { useState, useEffect } from 'react';
import { Key, CheckCircle, ExternalLink } from 'lucide-react';

interface ApiKeySelectorProps {
  onKeySelected: () => void;
}

export const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onKeySelected }) => {
  const [hasKey, setHasKey] = useState(false);
  const [loading, setLoading] = useState(true);

  const checkKey = async () => {
    try {
      if (window.aistudio && window.aistudio.hasSelectedApiKey) {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasKey(selected);
        if (selected) {
          onKeySelected();
        }
      }
    } catch (e) {
      console.error("Error checking API key", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkKey();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectKey = async () => {
    try {
      if (window.aistudio && window.aistudio.openSelectKey) {
        await window.aistudio.openSelectKey();
        // Assume success after dialog interaction to avoid race conditions
        setHasKey(true);
        onKeySelected();
      } else {
        alert("AI Studio environment not detected.");
      }
    } catch (e) {
      console.error("Error opening key selector", e);
    }
  };

  if (loading) return null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-lg mb-8">
      <div className="flex items-center gap-3 mb-4 sm:mb-0">
        <div className={`p-2 rounded-full ${hasKey ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'}`}>
          {hasKey ? <CheckCircle size={20} /> : <Key size={20} />}
        </div>
        <div>
          <h3 className="font-semibold text-white">Google Cloud API Key</h3>
          <p className="text-sm text-slate-400">
            {hasKey 
              ? "Key selected and ready for Veo." 
              : "Required for video generation costs."}
            <a 
              href="https://ai.google.dev/gemini-api/docs/billing" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center ml-2 text-blue-400 hover:text-blue-300 underline text-xs"
            >
              Billing Info <ExternalLink size={10} className="ml-1" />
            </a>
          </p>
        </div>
      </div>
      
      <button
        onClick={handleSelectKey}
        className={`px-5 py-2.5 rounded-lg font-medium transition-all ${
          hasKey 
            ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' 
            : 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-900/20'
        }`}
      >
        {hasKey ? 'Change Key' : 'Select API Key'}
      </button>
    </div>
  );
};