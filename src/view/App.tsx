import React, { useState, useEffect } from "react";

export function App(): React.ReactElement {
  const [isEnabled, setIsEnabled] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'network' | 'console'>('console');

  useEffect(() => {
    chrome.storage.local.get(['loggerEnabled', 'activeTab'], (result) => {

      if (result.loggerEnabled !== undefined) {
        setIsEnabled(result.loggerEnabled);
      } 
    
      if (result.activeTab) {
        setActiveTab(result.activeTab);
      }
    });
  }, []);

  async function toggleLogger(): Promise<void> {
    const newState = !isEnabled;
    setIsEnabled(newState);
    chrome.storage.local.set({ loggerEnabled: newState });

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab.id) {
        chrome.tabs.sendMessage(tab.id, {
          type: 'TOGGLE_LOGGER',
          enabled: newState
        }).catch(() => {
      
        });
      }
    } catch (error) {
      console.error('Failed to toggle logger:', error);
    }
  }

  async function switchTab(tab: 'network' | 'console'): Promise<void> {
    setActiveTab(tab);
    chrome.storage.local.set({ activeTab: tab });

    try {
      const [currentTab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (currentTab.id) {
        chrome.tabs.sendMessage(currentTab.id, {
          type: 'SWITCH_TAB',
          tab
        }).catch(() => {});
      }
    } catch (error) {
      console.error('Failed to switch tab:', error);
    }
  }

  async function clearLogs(): Promise<void> {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab.id) {
        chrome.tabs.sendMessage(tab.id, { type: 'CLEAR_LOGS' }).catch(() => {});
      }
    } catch (error) {
      console.error('Failed to clear logs:', error);
    }
  }

  return (
    <div className="font-mono text-[11.5px] leading-[1.55] w-[260px] bg-od-bg text-od-text flex flex-col">

      <div className="flex items-center px-3.5 h-[38px] bg-od-bg-darker border-b border-od-border flex-shrink-0 gap-1.5">
        <span className="text-[11px] font-semibold text-od-text-dim tracking-wider mr-auto select-none">
          Chrome Logger
        </span>
        <button
          className={`bg-transparent border-none px-2 py-0.5 cursor-pointer font-mono text-[10px] font-bold rounded-od transition-all duration-od flex items-center gap-1 whitespace-nowrap ${
            isEnabled
              ? 'text-od-accent bg-od-accent-bg hover:bg-od-accent-bg'
              : 'text-od-text-muted hover:text-od-text hover:bg-od-bg-hover'
          }`}
          onClick={toggleLogger}
          title={isEnabled ? 'Logger enabled' : 'Logger disabled'}
        >
          <span className={`w-[5px] h-[5px] rounded-full flex-shrink-0 ${
            isEnabled ? 'bg-od-accent opacity-80' : 'bg-od-text-muted opacity-50'
          }`} />
          {isEnabled ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="flex bg-od-bg-darker flex-shrink-0 h-[30px] border-b border-od-border px-2">
        <button
          className={`bg-transparent border-none text-od-text-dim px-3 cursor-pointer font-mono text-[10.5px] font-medium flex items-center gap-1.5 relative transition-colors duration-od border-b-2 border-transparent -mb-px hover:text-od-text ${
            activeTab === 'console' ? 'text-od-text-bright border-b-od-accent bg-od-bg' : ''
          }`}
          onClick={() => switchTab('console')}
        >
          Console
        </button>
        <button
          className={`bg-transparent border-none text-od-text-dim px-3 cursor-pointer font-mono text-[10.5px] font-medium flex items-center gap-1.5 relative transition-colors duration-od border-b-2 border-transparent -mb-px hover:text-od-text ${
            activeTab === 'network' ? 'text-od-text-bright border-b-od-accent bg-od-bg' : ''
          }`}
          onClick={() => switchTab('network')}
        >
          Network
        </button>
      </div>

      <div className="p-1.5 px-2 bg-od-bg border-b border-od-border flex items-center flex-shrink-0">
        <button
          className="w-full bg-od-bg-input border border-od-border-subtle text-od-text-dim px-2 py-1 cursor-pointer font-mono text-[10.5px] font-medium rounded-od transition-all duration-od flex items-center justify-center gap-1 whitespace-nowrap hover:text-od-text hover:bg-od-bg-hover hover:border-od-accent"
          onClick={clearLogs}
        >
          clear logs
        </button>
      </div>

      <div className="flex items-center px-2.5 h-[22px] bg-od-bg-darker border-t border-od-border flex-shrink-0 text-[9.5px] text-od-text-muted select-none">
        Toggle sidebar visibility or switch tabs
      </div>
    </div>
  );
}