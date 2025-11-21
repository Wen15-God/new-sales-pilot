import React, { useState, useRef, useEffect } from 'react';
import { AssistantTab, MessageHistory } from '../types';
import { generateSalesContent, analyzeSentiment, extractDealIntel } from '../services/geminiService';
import { Send, Copy, RefreshCw, Sparkles, PenTool, MessageCircle, FileText, X, Search, ClipboardList, Eraser, Loader2 } from 'lucide-react';

const AIAssistant: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AssistantTab>(AssistantTab.REFINE);
  
  // Inputs
  const [mainInput, setMainInput] = useState('');
  const [contextInput, setContextInput] = useState('');
  
  // Outputs
  const [output, setOutput] = useState('');
  const [sentiment, setSentiment] = useState<string | null>(null);
  const [dealIntel, setDealIntel] = useState<string | null>(null);
  
  // States
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [copied, setCopied] = useState(false);

  // Auto-resize textarea
  const mainInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (mainInputRef.current) {
      mainInputRef.current.style.height = 'auto';
      mainInputRef.current.style.height = mainInputRef.current.scrollHeight + 'px';
    }
  }, [mainInput]);

  const handleClear = () => {
    setMainInput('');
    setContextInput('');
    setOutput('');
    setSentiment(null);
    setDealIntel(null);
    // Reset height
    if (mainInputRef.current) mainInputRef.current.style.height = 'auto';
  };

  const handleGenerate = async () => {
    if (!mainInput.trim()) return;
    
    setIsGenerating(true);
    setOutput('');
    setCopied(false);
    
    try {
      await generateSalesContent(activeTab, mainInput, contextInput, (chunk) => {
        setOutput(chunk);
      });
    } catch (error) {
      console.error(error);
      setOutput("Sorry, I encountered an error. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAnalysis = async () => {
    if (!mainInput.trim()) return;
    setIsAnalyzing(true);
    setSentiment(null);
    setDealIntel(null);

    try {
      const [sentResult, intelResult] = await Promise.all([
        analyzeSentiment(mainInput),
        extractDealIntel(mainInput)
      ]);
      setSentiment(sentResult);
      setDealIntel(intelResult);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const copyToClipboard = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getTabInfo = (tab: AssistantTab) => {
    switch (tab) {
      case AssistantTab.REFINE:
        return {
          label: 'Refine Draft',
          icon: <RefreshCw className="w-4 h-4" />,
          mainPlaceholder: 'Paste your rough notes or draft here (e.g. "sorry no shipping there")...',
          contextPlaceholder: 'Optional: Add specific instructions (e.g. "Be extra apologetic")',
          mainLabel: 'Rough Draft',
          buttonText: 'Refine Draft'
        };
      case AssistantTab.CRAFT:
        return {
          label: 'Craft Response',
          icon: <MessageCircle className="w-4 h-4" />,
          mainPlaceholder: 'Paste the customer\'s message here...',
          contextPlaceholder: 'Optional: Goal of your reply (e.g. "Offer 10% discount voucher")',
          mainLabel: 'Customer Message',
          buttonText: 'Generate Reply'
        };
      case AssistantTab.SCRATCH:
        return {
          label: 'From Scratch',
          icon: <PenTool className="w-4 h-4" />,
          mainPlaceholder: 'Describe the scenario (e.g. "Customer asking for discount but we are out of stock")...',
          contextPlaceholder: '', // Not used for Scratch in this design to keep it simple, or can be hidden
          mainLabel: 'Scenario Description',
          buttonText: 'Create Message'
        };
    }
  };

  const tabInfo = getTabInfo(activeTab);

  return (
    <div className="w-full h-full flex flex-col bg-slate-50/50 overflow-hidden">
      
      {/* Tab Navigation */}
      <div className="bg-white border-b border-slate-200 px-4 pt-4 pb-0 sticky top-0 z-10 shrink-0">
        <div className="max-w-5xl mx-auto flex space-x-1 overflow-x-auto no-scrollbar">
          {[AssistantTab.REFINE, AssistantTab.CRAFT, AssistantTab.SCRATCH].map((tab) => {
            const info = getTabInfo(tab);
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => { setActiveTab(tab); handleClear(); }}
                className={`
                  flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-t-xl transition-all border-b-2 whitespace-nowrap
                  ${isActive 
                    ? 'bg-indigo-50/50 border-indigo-600 text-indigo-700' 
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'}
                `}
              >
                {info.icon}
                {info.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 overflow-y-auto p-4 lg:p-6">
        <div className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-6">
          
          {/* Left Column: Inputs */}
          <div className="flex flex-col gap-4">
            
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex flex-col gap-4 transition-all focus-within:ring-2 focus-within:ring-indigo-100 focus-within:border-indigo-300">
              
              {/* Header with Clear Button */}
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <FileText className="w-3 h-3" /> {tabInfo.mainLabel}
                </label>
                {mainInput && (
                  <button onClick={handleClear} className="text-slate-400 hover:text-red-500 text-xs flex items-center gap-1 transition-colors">
                    <Eraser className="w-3 h-3" /> Clear
                  </button>
                )}
              </div>

              <textarea
                ref={mainInputRef}
                value={mainInput}
                onChange={(e) => setMainInput(e.target.value)}
                placeholder={tabInfo.mainPlaceholder}
                className="w-full min-h-[120px] bg-transparent text-slate-800 placeholder:text-slate-300 focus:outline-none resize-none text-base leading-relaxed"
              />

              {/* Analysis Tools (Only for Craft Response) */}
              {activeTab === AssistantTab.CRAFT && (
                <div className="flex gap-2 pt-2 border-t border-slate-100">
                  <button 
                    onClick={handleAnalysis}
                    disabled={!mainInput.trim() || isAnalyzing}
                    className="flex-1 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isAnalyzing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Search className="w-3 h-3" />}
                    Analyze Customer
                  </button>
                </div>
              )}
            </div>

            {/* Context Input (Hidden for Scratch if desired, but useful generally) */}
            {activeTab !== AssistantTab.SCRATCH && (
               <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4">
                 <label className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 block">
                   Context / Instructions
                 </label>
                 <input
                    type="text"
                    value={contextInput}
                    onChange={(e) => setContextInput(e.target.value)}
                    placeholder={tabInfo.contextPlaceholder}
                    className="w-full bg-slate-50 border-none rounded-lg px-3 py-3 text-base text-slate-700 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500/20"
                 />
               </div>
            )}

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !mainInput.trim()}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-xl font-semibold shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Writing...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  {tabInfo.buttonText}
                </>
              )}
            </button>

          </div>

          {/* Right Column: Output & Intelligence */}
          <div className="flex flex-col gap-4 h-full min-h-[300px]">
            
            {/* Analysis Results Card (Only visible if data exists) */}
            {(sentiment || dealIntel) && (
              <div className="bg-white rounded-2xl shadow-sm border border-indigo-100 overflow-hidden animate-in slide-in-from-top-2">
                <div className="bg-indigo-50/50 px-4 py-2 border-b border-indigo-100 flex items-center gap-2">
                  <Sparkles className="w-3 h-3 text-indigo-500" />
                  <span className="text-xs font-bold text-indigo-800 uppercase">Insight</span>
                </div>
                <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sentiment && (
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">Customer Mood</p>
                      <div className="text-sm font-medium text-slate-800 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                        {sentiment}
                      </div>
                    </div>
                  )}
                  {dealIntel && (
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">Key Facts</p>
                      <div className="text-xs text-slate-700 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100 whitespace-pre-wrap">
                        {dealIntel}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Main AI Output */}
            <div className="flex-1 bg-gradient-to-b from-white to-slate-50 rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden relative min-h-[300px]">
              <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${output ? 'bg-green-500' : 'bg-slate-300'}`} />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">AI Response</span>
                </div>
                {output && (
                  <button 
                    onClick={copyToClipboard}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${copied ? 'bg-green-50 text-green-600' : 'bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600'}`}
                  >
                    {copied ? "Copied!" : "Copy Text"}
                    {!copied && <Copy className="w-3 h-3" />}
                  </button>
                )}
              </div>
              
              <div className="flex-1 p-6 overflow-y-auto">
                {output ? (
                  <div className="prose prose-slate prose-sm max-w-none">
                    <p className="text-slate-800 leading-relaxed whitespace-pre-wrap font-normal">{output}</p>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-4 p-8">
                     <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
                       <Send className="w-6 h-6 text-slate-300 ml-1" />
                     </div>
                     <p className="text-sm font-medium text-center max-w-[200px]">
                       {activeTab === AssistantTab.CRAFT 
                         ? "Analyze the customer or generate a reply to start."
                         : "Enter your inputs to generate a polished message."}
                     </p>
                  </div>
                )}
              </div>
              
              {/* Bottom CTA Hint */}
              {output && (
                <div className="px-4 py-2 bg-yellow-50 border-t border-yellow-100 text-yellow-700 text-[10px] font-medium text-center">
                  Note: Always review the message before sending.
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;