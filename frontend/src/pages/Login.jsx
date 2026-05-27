import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/login', { email, password });
      onLogin(res.data.user, res.data.token);
      if (res.data.user.role === 'admin' || res.data.user.role === 'sysadmin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError('Invalid email or password');
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-2xl shadow-sm border border-slate-100 mt-20">
      <h2 className="text-3xl font-bold mb-6 text-center">Welcome Back</h2>
      {error && <div className="bg-red-50 text-red-500 p-3 rounded-lg mb-4 text-center">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Email or Username</label>
          <input type="text" required className="w-full border border-slate-200 p-3 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition" onChange={e => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
          <input type="password" required className="w-full border border-slate-200 p-3 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition" onChange={e => setPassword(e.target.value)} />
        </div>
        <button type="submit" className="w-full bg-primary-600 text-white py-3 rounded-lg font-bold hover:bg-primary-700 transition shadow-md">Login</button>
      </form>
      <p className="text-center mt-6 text-slate-500">Don't have an account? <Link to="/register" className="text-primary-600 font-bold hover:underline">Sign up</Link></p>
    </div>
  );
}
