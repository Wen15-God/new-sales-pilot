import React, { useState } from 'react';
import { AppView } from './types';
import Calculator from './components/Calculator';
import AIAssistant from './components/AIAssistant';
import CustomerDatabase from './components/CustomerDatabase';
import Settings from './components/Settings';
import { MessageSquareText, Calculator as CalculatorIcon, Users, Settings as SettingsIcon } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.ASSISTANT);

  return (
    <div className="h-full bg-slate-50 flex flex-col md:flex-row text-slate-900 font-sans overflow-hidden">
      
      {/* Sidebar Navigation (Desktop) */}
      <aside className="hidden md:flex flex-col w-20 lg:w-64 bg-white border-r border-slate-200 h-full shrink-0 z-20">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shrink-0 shadow-lg shadow-indigo-200">
             <span className="text-white font-bold text-lg">S</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 hidden lg:block">SalesPilot</h1>
        </div>

        <nav className="flex-1 px-3 py-6 space-y-2">
          <button 
            onClick={() => setCurrentView(AppView.ASSISTANT)}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group ${currentView === AppView.ASSISTANT ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
          >
            <MessageSquareText className={`w-5 h-5 ${currentView === AppView.ASSISTANT ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
            <span className="hidden lg:block">AI Assistant</span>
          </button>

          <button 
            onClick={() => setCurrentView(AppView.CALCULATOR)}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group ${currentView === AppView.CALCULATOR ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
          >
            <CalculatorIcon className={`w-5 h-5 ${currentView === AppView.CALCULATOR ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
            <span className="hidden lg:block">Calculator</span>
          </button>

          <button 
            onClick={() => setCurrentView(AppView.DATABASE)}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group ${currentView === AppView.DATABASE ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
          >
            <Users className={`w-5 h-5 ${currentView === AppView.DATABASE ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
            <span className="hidden lg:block">Database</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-100 space-y-2">
           <button 
            onClick={() => setCurrentView(AppView.SETTINGS)}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group ${currentView === AppView.SETTINGS ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
          >
            <SettingsIcon className={`w-5 h-5 ${currentView === AppView.SETTINGS ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
            <span className="hidden lg:block">Settings</span>
          </button>
           
           <div className="hidden lg:flex items-center gap-3 pt-2 opacity-60">
              <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-500">
                U
              </div>
              <div>
                <p className="text-sm font-medium text-slate-700">User Agent</p>
                <p className="text-xs text-slate-400">Online</p>
              </div>
           </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden bg-white border-b border-slate-200 p-4 sticky top-0 z-30 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shrink-0">
             <span className="text-white font-bold text-lg">S</span>
          </div>
          <span className="font-bold text-lg text-slate-800">SalesPilot</span>
        </div>
        <button onClick={() => setCurrentView(AppView.SETTINGS)} className="p-2 text-slate-400 hover:text-indigo-600">
           <SettingsIcon className="w-5 h-5" />
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative flex flex-col h-full">
         {currentView === AppView.ASSISTANT && <AIAssistant />}
         {currentView === AppView.CALCULATOR && <Calculator />}
         {currentView === AppView.DATABASE && <CustomerDatabase />}
         {currentView === AppView.SETTINGS && <Settings />}
         
         {/* Spacer for mobile bottom nav */}
         <div className="h-[80px] md:hidden shrink-0"></div>
      </main>

      {/* Mobile Bottom Navigation */}
      {/* Added padding-bottom safe area for iOS Home Indicator */}
      <nav className="md:hidden bg-white border-t border-slate-200 fixed bottom-0 left-0 right-0 z-40 pb-[env(safe-area-inset-bottom)]">
        <div className="flex justify-around items-center h-16">
           <button 
            onClick={() => setCurrentView(AppView.ASSISTANT)}
            className={`flex flex-col items-center gap-1 p-2 w-full active:bg-slate-50 ${currentView === AppView.ASSISTANT ? 'text-indigo-600' : 'text-slate-400'}`}
          >
            <MessageSquareText className="w-6 h-6" />
            <span className="text-[10px] font-medium">Assistant</span>
          </button>
          
          <button 
            onClick={() => setCurrentView(AppView.CALCULATOR)}
            className={`flex flex-col items-center gap-1 p-2 w-full active:bg-slate-50 ${currentView === AppView.CALCULATOR ? 'text-indigo-600' : 'text-slate-400'}`}
          >
            <CalculatorIcon className="w-6 h-6" />
            <span className="text-[10px] font-medium">Calculator</span>
          </button>

          <button 
            onClick={() => setCurrentView(AppView.DATABASE)}
            className={`flex flex-col items-center gap-1 p-2 w-full active:bg-slate-50 ${currentView === AppView.DATABASE ? 'text-indigo-600' : 'text-slate-400'}`}
          >
            <Users className="w-6 h-6" />
            <span className="text-[10px] font-medium">Database</span>
          </button>
        </div>
      </nav>

    </div>
  );
};

export default App;