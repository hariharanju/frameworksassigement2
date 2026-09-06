import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { orders as ordersApi } from '../services/api';
import { 
  ShoppingBag, 
  Clock, 
  MapPin, 
  CheckCircle, 
  AlertCircle, 
  Truck, 
  Package, 
  FileCheck 
} from 'lucide-react';

const getStatusDetails = (status) => {
  switch (status) {
    case 'Prescription Verification':
      return { step: 1, label: 'Prescription Verification', desc: 'Pharmacist checking doctor upload', color: 'text-amber-500 bg-amber-50 border-amber-100' };
    case 'Processing':
      return { step: 2, label: 'Processing', desc: 'Preparing and packaging items', color: 'text-blue-500 bg-blue-50 border-blue-100' };
    case 'Shipped':
      return { step: 3, label: 'Shipped', desc: 'Order is on its way to your city', color: 'text-indigo-500 bg-indigo-50 border-indigo-100' };
    case 'Delivered':
      return { step: 4, label: 'Delivered', desc: 'Package dropped off successfully', color: 'text-emerald-500 bg-emerald-50 border-emerald-100' };
    case 'Cancelled':
      return { step: 0, label: 'Cancelled', desc: 'Order rejected or cancelled', color: 'text-rose-500 bg-rose-50 border-rose-100' };
    default:
      return { step: 2, label: 'Processing', desc: 'Preparing order', color: 'text-blue-500 bg-blue-50' };
  }
};

export default function Orders() {
  const [searchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const showSuccessAlert = searchParams.get('success') === 'true';

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await ordersApi.myOrders();
        setOrders(data);
      } catch (err) {
        setError('Failed to fetch order history.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen">
      
      {/* Success notification banner */}
      {showSuccessAlert && (
        <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-6 rounded-3xl mb-8 flex items-center space-x-4 shadow-sm">
          <CheckCircle size={28} className="text-emerald-600 shrink-0 animate-bounce" />
          <div>
            <h3 className="font-extrabold text-base">Payment Successful!</h3>
            <p className="text-sm text-emerald-700 mt-1">
              Your order has been placed successfully. You can monitor its dispatch progress on this page.
            </p>
          </div>
        </div>
      )}

      <h1 className="text-3xl font-extrabold text-dark-900 tracking-tight mb-8">Your Order History</h1>

      {error && (
        <div className="bg-rose-50 border border-rose-100 text-rose-600 p-4 rounded-2xl text-sm font-semibold mb-6">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="glass-panel p-16 rounded-3xl text-center space-y-6 max-w-lg mx-auto border border-slate-100">
          <div className="w-16 h-16 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto">
            <ShoppingBag size={28} />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-dark-800">No Orders Yet</h2>
            <p className="text-sm text-slate-500">
              When you purchase medicines, they will appear here along with tracking coordinates.
            </p>
          </div>
          <Link
            to="/medicines"
            className="inline-flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold px-6 py-3 rounded-xl shadow-md transition-all text-sm"
          >
            <span>Browse Catalog</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {orders.map((order) => {
            const statusInfo = getStatusDetails(order.orderStatus);

            return (
              <div 
                key={order._id} 
                className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden"
              >
                {/* Order Top Panel Header */}
                <div className="bg-slate-50/50 p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs font-semibold text-slate-500">
                  <div className="flex flex-wrap gap-x-6 gap-y-2">
                    <div>
                      <span className="block text-[10px] text-slate-400 uppercase tracking-wider">Order Date</span>
                      <span className="text-dark-800 font-bold">{new Date(order.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-400 uppercase tracking-wider">Order ID</span>
                      <span className="text-dark-800 font-bold font-mono">{order._id}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-400 uppercase tracking-wider">Payment Status</span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full font-bold uppercase text-[9px] border ${
                        order.paymentDetails?.status === 'Paid'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          : 'bg-amber-50 text-amber-700 border-amber-100'
                      }`}>
                        {order.paymentDetails?.status || 'Pending'}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] text-slate-400 uppercase tracking-wider">Total Price</span>
                    <span className="text-lg font-extrabold text-primary-700">₹{order.totalPrice}</span>
                  </div>
                </div>

                {/* Tracking Progress Bar */}
                {statusInfo.step > 0 && (
                  <div className="p-6 md:px-8 border-b border-slate-100">
                    <div className="max-w-3xl mx-auto py-4">
                      {/* Timeline bar indicator */}
                      <div className="relative">
                        <div className="absolute inset-0 flex items-center" aria-hidden="true">
                          <div className="w-full bg-slate-200 h-1 rounded-full"></div>
                        </div>
                        {/* Progress line */}
                        <div className="absolute inset-0 flex items-center" aria-hidden="true">
                          <div 
                            className="bg-primary-600 h-1 rounded-full transition-all duration-500"
                            style={{ width: `${((statusInfo.step - 1) / 3) * 100}%` }}
                          ></div>
                        </div>

                        {/* Nodes */}
                        <div className="relative flex justify-between">
                          {[
                            { step: 1, icon: FileCheck, label: 'Rx Checked' },
                            { step: 2, icon: Clock, label: 'Processing' },
                            { step: 3, icon: Truck, label: 'Shipped' },
                            { step: 4, icon: Package, label: 'Delivered' }
                          ].map((node) => {
                            const IconComponent = node.icon;
                            const isActive = statusInfo.step >= node.step;
                            return (
                              <div key={node.step} className="flex flex-col items-center">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center border z-10 transition-all ${
                                  isActive
                                    ? 'bg-primary-600 border-primary-600 text-white shadow-md shadow-primary-100'
                                    : 'bg-white border-slate-200 text-slate-400'
                                }`}>
                                  <IconComponent size={14} />
                                </div>
                                <span className={`text-[10px] font-bold mt-2 ${
                                  isActive ? 'text-primary-700 font-extrabold' : 'text-slate-400'
                                }`}>
                                  {node.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Details layout: Items & Delivery address side by side */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
                  {/* Items */}
                  <div className="lg:col-span-2 space-y-3">
                    <h4 className="font-bold text-dark-800 text-sm mb-2">Order Items</h4>
                    {order.items.map((item, idx) => (
                      <div 
                        key={idx} 
                        className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100"
                      >
                        <div>
                          <h5 className="font-bold text-dark-800 text-xs">{item.name}</h5>
                          <span className="text-[10px] text-slate-400 font-semibold">Qty: {item.quantity}</span>
                        </div>
                        <span className="font-extrabold text-dark-800 text-xs">₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  {/* Delivery address */}
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-4 text-xs font-semibold text-dark-700">
                    <h4 className="font-bold text-dark-800 text-sm flex items-center gap-1.5">
                      <MapPin size={16} className="text-primary-600" />
                      Delivery Address
                    </h4>
                    <div className="space-y-1 text-slate-500 font-medium">
                      <p className="text-dark-800 font-bold">{order.shippingAddress?.street}</p>
                      <p>{order.shippingAddress?.city}, {order.shippingAddress?.state}</p>
                      <p>PIN: {order.shippingAddress?.zipCode}</p>
                      <p className="mt-2 text-dark-700 font-bold">Phone: {order.shippingAddress?.phone}</p>
                    </div>

                    <div className={`mt-4 p-3 border rounded-xl flex items-start gap-2 ${statusInfo.color}`}>
                      <AlertCircle size={16} className="shrink-0 mt-0.5" />
                      <div>
                        <strong className="block font-bold">Status: {statusInfo.label}</strong>
                        <p className="text-[10px] opacity-80 mt-0.5">{statusInfo.desc}</p>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
