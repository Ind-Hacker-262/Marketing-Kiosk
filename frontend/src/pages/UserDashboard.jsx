import React, { useState, useEffect } from 'react';
import api from '../api';

export default function UserDashboard({ user }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/user/me').then(res => setData(res.data)).catch(console.error);
  }, []);

  if (!data) return <div>Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Welcome, {data.username}</h2>
          <p className="text-slate-500">{data.email}</p>
        </div>
        <div className="bg-amber-100 text-amber-600 px-6 py-4 rounded-xl text-center">
          <p className="text-sm font-bold uppercase tracking-wider">Reward Points</p>
          <p className="text-4xl font-black">{data.rewardPoints}</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-2xl font-bold mb-6">Order History</h3>
        {data.orders.length === 0 ? <p className="text-slate-500">No orders yet.</p> : (
          <div className="space-y-4">
            {data.orders.map(order => (
              <div key={order.id} className="border border-slate-100 p-4 rounded-xl">
                <div className="flex justify-between items-center mb-4">
                  <p className="font-bold">Order #{order.id}</p>
                  <p className="font-bold text-primary-600">${order.totalAmount}</p>
                </div>
                <div className="text-sm text-slate-500 space-y-2">
                  {order.items.map(item => (
                    <div key={item.id} className="flex justify-between">
                      <span>{item.quantity}x {item.product.name}</span>
                      <span>${(item.priceAtPurchase * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-2xl font-bold mb-6">Referral Rewards</h3>
        {data.promotions.length === 0 ? <p className="text-slate-500">You haven't referred anyone yet.</p> : (
          <div className="space-y-4">
            {data.promotions.map(promo => (
              <div key={promo.id} className="flex justify-between items-center border border-slate-100 p-4 rounded-xl">
                <div>
                  <p className="font-bold">{promo.buyer.username} purchased {promo.product.name}</p>
                  <p className="text-sm text-slate-500">{new Date(promo.timestamp).toLocaleDateString()}</p>
                </div>
                <p className="font-bold text-amber-500">+{promo.pointsEarned} pts</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
