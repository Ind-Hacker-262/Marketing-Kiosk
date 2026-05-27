import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { ShoppingCart, Copy } from 'lucide-react';
import api from '../api';

export default function ProductDetail({ addToCart, user }) {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [product, setProduct] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api.get(`/products/${id}`).then(res => setProduct(res.data)).catch(console.error);
    
    // Save ref if exists
    const ref = searchParams.get('ref');
    if (ref) localStorage.setItem('ref', ref);
  }, [id, searchParams]);

  if (!product) return <div>Loading...</div>;

  const copyRefLink = () => {
    const link = `${window.location.origin}/product/${id}?ref=${user?.id}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid md:grid-cols-2 gap-10 bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
      <div className="aspect-square bg-slate-50 rounded-xl overflow-hidden flex items-center justify-center">
        {product.imagePath ? <img src={product.imagePath} alt={product.name} className="object-cover w-full h-full" /> : <span className="text-slate-400">No Image</span>}
      </div>
      <div className="flex flex-col justify-center">
        <h2 className="text-4xl font-bold mb-2">{product.name}</h2>
        <p className="text-2xl text-primary-600 font-bold mb-6">${product.price}</p>
        <p className="text-slate-600 mb-8 leading-relaxed">{product.description}</p>
        
        <button onClick={() => addToCart(product, 1)} className="bg-primary-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-primary-700 transition flex items-center justify-center gap-2 mb-4">
          <ShoppingCart /> Add to Cart
        </button>
        
        {user && (
          <button onClick={copyRefLink} className="bg-slate-100 text-slate-700 py-3 rounded-xl font-medium hover:bg-slate-200 transition flex items-center justify-center gap-2">
            <Copy size={18} /> {copied ? 'Copied!' : 'Copy Referral Link (+10 pts)'}
          </button>
        )}
      </div>
    </div>
  );
}
