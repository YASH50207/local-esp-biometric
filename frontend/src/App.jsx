import { useState } from 'react';
import { BarChart3, Calendar, Users, LayoutDashboard } from 'lucide-react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import CalendarView from './components/CalendarView';
import ClassroomRoster from './components/ClassroomRoster';

function App() {
  const [activeView, setActiveView] = useState('dashboard');

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'roster', label: 'Classroom Roster', icon: Users },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ];

  return (
    <Layout navItems={navItems} activeView={activeView} setActiveView={setActiveView}>
      {activeView === 'dashboard' && <Dashboard />}
      {activeView === 'calendar' && <CalendarView />}
      {activeView === 'roster' && <ClassroomRoster />}
      {activeView === 'reports' && (
        <div className="p-8 text-center text-slate-500">
          <p>Reports coming soon...</p>
        </div>
      )}
    </Layout>
  );
}

export default App;
