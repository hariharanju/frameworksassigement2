import React, { useContext, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { 
  ShoppingBag, 
  User as UserIcon, 
  LogOut, 
  LayoutDashboard, 
  Menu, 
  X, 
  PlusCircle, 
  Activity 
} from 'lucide-react';

export default function Navbar() {
  const { user, logoutUser } = useContext(AuthContext);
  const { cartItemsCount } = useContext(CartContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logoutUser();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 glass-panel shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="bg-primary-600 text-white p-2 rounded-xl shadow-md shadow-primary-200 flex items-center justify-center">
                <Activity size={20} className="pulse-subtle" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-primary-700 to-emerald-500 bg-clip-text text-transparent">
                Apothecary
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              to="/medicines" 
              className={`font-medium transition-colors ${
                isActive('/medicines') 
                  ? 'text-primary-600' 
                  : 'text-dark-600 hover:text-primary-600'
              }`}
            >
              Medicines
            </Link>
            
            {user && (
              <Link 
                to="/orders" 
                className={`font-medium transition-colors ${
                  isActive('/orders') 
                    ? 'text-primary-600' 
                    : 'text-dark-600 hover:text-primary-600'
                }`}
              >
                Track Orders
              </Link>
            )}

            {user?.isAdmin && (
              <Link 
                to="/admin/dashboard" 
                className="flex items-center space-x-1 text-amber-600 hover:text-amber-700 font-medium transition-colors"
              >
                <LayoutDashboard size={16} />
                <span>Admin Portal</span>
              </Link>
            )}
          </div>

          {/* User Controls */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Cart Icon */}
            <Link 
              to="/cart" 
              className="relative p-2 text-dark-600 hover:text-primary-600 hover:bg-white/50 rounded-xl transition-all"
            >
              <ShoppingBag size={22} />
              {cartItemsCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/3 -translate-y-1/3 bg-primary-500 rounded-full">
                  {cartItemsCount}
                </span>
              )}
            </Link>

            {/* Profile / Auth */}
            {user ? (
              <div className="flex items-center space-x-3">
                <Link 
                  to="/profile" 
                  className="flex items-center space-x-2 p-1.5 hover:bg-white/50 rounded-xl transition-all"
                >
                  <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-dark-700">{user.name.split(' ')[0]}</span>
                </Link>
                <button 
                  onClick={handleLogout}
                  className="p-2 text-dark-500 hover:text-rose-600 hover:bg-white/50 rounded-xl transition-all"
                  title="Logout"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link 
                  to="/login" 
                  className="text-sm font-semibold text-dark-700 hover:text-primary-600 px-4 py-2"
                >
                  Sign In
                </Link>
                <Link 
                  to="/register" 
                  className="text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 px-4 py-2 rounded-xl shadow-md shadow-primary-200 transition-all"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <Link 
              to="/cart" 
              className="relative p-2 mr-2 text-dark-600 hover:text-primary-600"
            >
              <ShoppingBag size={22} />
              {cartItemsCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/3 -translate-y-1/3 bg-primary-500 rounded-full">
                  {cartItemsCount}
                </span>
              )}
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-dark-600 hover:text-primary-600 focus:outline-none"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-panel border-t border-slate-100 px-4 pt-2 pb-4 space-y-2">
          <Link
            to="/medicines"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-base font-medium text-dark-700 hover:bg-primary-50 hover:text-primary-600"
          >
            Medicines
          </Link>
          
          {user && (
            <Link
              to="/orders"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-base font-medium text-dark-700 hover:bg-primary-50 hover:text-primary-600"
            >
              Track Orders
            </Link>
          )}

          {user?.isAdmin && (
            <Link
              to="/admin/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-base font-medium text-amber-600 hover:bg-amber-50"
            >
              Admin Portal
            </Link>
          )}

          <div className="border-t border-slate-100 pt-2 mt-2">
            {user ? (
              <div className="space-y-2">
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-2 px-3 py-2 rounded-xl text-base font-medium text-dark-700 hover:bg-primary-50"
                >
                  <UserIcon size={18} />
                  <span>Profile ({user.name})</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center space-x-2 px-3 py-2 rounded-xl text-base font-medium text-rose-600 hover:bg-rose-50"
                >
                  <LogOut size={18} />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col space-y-2 px-3">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2 text-dark-700 font-semibold hover:bg-slate-50 rounded-xl"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2 bg-primary-600 text-white font-semibold rounded-xl"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
