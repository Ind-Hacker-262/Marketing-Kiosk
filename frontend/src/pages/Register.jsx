import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

export default function Register() {
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', formData);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-2xl shadow-sm border border-slate-100 mt-20">
      <h2 className="text-3xl font-bold mb-6 text-center">Create Account</h2>
      {error && <div className="bg-red-50 text-red-500 p-3 rounded-lg mb-4 text-center">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
          <input type="text" required className="w-full border border-slate-200 p-3 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition" onChange={e => setFormData({...formData, username: e.target.value})} />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
          <input type="email" required className="w-full border border-slate-200 p-3 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition" onChange={e => setFormData({...formData, email: e.target.value})} />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
          <input type="password" required className="w-full border border-slate-200 p-3 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition" onChange={e => setFormData({...formData, password: e.target.value})} />
        </div>
        <button type="submit" className="w-full bg-primary-600 text-white py-3 rounded-lg font-bold hover:bg-primary-700 transition shadow-md">Register</button>
      </form>
      <p className="text-center mt-6 text-slate-500">Already have an account? <Link to="/login" className="text-primary-600 font-bold hover:underline">Log in</Link></p>
    </div>
  );
}
