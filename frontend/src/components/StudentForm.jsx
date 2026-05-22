import { useState } from 'react';
import { studentAPI } from '../api/axiosConfig';

export default function StudentForm({ onStudentRegistered }) {
  const [formData, setFormData] = useState({
    name: '',
    rollNumber: '',
    fingerprintId: '',
    email: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await studentAPI.register({
        ...formData,
        fingerprintId: parseInt(formData.fingerprintId),
      });

      setMessage(`✅ ${response.data.message}`);
      setFormData({ name: '', rollNumber: '', fingerprintId: '', email: '' });

      if (onStudentRegistered) {
        onStudentRegistered();
      }
    } catch (error) {
      setMessage(
        `❌ ${error.response?.data?.message || 'Error registering student'}`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Register Student</h2>

      {message && (
        <div className={`mb-4 p-3 rounded text-sm ${
          message.includes('✅')
            ? 'bg-green-100 text-green-800'
            : 'bg-red-100 text-red-800'
        }`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Full Name
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter student name"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Roll Number / USN
          </label>
          <input
            type="text"
            name="rollNumber"
            value={formData.rollNumber}
            onChange={handleChange}
            placeholder="Enter roll number"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Fingerprint ID
          </label>
          <input
            type="number"
            name="fingerprintId"
            value={formData.fingerprintId}
            onChange={handleChange}
            placeholder="Enter fingerprint ID"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email (Optional)
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter email"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md font-medium hover:bg-blue-700 disabled:bg-gray-400 transition"
        >
          {loading ? 'Registering...' : 'Register Student'}
        </button>
      </form>
    </div>
  );
}
