import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { ProgressProvider } from './hooks/useProgress';
import { DashboardPage } from './pages/DashboardPage';
import { ProgressPage } from './pages/ProgressPage';
import { SentenceBuilderPage } from './pages/SentenceBuilderPage';
import { SettingsPage } from './pages/SettingsPage';
import { SpeakingLabPage } from './pages/SpeakingLabPage';
import { VocabularyPage } from './pages/VocabularyPage';

export const App: React.FC = () => {
  return (
    <ProgressProvider>
      <HashRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/vocabulary" element={<VocabularyPage />} />
            <Route path="/sentences" element={<SentenceBuilderPage />} />
            <Route path="/speaking" element={<SpeakingLabPage />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </HashRouter>
    </ProgressProvider>
  );
};

export default App;
