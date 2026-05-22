import { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../api/axiosConfig';

const sameDay = (left, right) => {
  if (!left || !right) return false;
  return new Date(left).toISOString().split('T')[0] === new Date(right).toISOString().split('T')[0];
};

export default function AttendanceModal({ student, isOpen, onClose }) {
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);

  useEffect(() => {
    if (isOpen && student) {
      fetchAttendanceHistory();
    }
  }, [isOpen, student]);

  const fetchAttendanceHistory = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/reports/student-history/${student._id}`);
      setAttendanceData(res.data.history || res.data.data || []);
    } catch (error) {
      console.error('Error fetching attendance:', error);
      setAttendanceData([]);
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const getAttendanceForDate = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    return attendanceData.find(record => {
      const recordDate = new Date(record.date);
      const recordDateStr = recordDate.toISOString().split('T')[0];
      return recordDateStr === dateStr;
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Present':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'Absent':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'Late':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'Holiday':
        return 'bg-slate-100 text-slate-700 border-slate-300';
      default:
        return 'bg-gray-100 text-gray-400';
    }
  };

  const handleDateClick = (date) => {
    const attendance = getAttendanceForDate(date);
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;

    setSelectedDate(date);
    setSelectedRecord(
      attendance || {
        date,
        status: isWeekend ? 'Holiday' : 'No Record',
        isHoliday: isWeekend,
        timeScanned: null,
        remarks: isWeekend ? 'Weekend holiday' : '',
      }
    );
  };

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(currentMonth);
    const firstDay = getFirstDayOfMonth(currentMonth);
    const days = [];

    // Empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
      days.push(
        <div key={`empty-${i}`} className="bg-gray-50"></div>
      );
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
      const attendance = getAttendanceForDate(date);
      const isWeekend = date.getDay() === 0 || date.getDay() === 6;
      const status = attendance?.status || (isWeekend ? 'Holiday' : 'No Record');
      const isSelected = selectedDate && sameDay(selectedDate, date);

      days.push(
        <button
          key={day}
          type="button"
          onClick={() => handleDateClick(date)}
          className={`p-2 border rounded text-center text-sm font-medium transition ${
            isSelected
              ? 'ring-2 ring-blue-600'
              : ''
          } ${
            status === 'Holiday'
              ? 'bg-gray-100 text-gray-500 border-gray-200'
              : attendance
              ? `${getStatusColor(attendance.status)} border`
              : 'bg-white border-gray-200'
          }`}
          title={
            attendance
              ? `${day} - ${attendance.status}${attendance.timeScanned ? ' @ ' + new Date(attendance.timeScanned).toLocaleTimeString() : ''}`
              : isWeekend
              ? `${day} - Holiday`
              : `${day} - No Record`
          }
        >
          <div className="font-bold">{day}</div>
          <div className="text-xs mt-1">
            {status === 'Present' && '✓'}
            {status === 'Absent' && '✗'}
            {status === 'Late' && '⏱'}
            {status === 'Holiday' && 'H'}
            {status === 'No Record' && '-'}
          </div>
        </button>
      );
    }

    return days;
  };

  const monthName = currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 flex justify-between items-center sticky top-0">
          <div>
            <h2 className="text-2xl font-bold">{student?.name}</h2>
            <p className="text-blue-100 text-sm">{student?.rollNumber}</p>
          </div>
          <button
            onClick={onClose}
            className="hover:bg-blue-800 rounded-full p-2 transition"
          >
            <X size={24} />
          </button>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-500 mt-4">Loading attendance data...</p>
          </div>
        ) : (
          <div className="p-6">
            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                className="p-2 hover:bg-gray-200 rounded-lg transition"
              >
                <ChevronLeft size={20} />
              </button>
              <h3 className="text-xl font-bold text-gray-800 min-w-[200px] text-center">
                {monthName}
              </h3>
              <button
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                className="p-2 hover:bg-gray-200 rounded-lg transition"
              >
                <ChevronRight size={20} />
              </button>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-4 mb-6 pb-4 border-b">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-100 border border-green-300 rounded"></div>
                <span className="text-sm">Present</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-100 border border-red-300 rounded"></div>
                <span className="text-sm">Absent</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-yellow-100 border border-yellow-300 rounded"></div>
                <span className="text-sm">Late</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-gray-100 border border-gray-200 rounded"></div>
                <span className="text-sm">Holiday</span>
              </div>
            </div>

            {/* Calendar */}
            <div className="mb-6">
              {/* Day headers */}
              <div className="grid grid-cols-7 gap-1 mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center text-sm font-bold text-gray-600 py-2">
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar grid */}
              <div className="grid grid-cols-7 gap-1">
                {renderCalendar()}
              </div>
            </div>

            {selectedDate && selectedRecord && (
              <div className="mb-6 p-4 rounded-lg border border-slate-200 bg-slate-50">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Selected Date</p>
                    <p className="font-semibold text-slate-900">
                      {selectedDate.toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(selectedRecord.status)}`}>
                    {selectedRecord.status}
                  </span>
                </div>
                <div className="mt-3 text-sm text-slate-600">
                  {selectedRecord.timeScanned ? (
                    <p>
                      Scanned at{' '}
                      <span className="font-medium text-slate-900">
                        {new Date(selectedRecord.timeScanned).toLocaleTimeString()}
                      </span>
                    </p>
                  ) : (
                    <p>{selectedRecord.status === 'Holiday' ? 'Weekend holiday' : 'No scan recorded for this day'}</p>
                  )}
                  {selectedRecord.remarks ? <p className="mt-1">{selectedRecord.remarks}</p> : null}
                </div>
              </div>
            )}

            {/* Summary Stats */}
            <div className="bg-gray-50 rounded-lg p-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
              {(() => {
                const present = attendanceData.filter(a => a.status === 'Present').length;
                const absent = attendanceData.filter(a => a.status === 'Absent').length;
                const late = attendanceData.filter(a => a.status === 'Late').length;
                const holiday = attendanceData.filter(a => a.status === 'Holiday').length;
                const total = present + absent + late;
                const percentage = total > 0 ? ((present / total) * 100).toFixed(1) : 0;

                return (
                  <>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{present}</div>
                      <div className="text-xs text-gray-600">Present</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-600">{absent}</div>
                      <div className="text-xs text-gray-600">Absent</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-yellow-600">{late}</div>
                      <div className="text-xs text-gray-600">Late</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-slate-600">{holiday}</div>
                      <div className="text-xs text-gray-600">Holiday</div>
                    </div>
                    <div className="col-span-2 sm:col-span-4 text-center pt-2 border-t border-gray-200">
                      <div className="text-2xl font-bold text-blue-600">{percentage}%</div>
                      <div className="text-xs text-gray-600">Attendance Rate</div>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
