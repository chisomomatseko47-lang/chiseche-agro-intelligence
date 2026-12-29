import { useState, useEffect } from 'react';
import { FarmStore, EMPTY_STORE } from './lib/types';
import { loadStore, saveStore, generateSystemReminders, getBatchDay } from './lib/store';
import { getToken, verifySession, clearSession } from './lib/auth';
import { fetchCloudState, pushCloudState } from './lib/sync';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import Operations from './components/Operations';
import Accounting from './components/Accounting';
import Sales from './components/Sales';
import BrandHub from './components/BrandHub';
import Marketing from './components/Marketing';
import ContentCreation from './components/ContentCreation';
import SocialMedia from './components/SocialMedia';
import Playbook from './components/Playbook';
import AIAdvisor from './components/AIAdvisor';
import Livestock from './components/Livestock';
import Team from './components/Team';

export type NavModule = 'dashboard' | 'livestock' | 'operations' | 'accounting' | 'sales' | 'team' | 'brand' | 'marketing' | 'content' | 'social' | 'playbook' | 'advisor';

export default function App() {
  const [store, setStore] = useState<FarmStore>(EMPTY_STORE);
  const [activeModule, setActiveModule] = useState<NavModule>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  // Auth: 'checking' until we confirm a session, then 'in' or 'out'
  const [authState, setAuthState] = useState<'checking' | 'in' | 'out'>('checking');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!getToken()) {
        if (!cancelled) setAuthState('out');
        return;
      }
      const valid = await verifySession();
      if (!valid) { clearSession(); if (!cancelled) setAuthState('out'); return; }
      // Pull shared state from the cloud; if present it wins over this device's local copy.
      const cloud = await fetchCloudState();
      if (!cancelled && cloud && typeof cloud === 'object') {
        const merged = { ...EMPTY_STORE, ...cloud };
        if (merged.settings?.onboardingComplete && merged.reminders.filter(r => r.isSystem).length === 0) {
          merged.reminders = [...merged.reminders, ...generateSystemReminders(merged.settings.batchAStartDate)];
        }
        setStore(merged);
        saveStore(merged);
      } else if (!cancelled) {
        // No cloud state yet — seed the cloud with whatever this device has (incl. pre-loaded stock).
        pushCloudState(loadStore());
      }
      if (!cancelled) setAuthState('in');
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const loaded = loadStore();
    if (loaded.settings.onboardingComplete && loaded.reminders.filter(r => r.isSystem).length === 0) {
      loaded.reminders = [...loaded.reminders, ...generateSystemReminders(loaded.settings.batchAStartDate)];
    }
    setStore(loaded);
  }, []);

  const handleLogout = () => {
    clearSession();
    setAuthState('out');
  };

  if (authState === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0f0d09] text-[#a39b8b]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        <div className="animate-pulse text-sm">Loading…</div>
      </div>
    );
  }

  if (authState === 'out') {
    return <Login onSuccess={() => setAuthState('in')} />;
  }

  const updateStore = (updates: Partial<FarmStore>) => {
    setStore(prev => {
      const next = { ...prev, ...updates };
      saveStore(next);       // local cache / offline fallback
      pushCloudState(next);  // debounced cloud sync across devices
      return next;
    });
  };

  const handleOnboardingComplete = (settings: FarmStore['settings']) => {
    const reminders = generateSystemReminders(settings.batchAStartDate);
    const newStore = { ...store, settings: { ...settings, onboardingComplete: true }, reminders };
    setStore(newStore);
    saveStore(newStore);
  };

  if (!store.settings.onboardingComplete) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  const batchDay = getBatchDay(store.settings.batchAStartDate);

  return (
    <div className="flex h-screen bg-[#0f0d09] overflow-hidden" style={{fontFamily: "'DM Sans', sans-serif"}}>
      <Sidebar
        activeModule={activeModule}
        setActiveModule={setActiveModule}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        batchDay={batchDay}
        store={store}
        onLogout={handleLogout}
      />
      <main className="flex-1 overflow-auto">
        {activeModule === 'dashboard' && <Dashboard store={store} updateStore={updateStore} batchDay={batchDay} setActiveModule={setActiveModule} />}
        {activeModule === 'livestock' && <Livestock store={store} updateStore={updateStore} />}
        {activeModule === 'team' && <Team store={store} updateStore={updateStore} />}
        {activeModule === 'operations' && <Operations store={store} updateStore={updateStore} batchDay={batchDay} />}
        {activeModule === 'accounting' && <Accounting store={store} updateStore={updateStore} />}
        {activeModule === 'sales' && <Sales store={store} updateStore={updateStore} />}
        {activeModule === 'brand' && <BrandHub store={store} updateStore={updateStore} />}
        {activeModule === 'marketing' && <Marketing store={store} updateStore={updateStore} batchDay={batchDay} />}
        {activeModule === 'content' && <ContentCreation store={store} updateStore={updateStore} />}
        {activeModule === 'social' && <SocialMedia store={store} updateStore={updateStore} />}
        {activeModule === 'playbook' && <Playbook store={store} updateStore={updateStore} batchDay={batchDay} />}
        {activeModule === 'advisor' && <AIAdvisor store={store} updateStore={updateStore} batchDay={batchDay} />}
      </main>
    </div>
  );
}
