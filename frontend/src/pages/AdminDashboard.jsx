import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function AdminDashboard({ user }) {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [newProduct, setNewProduct] = useState({ name: '', price: '', description: '', imagePath: '' });

  useEffect(() => {
    if (!user || (user.role !== 'admin' && user.role !== 'sysadmin')) {
      navigate('/');
    } else {
      api.get('/admin/stats').then(res => setStats(res.data)).catch(console.error);
    }
  }, [user, navigate]);

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/products', newProduct);
      alert('Product added');
      setNewProduct({ name: '', price: '', description: '', imagePath: '' });
      const res = await api.get('/admin/stats');
      setStats(res.data);
    } catch (err) {
      alert('Error adding product');
    }
  };

  if (!stats) return <div>Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <h2 className="text-3xl font-bold">Admin Dashboard</h2>
      
      <div className="grid grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 text-center">
          <p className="text-slate-500 font-bold uppercase mb-2">Total Orders</p>
          <p className="text-4xl font-black text-primary-600">{stats.orders.length}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 text-center">
          <p className="text-slate-500 font-bold uppercase mb-2">Products</p>
          <p className="text-4xl font-black text-primary-600">{stats.products.length}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 text-center">
          <p className="text-slate-500 font-bold uppercase mb-2">Total Revenue</p>
          <p className="text-4xl font-black text-green-500">${stats.orders.reduce((acc, o) => acc + o.totalAmount, 0).toFixed(2)}</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-2xl font-bold mb-6">Add New Product</h3>
        <form onSubmit={handleAddProduct} className="grid grid-cols-2 gap-4">
          <input type="text" placeholder="Product Name" required className="border border-slate-200 p-3 rounded-lg" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
          <input type="number" step="0.01" placeholder="Price" required className="border border-slate-200 p-3 rounded-lg" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} />
          <input type="text" placeholder="Image URL (optional)" className="border border-slate-200 p-3 rounded-lg col-span-2" value={newProduct.imagePath} onChange={e => setNewProduct({...newProduct, imagePath: e.target.value})} />
          <textarea placeholder="Description" required className="border border-slate-200 p-3 rounded-lg col-span-2 h-32" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} />
          <button type="submit" className="bg-primary-600 text-white font-bold py-3 rounded-lg col-span-2 hover:bg-primary-700 transition">Add Product</button>
        </form>
      </div>
    </div>
  );
}
