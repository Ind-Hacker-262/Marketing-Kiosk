import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function Checkout({ cart, clearCart, user }) {
  const navigate = useNavigate();
  const [address, setAddress] = useState({
    fullName: '', street: '', city: '', state: '', zipCode: '', country: '', phone: ''
  });

  if (!user) {
    return <div className="text-center py-20">Please <a href="/login" className="text-primary-600 font-bold">Login</a> to checkout.</div>;
  }

  const handleCheckout = async (e) => {
    e.preventDefault();
    const referrerId = localStorage.getItem('ref');
    try {
      await api.post('/checkout', {
        cartItems: cart.map(c => ({ productId: c.product.id, quantity: c.quantity })),
        address,
        referrerId
      });
      clearCart();
      localStorage.removeItem('ref');
      navigate('/dashboard');
    } catch (err) {
      alert('Checkout failed');
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
      <h2 className="text-3xl font-bold mb-6">Checkout</h2>
      <form onSubmit={handleCheckout} className="space-y-4">
        <input type="text" placeholder="Full Name" required className="w-full border border-slate-200 p-3 rounded-lg" onChange={e => setAddress({...address, fullName: e.target.value})} />
        <input type="text" placeholder="Street Address" required className="w-full border border-slate-200 p-3 rounded-lg" onChange={e => setAddress({...address, street: e.target.value})} />
        <div className="grid grid-cols-2 gap-4">
          <input type="text" placeholder="City" required className="w-full border border-slate-200 p-3 rounded-lg" onChange={e => setAddress({...address, city: e.target.value})} />
          <input type="text" placeholder="State" required className="w-full border border-slate-200 p-3 rounded-lg" onChange={e => setAddress({...address, state: e.target.value})} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <input type="text" placeholder="Zip Code" required className="w-full border border-slate-200 p-3 rounded-lg" onChange={e => setAddress({...address, zipCode: e.target.value})} />
          <input type="text" placeholder="Country" required className="w-full border border-slate-200 p-3 rounded-lg" onChange={e => setAddress({...address, country: e.target.value})} />
        </div>
        <input type="text" placeholder="Phone" required className="w-full border border-slate-200 p-3 rounded-lg" onChange={e => setAddress({...address, phone: e.target.value})} />
        
        <div className="bg-slate-50 p-4 rounded-lg mt-6 mb-6">
          <p className="font-bold text-slate-700">Payment: Stripe Mock</p>
          <p className="text-sm text-slate-500">Your card will not be charged.</p>
        </div>

        <button type="submit" className="w-full bg-primary-600 text-white py-4 rounded-xl font-bold hover:bg-primary-700 transition">Place Order</button>
      </form>
    </div>
  );
}
