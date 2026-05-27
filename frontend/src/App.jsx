import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, LogOut, User, Award, LayoutDashboard } from 'lucide-react';
import api from './api';

// Pages
import Catalog from './pages/Catalog';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';

function Navigation({ user, cartCount, onLogout }) {
  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm">
      <Link to="/" className="text-2xl font-bold text-primary-600 tracking-tight">Marketing Kiosk</Link>
      <div className="flex items-center gap-6">
        <Link to="/" className="font-medium text-slate-700 hover:text-primary-600 transition">Shop</Link>
        
        {user ? (
          <>
            <Link to="/cart" className="relative font-medium text-slate-700 hover:text-primary-600 transition flex items-center gap-1">
              <ShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
            
            {(user.role === 'admin' || user.role === 'sysadmin') ? (
              <Link to="/admin" className="font-medium text-slate-700 hover:text-primary-600 transition flex items-center gap-1"><LayoutDashboard size={20}/> Admin</Link>
            ) : (
              <Link to="/dashboard" className="font-medium text-slate-700 hover:text-primary-600 transition flex items-center gap-1"><User size={20}/> Dashboard</Link>
            )}
            
            <div className="bg-amber-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-sm flex items-center gap-1">
              <Award size={16} /> {user.points} pts
            </div>
            
            <button onClick={onLogout} className="text-slate-500 hover:text-red-500 transition"><LogOut size={20}/></button>
          </>
        ) : (
          <>
            <Link to="/login" className="font-medium text-slate-700 hover:text-primary-600 transition">Login</Link>
            <Link to="/register" className="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 transition shadow-sm">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) setUser(JSON.parse(savedUser));
    
    const savedCart = localStorage.getItem('cart');
    if (savedCart) setCart(JSON.parse(savedCart));
  }, []);

  const handleLogin = (userData, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/login';
  };

  const addToCart = (product, quantity) => {
    const newCart = [...cart];
    const existing = newCart.find(item => item.product.id === product.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      newCart.push({ product, quantity });
    }
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };
  
  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('cart');
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <Navigation user={user} cartCount={cartCount} onLogout={handleLogout} />
        <main className="flex-1 max-w-7xl w-full mx-auto p-6">
          <Routes>
            <Route path="/" element={<Catalog />} />
            <Route path="/product/:id" element={<ProductDetail addToCart={addToCart} user={user} />} />
            <Route path="/cart" element={<Cart cart={cart} setCart={setCart} />} />
            <Route path="/checkout" element={<Checkout cart={cart} clearCart={clearCart} user={user} />} />
            <Route path="/login" element={<Login onLogin={handleLogin} />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<UserDashboard user={user} />} />
            <Route path="/admin" element={<AdminDashboard user={user} />} />
          </Routes>
        </main>
        <footer className="bg-white border-t border-slate-200 py-8 text-center text-slate-500">
          <p>&copy; 2026 Marketing Kiosk. Powered by React & Electron.</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;
