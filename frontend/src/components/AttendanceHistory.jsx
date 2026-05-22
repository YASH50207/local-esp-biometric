import { useState } from 'react';
import { attendanceAPI } from '../api/axiosConfig';

export default function AttendanceHistory() {
  const [rollNumber, setRollNumber] = useState('');
  const [history, setHistory] = useState([]);
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setHistory([]);
    setStudent(null);

    try {
      const response = await attendanceAPI.getHistory(rollNumber);
      setStudent(response.data.student);
      setHistory(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching history');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">📋 Attendance History</h2>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            value={rollNumber}
            onChange={(e) => setRollNumber(e.target.value)}
            placeholder="Enter roll number"
            required
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-2 rounded-md font-medium hover:bg-blue-700 disabled:bg-gray-400 transition"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </form>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-800 rounded text-sm">
          ❌ {error}
        </div>
      )}

      {student && (
        <div className="mb-6 p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
          <p className="text-sm text-gray-600">Student Name</p>
          <p className="text-lg font-bold text-gray-800">{student.name}</p>
          <p className="text-sm text-gray-600 mt-2">Total Records: {history.length}</p>
        </div>
      )}

      {/* History Table */}
      {history.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-100 border-b-2 border-gray-300">
              <tr>
                <th className="px-4 py-2 text-sm font-semibold">Date</th>
                <th className="px-4 py-2 text-sm font-semibold">Time Scanned</th>
                <th className="px-4 py-2 text-sm font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {history.map((record, idx) => (
                <tr key={idx} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">
                    {new Date(record.date).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {record.timeScanned ? new Date(record.timeScanned).toLocaleTimeString() : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      record.status === 'Present'
                        ? 'bg-green-100 text-green-800'
                        : record.status === 'Late'
                        ? 'bg-yellow-100 text-yellow-800'
                        : record.status === 'Holiday'
                        ? 'bg-slate-100 text-slate-700'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        student && (
          <div className="text-center py-8">
            <p className="text-gray-600">No attendance records found</p>
          </div>
        )
      )}
    </div>
  );
}
