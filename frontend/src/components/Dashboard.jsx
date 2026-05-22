import { useState, useEffect } from 'react';
import { Users, CheckCircle, XCircle, TrendingUp, Activity, Trash2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../api/axiosConfig';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [trendData, setTrendData] = useState([]);
  const [liveFeed, setLiveFeed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    fetchDashboardData();
    // Refresh both live feed AND stats every 3 seconds
    const interval = setInterval(() => {
      fetchLiveFeed();
      fetchStats();
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/reports/today-summary');
      setStats(res.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchDashboardData = async () => {
    try {
      const [summaryRes, trendsRes, feedRes] = await Promise.all([
        api.get('/reports/today-summary'),
        api.get('/reports/trends-chart'),
        api.get('/reports/live-feed'),
      ]);

      console.log('Summary:', summaryRes.data);
      console.log('Trends:', trendsRes.data);
      console.log('Feed:', feedRes.data);

      setStats(summaryRes.data);
      setTrendData(trendsRes.data);
      setLiveFeed(feedRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
      setLoading(false);
    }
  };

  const fetchLiveFeed = async () => {
    try {
      const res = await api.get('/reports/live-feed');
      setLiveFeed(res.data);
    } catch (error) {
      console.error('Error fetching live feed:', error);
    }
  };

  const handleDeleteFromLiveFeed = async (attendanceId, studentName) => {
    if (!window.confirm(`Delete ${studentName}'s attendance from today's live feed?\n\nThis will remove them from the real-time feed, but they can scan again to re-register.`)) {
      return;
    }

    setDeleting(attendanceId);
    try {
      await api.delete(`/attendance/${attendanceId}`);
      setLiveFeed(liveFeed.filter(scan => scan._id !== attendanceId));
      await fetchDashboardData();
    } catch (error) {
      console.error('Error deleting from live feed:', error);
      alert('Failed to delete: ' + (error.response?.data?.message || error.message));
    } finally {
      setDeleting(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-slate-500 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const classHealth = stats?.classHealth || 0;
  const healthColor = classHealth >= 90 ? 'text-emerald-600' : classHealth >= 75 ? 'text-amber-600' : 'text-rose-600';
  const healthBg = classHealth >= 90 ? 'bg-emerald-50' : classHealth >= 75 ? 'bg-amber-50' : 'bg-rose-50';

  return (
    <div className="space-y-8">
      {/* Metric Cards */}
      <div className="grid grid-cols-4 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Students</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">60</p>
              <p className="text-xs text-slate-500 mt-2">Enrolled</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Present Today</p>
              <p className="text-3xl font-bold text-emerald-600 mt-2">{stats?.presentToday || 0}</p>
              <p className="text-xs text-slate-500 mt-2">
                {stats?.presentToday ? Math.round((stats.presentToday / 60) * 100) : 0}% of class
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-emerald-50 flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-emerald-600" />
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Absent Today</p>
              <p className="text-3xl font-bold text-rose-600 mt-2">{stats?.absentToday || 0}</p>
              <p className="text-xs text-slate-500 mt-2">
                {stats?.absentToday ? Math.round((stats.absentToday / 60) * 100) : 0}% of class
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-rose-50 flex items-center justify-center">
              <XCircle className="w-6 h-6 text-rose-600" />
            </div>
          </div>
        </div>

        <div className={`bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200 ${healthBg}`}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Class Health</p>
              <p className={`text-3xl font-bold mt-2 ${healthColor}`}>{classHealth}%</p>
              <p className="text-xs text-slate-500 mt-2">60-day average</p>
            </div>
            <div className={`w-12 h-12 rounded-lg ${healthBg} flex items-center justify-center`}>
              <TrendingUp className={`w-6 h-6 ${healthColor}`} />
            </div>
          </div>
        </div>
      </div>

      {/* Charts and Live Feed */}
      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-slate-900 tracking-tight">Attendance Trends (14 Days)</h3>
            <p className="text-sm text-slate-500 mt-1">Daily attendance overview</p>
          </div>
          
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#94a3b8" style={{ fontSize: '12px' }} />
                <YAxis stroke="#94a3b8" style={{ fontSize: '12px' }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '0.5rem'
                  }}
                  formatter={(value) => [`${value} students`, 'Present']}
                />
                <Area type="monotone" dataKey="present" stroke="#10b981" fillOpacity={1} fill="url(#colorPresent)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-72 flex items-center justify-center text-slate-400">
              <Activity className="w-8 h-8 mr-2" />
              <span>No trend data available</span>
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-slate-900 tracking-tight">Live Scans</h3>
            <p className="text-sm text-slate-500 mt-1">Real-time fingerprint feed</p>
          </div>

          <div className="space-y-3 max-h-80 overflow-y-auto">
            {liveFeed.length > 0 ? (
              liveFeed.map((scan, idx) => (
                <div 
                  key={idx}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100 hover:bg-slate-100 transition-colors duration-200"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{scan.studentName}</p>
                    <p className="text-xs text-slate-500">{scan.rollNumber}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      scan.status === 'Present' ? 'bg-emerald-100 text-emerald-700' :
                      scan.status === 'Late' ? 'bg-amber-100 text-amber-700' :
                      'bg-rose-100 text-rose-700'
                    }`}>
                      {scan.status}
                    </span>
                    <button
                      onClick={() => handleDeleteFromLiveFeed(scan._id, scan.studentName)}
                      disabled={deleting === scan._id}
                      className="p-1 text-rose-600 hover:bg-rose-100 rounded transition-colors duration-200 disabled:opacity-50"
                      title="Remove from today's live feed"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                <Activity className="w-8 h-8 mb-2 opacity-50" />
                <p className="text-sm">No recent scans</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
