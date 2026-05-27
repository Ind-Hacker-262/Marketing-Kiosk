import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function Catalog() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api.get('/products').then(res => setProducts(res.data)).catch(console.error);
  }, []);

  return (
    <div>
      <h2 className="text-3xl font-bold mb-6">Catalog</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map(p => (
          <div key={p.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition">
            <div className="aspect-square bg-slate-100 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
              {p.imagePath ? <img src={p.imagePath} alt={p.name} className="object-cover w-full h-full" /> : <span className="text-slate-400">No Image</span>}
            </div>
            <h3 className="font-bold text-lg">{p.name}</h3>
            <p className="text-primary-600 font-semibold mb-2">${p.price}</p>
            <Link to={`/product/${p.id}`} className="block w-full text-center bg-primary-50 text-primary-600 py-2 rounded-lg font-medium hover:bg-primary-100 transition">View Details</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
