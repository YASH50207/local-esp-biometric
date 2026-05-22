import { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, BarChart3, Trash2 } from 'lucide-react';
import api from '../api/axiosConfig';

export default function StudentProfile({ student, onBack }) {
  const [profileData, setProfileData] = useState(null);
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    fetchStudentProfile();
  }, [student._id]);

  const fetchStudentProfile = async () => {
    try {
      const res = await api.get(`/reports/student-history/${student._id}`);
      setProfileData(res.data);
      setHistoryData(res.data.history || res.data.data || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching student profile:', error);
      setProfileData(student);
      setLoading(false);
    }
  };

  const isToday = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const recordDate = new Date(date);
    recordDate.setHours(0, 0, 0, 0);
    return today.getTime() === recordDate.getTime();
  };

  const handleDeleteRecord = async (recordId, recordDate) => {
    if (!isToday(recordDate)) {
      alert('Only today\'s attendance records can be deleted');
      return;
    }

    if (!window.confirm('Are you sure you want to delete this attendance record? This action cannot be undone.')) {
      return;
    }

    setDeleting(recordId);
    try {
      await api.delete(`/attendance/${recordId}`);
      setHistoryData(historyData.filter(r => r._id !== recordId));
      alert('Record deleted successfully');
      fetchStudentProfile();
    } catch (error) {
      console.error('Error deleting record:', error);
      alert('Failed to delete record: ' + (error.response?.data?.message || error.message));
    } finally {
      setDeleting(null);
    }
  };

  const attendance = profileData?.attendancePercentage || 0;
  const attendanceColor =
    attendance >= 85 ? 'emerald' :
    attendance >= 75 ? 'amber' :
    'rose';

  const attendanceBg = `bg-${attendanceColor}-50 border-${attendanceColor}-200`;
  const attendanceText = `text-${attendanceColor}-700`;
  const attendanceBar = `bg-${attendanceColor}-600`;

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors duration-200"
      >
        <ArrowLeft className="w-5 h-5" />
        <span className="text-sm font-medium">Back to Roster</span>
      </button>

      {/* Student Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
              {student.name}
            </h2>
            <p className="text-slate-600 mt-2">
              Roll Number: <span className="font-semibold">{student.rollNumber}</span>
            </p>
            <p className="text-slate-600">
              Fingerprint ID: <span className="font-semibold">#{student.fingerprintId}</span>
            </p>
          </div>
          <div className={`p-6 rounded-xl border ${attendanceBg}`}>
            <p className={`text-xs font-semibold ${attendanceText} uppercase tracking-wider`}>
              Attendance Rate
            </p>
            <p className={`text-4xl font-bold mt-2 ${attendanceText}`}>
              {attendance}%
            </p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Department</p>
          <p className="text-xl font-bold text-slate-900 mt-2">{student.department || 'Electronics'}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Semester</p>
          <p className="text-xl font-bold text-slate-900 mt-2">{student.semester || 4}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</p>
          <p className="text-xl font-bold text-emerald-600 mt-2">{student.status || 'Active'}</p>
        </div>
      </div>

      {/* Attendance History */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-slate-900 tracking-tight">Attendance History</h3>
          <p className="text-sm text-slate-500 mt-1">Last 20 records</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>
        ) : historyData.length > 0 ? (
          <div className="space-y-2">
            {historyData.slice(0, 20).map((record, idx) => {
              const isRecordToday = isToday(record.date);
              return (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {new Date(record.date).toLocaleDateString('en-US', {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                      {record.timeScanned && (
                        <p className="text-xs text-slate-500">
                          Scanned at {new Date(record.timeScanned).toLocaleTimeString()}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      record.status === 'Present' ? 'bg-emerald-100 text-emerald-700' :
                      record.status === 'Late' ? 'bg-amber-100 text-amber-700' :
                      record.status === 'Holiday' ? 'bg-slate-100 text-slate-700' :
                      'bg-rose-100 text-rose-700'
                    }`}>
                      {record.status}
                    </span>
                    {isRecordToday && (
                      <button
                        onClick={() => handleDeleteRecord(record._id, record.date)}
                        disabled={deleting === record._id}
                        className="p-1 text-rose-600 hover:bg-rose-100 rounded transition-colors duration-200 disabled:opacity-50"
                        title="Delete today's record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ): (
          <div className="flex items-center justify-center h-64 text-slate-400">
            <div className="text-center">
              <BarChart3 className="w-8 h-8 mb-2 mx-auto opacity-50" />
              <p className="text-sm">No attendance records</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
