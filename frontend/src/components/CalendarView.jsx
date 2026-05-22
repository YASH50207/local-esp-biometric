import { useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { getMonth, getYear, getDaysInMonth, getDay } from 'date-fns';

export default function CalendarView() {
  const TOTAL_STUDENTS = 60;

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [dayAttendance, setDayAttendance] = useState(null);

  const month = getMonth(currentDate);
  const year = getYear(currentDate);
  const daysInMonth = getDaysInMonth(currentDate);
  const firstDayOfMonth = getDay(new Date(year, month, 1));

  const previousMonth = () => {
    setCurrentDate(new Date(year, month - 1));
    setSelectedDate(null);
    setDayAttendance(null);
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1));
    setSelectedDate(null);
    setDayAttendance(null);
  };

  const getStaticDemoAttendance = (date) => {
    const seed = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();

    // Stable demo numbers for each date: late is always a subset of present.
    const present = 38 + (seed % 23); // 38 to 60
    const late = Math.min(present, seed % 10); // 0 to 9 and never more than present
    const absent = TOTAL_STUDENTS - present;

    return {
      date: date.toLocaleDateString(),
      present,
      late,
      absent,
    };
  };

  const handleDateClick = (day) => {
    const clickedDate = new Date(year, month, day);
    setSelectedDate(clickedDate);

    const mockData = getStaticDemoAttendance(clickedDate);
    setDayAttendance(mockData);
  };

  const daysArray = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    daysArray.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    daysArray.push(i);
  }

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  return (
    <div className="grid grid-cols-3 gap-6">
      {/* Calendar */}
      <div className="col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 tracking-tight">
              {monthNames[month]} {year}
            </h3>
            <p className="text-sm text-slate-500 mt-1">Click any date to view attendance</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={previousMonth}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors duration-200"
            >
              <ChevronLeft className="w-5 h-5 text-slate-600" />
            </button>
            <button
              onClick={nextMonth}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors duration-200"
            >
              <ChevronRight className="w-5 h-5 text-slate-600" />
            </button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="bg-slate-50 rounded-lg p-4">
          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-2 mb-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div
                key={day}
                className="text-center text-xs font-semibold text-slate-600 uppercase tracking-wider py-2"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-2">
            {daysArray.map((day, idx) => (
              <button
                key={idx}
                onClick={() => day && handleDateClick(day)}
                disabled={!day}
                className={`aspect-square rounded-lg font-semibold text-sm transition-all duration-200 ${
                  !day
                    ? 'bg-white'
                    : selectedDate?.getDate() === day
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-indigo-50 hover:border-indigo-300 cursor-pointer'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Attendance Details Panel */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm h-fit">
        <h3 className="text-lg font-semibold text-slate-900 tracking-tight mb-6">Attendance Details</h3>

        {selectedDate && dayAttendance ? (
          <div className="space-y-6">
            <div className="pb-6 border-b border-slate-200">
              <p className="text-sm text-slate-500 mb-2">Selected Date</p>
              <p className="text-xl font-bold text-slate-900">
                {selectedDate.toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>

            {/* Status Badges */}
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                <span className="text-sm font-medium text-emerald-900">Present</span>
                <span className="text-lg font-bold text-emerald-600">{dayAttendance.present}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-amber-50 rounded-lg border border-amber-200">
                <span className="text-sm font-medium text-amber-900">Late</span>
                <span className="text-lg font-bold text-amber-600">{dayAttendance.late}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-rose-50 rounded-lg border border-rose-200">
                <span className="text-sm font-medium text-rose-900">Absent</span>
                <span className="text-lg font-bold text-rose-600">{dayAttendance.absent}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200">
              <button
                onClick={() => {
                  setSelectedDate(null);
                  setDayAttendance(null);
                }}
                className="w-full px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-colors duration-200 border border-slate-200"
              >
                Clear Selection
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-96 text-slate-400">
            <div className="text-center">
              <p className="text-sm mb-2">Select a date to view</p>
              <p className="text-xs">attendance details</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
