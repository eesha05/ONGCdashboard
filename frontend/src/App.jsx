import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  TrendingUp,
  Table2,
  Users,
  PlusCircle,
  LogOut,
  RefreshCw,
} from 'lucide-react';
import OngcLogo from './components/OngcLogo';
import LoginPortal from './components/LoginPortal';
import LogisticsAnalytics from './components/LogisticsAnalytics';
import ParticipantAnalytics from './components/ParticipantAnalytics';
import MasterRoster from './components/MasterRoster';
import EmployeeDirectory from './components/EmployeeDirectory';
import AddNewTraining from './components/AddNewTraining';
import DashboardFooter from './components/DashboardFooter';
import { api, clearSession, getStoredSession } from './services/api';

export default function App() {
  const [session, setSession] = useState(() => getStoredSession());
  const [activeTab, setActiveTab] = useState('logistics');
  const [trainings, setTrainings] = useState([]);
  const [participantAnalytics, setParticipantAnalytics] = useState(null);
  const [nominations, setNominations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isAdmin = session?.role === 'admin';

  const fetchEnterpriseData = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    setError('');
    try {
      const [tracksData, analyticsData] = await Promise.all([
        api.getTrainings(),
        api.getParticipantAnalytics(),
      ]);
      setTrainings(tracksData);
      setParticipantAnalytics(analyticsData);

      if (session.role === 'admin') {
        const nomData = await api.getNominations();
        setNominations(nomData);
      } else {
        setNominations([]);
      }
    } catch (err) {
      setError(err.message || 'Failed to load enterprise data.');
      if (err.message?.toLowerCase().includes('authentication') || err.message?.toLowerCase().includes('token')) {
        clearSession();
        setSession(null);
      }
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (session) {
      fetchEnterpriseData();
    }
  }, [session, fetchEnterpriseData]);

  const handleLogout = () => {
    clearSession();
    setSession(null);
    setActiveTab('logistics');
    setTrainings([]);
    setNominations([]);
  };

  if (!session) {
    return (
      <LoginPortal
        onLoginSuccess={(newSession) => {
          setSession(newSession);
          setActiveTab('logistics');
        }}
      />
    );
  }

  const navItems = [
    { id: 'logistics', label: 'Logistics Analytics', icon: Activity, adminOnly: false },
    { id: 'participant', label: 'Participant Analytics', icon: TrendingUp, adminOnly: false },
    { id: 'roster', label: 'Master Roster', icon: Table2, adminOnly: false },
    { id: 'directory', label: 'Employee Directory', icon: Users, adminOnly: true },
    { id: 'add', label: 'Add New Training', icon: PlusCircle, adminOnly: true },
  ].filter((item) => !item.adminOnly || isAdmin);

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f6f9]">
      {/* Top Corporate Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <OngcLogo size="md" />
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900">
                Training Intelligence
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                isAdmin
                  ? 'bg-violet-50 text-violet-700 border border-violet-200'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isAdmin ? 'bg-violet-600' : 'bg-emerald-600'
                }`}
              />
              {isAdmin ? 'ADMIN' : 'USER'}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Disconnect</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-100">
          <nav className="flex items-center gap-1 overflow-x-auto py-2" aria-label="Dashboard Modules">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                    active
                      ? item.id === 'add'
                        ? 'bg-violet-600 text-white shadow-sm'
                        : 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {error && (
          <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs text-rose-800 flex items-center justify-between">
            <span>{error}</span>
            <button
              type="button"
              onClick={fetchEnterpriseData}
              className="inline-flex items-center gap-1 font-semibold underline cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              Retry
            </button>
          </div>
        )}

        {loading && trainings.length === 0 ? (
          <div className="py-20 text-center text-sm text-slate-500">
            Loading ONGC Training Intelligence data...
          </div>
        ) : (
          <>
            {activeTab === 'logistics' && <LogisticsAnalytics trainings={trainings} />}
            {activeTab === 'participant' && (
              <ParticipantAnalytics analytics={participantAnalytics} />
            )}
            {activeTab === 'roster' && <MasterRoster trainings={trainings} />}
            {activeTab === 'directory' && isAdmin && (
              <EmployeeDirectory nominations={nominations} />
            )}
            {activeTab === 'add' && isAdmin && (
              <AddNewTraining onTrackAdded={fetchEnterpriseData} />
            )}
          </>
        )}
      </main>

      <DashboardFooter />
    </div>
  );
}
