import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';

export default function Cart({ cart, setCart }) {
  const total = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  const removeItem = (id) => {
    const newCart = cart.filter(item => item.product.id !== id);
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  if (cart.length === 0) return <div className="text-center py-20 text-slate-500">Your cart is empty. <br/><Link to="/" className="text-primary-600 font-bold mt-4 inline-block">Go Shopping</Link></div>;

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
      <h2 className="text-3xl font-bold mb-6">Your Cart</h2>
      <div className="space-y-4 mb-8">
        {cart.map((item, idx) => (
          <div key={idx} className="flex justify-between items-center border-b border-slate-100 pb-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-slate-100 rounded-lg overflow-hidden">
                {item.product.imagePath && <img src={item.product.imagePath} className="w-full h-full object-cover" />}
              </div>
              <div>
                <h3 className="font-bold text-lg">{item.product.name}</h3>
                <p className="text-slate-500">Qty: {item.quantity}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <p className="font-bold">${(item.product.price * item.quantity).toFixed(2)}</p>
              <button onClick={() => removeItem(item.product.id)} className="text-red-400 hover:text-red-600 transition"><Trash2 size={20}/></button>
            </div>
          </div>
        ))}
      </div>
      <div className="flex justify-between items-center">
        <p className="text-2xl font-bold">Total: ${total.toFixed(2)}</p>
        <Link to="/checkout" className="bg-primary-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-primary-700 transition">Proceed to Checkout</Link>
      </div>
    </div>
  );
}
