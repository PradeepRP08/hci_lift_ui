import { BrowserRouter, Route, Routes } from 'react-router';
import { AppShell } from './components/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { EmergencyPage } from './pages/EmergencyPage';
import { HallPanelPage } from './pages/HallPanelPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { OverloadPage } from './pages/OverloadPage';
import { ServiceModePage } from './pages/ServiceModePage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<HallPanelPage />} />
          <Route path="/deck" element={<DashboardPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/service" element={<ServiceModePage />} />
          <Route path="/emergency" element={<EmergencyPage />} />
          <Route path="/overload" element={<OverloadPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}

export default App;
