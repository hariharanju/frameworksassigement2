import React, { useState, useEffect } from 'react';
import { admin as adminApi } from '../services/api';
import { 
  DollarSign, 
  Package, 
  Users, 
  FileCheck, 
  TrendingUp, 
  AlertTriangle, 
  ShoppingBag, 
  ChevronRight 
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await adminApi.getStats();
        setStats(data);
      } catch (err) {
        setError('Failed to fetch dashboard statistics.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <p className="text-rose-500 font-bold">{error || 'Unable to load dashboard'}</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen space-y-8">
      
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-dark-900 tracking-tight">Admin Dashboard</h1>
          <p className="text-sm text-slate-500 font-medium">Overview of database records and sales metrics.</p>
        </div>
        <div className="bg-emerald-50 text-emerald-700 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 border border-emerald-100 shadow-sm">
          <TrendingUp size={16} />
          <span>System Online & Synced</span>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Revenue */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Total Revenue</span>
            <span className="text-2xl font-black text-dark-900">₹{stats.totalRevenue}</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <DollarSign size={24} />
          </div>
        </div>

        {/* Total Medicines */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Total Medicines</span>
            <span className="text-2xl font-black text-dark-900">{stats.totalMedicines}</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Package size={24} />
          </div>
        </div>

        {/* Active Customers */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Customers</span>
            <span className="text-2xl font-black text-dark-900">{stats.totalCustomers}</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Users size={24} />
          </div>
        </div>

        {/* Pending Prescriptions */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Rx Pending</span>
            <span className="text-2xl font-black text-dark-900">{stats.pendingPrescriptionsCount}</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <FileCheck size={24} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Recent Orders List */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-slate-100">
            <h3 className="font-extrabold text-dark-800 text-lg flex items-center gap-2">
              <ShoppingBag size={20} className="text-primary-600" />
              Recent Orders
            </h3>
            <Link 
              to="/admin/orders" 
              className="text-xs font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1"
            >
              <span>View All</span>
              <ChevronRight size={14} />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 text-sm">
            {stats.recentOrders.length === 0 ? (
              <p className="text-slate-400 text-center py-6">No orders registered yet.</p>
            ) : (
              stats.recentOrders.map((order) => (
                <div key={order._id} className="py-4 first:pt-0 last:pb-0 flex justify-between items-center">
                  <div className="space-y-1">
                    <span className="font-bold text-dark-800 block text-xs font-mono">{order._id}</span>
                    <span className="text-xs text-slate-400">
                      by {order.userId?.name || 'Guest'} • {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="text-right space-y-1">
                    <span className="font-extrabold text-dark-900 block">₹{order.totalPrice}</span>
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                      order.orderStatus === 'Delivered'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                        : order.orderStatus === 'Cancelled'
                        ? 'bg-rose-50 text-rose-700 border-rose-100'
                        : 'bg-amber-50 text-amber-700 border-amber-100'
                    }`}>
                      {order.orderStatus}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Low Stock Alerts & Side Navigation Panel */}
        <div className="space-y-6">
          
          {/* Low Stock Warnings */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
            <h3 className="font-extrabold text-dark-800 text-base flex items-center gap-2">
              <AlertTriangle size={18} className="text-rose-500" />
              Low Stock Warnings
            </h3>

            <div className="divide-y divide-slate-100 text-xs">
              {stats.lowStock.length === 0 ? (
                <p className="text-emerald-600 font-semibold py-4 text-center">All inventory stocks are healthy!</p>
              ) : (
                stats.lowStock.map((med) => (
                  <div key={med._id} className="py-3 flex justify-between items-center">
                    <div>
                      <strong className="block text-dark-800">{med.name}</strong>
                      <span className="text-slate-400">by {med.brand || 'N/A'}</span>
                    </div>
                    <span className="bg-rose-50 text-rose-700 font-extrabold px-2.5 py-1 rounded-xl">
                      {med.stock} left
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quick Menu */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-200 space-y-3">
            <h3 className="font-extrabold text-dark-800 text-sm pb-2 border-b border-slate-100">Management Panel</h3>
            <div className="flex flex-col space-y-1.5 text-sm font-semibold">
              <Link to="/admin/medicines" className="block py-2.5 px-3 rounded-xl hover:bg-white text-dark-700 hover:text-primary-600 transition-colors">
                Manage Medicines
              </Link>
              <Link to="/admin/orders" className="block py-2.5 px-3 rounded-xl hover:bg-white text-dark-700 hover:text-primary-600 transition-colors">
                Manage Orders & Rx
              </Link>
              <Link to="/admin/users" className="block py-2.5 px-3 rounded-xl hover:bg-white text-dark-700 hover:text-primary-600 transition-colors">
                Customer List
              </Link>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
