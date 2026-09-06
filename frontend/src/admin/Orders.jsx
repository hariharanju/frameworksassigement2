import React, { useState, useEffect } from 'react';
import { admin as adminApi } from '../services/api';
import { Eye, FileText, Check, X, ShieldAlert, Award } from 'lucide-react';

export default function OrdersManager() {
  const [orders, setOrders] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Modal for prescription zoom
  const [zoomRx, setZoomRx] = useState(null);

  const fetchOrdersAndRx = async () => {
    setLoading(true);
    setError(null);
    try {
      const ordersData = await adminApi.getOrders();
      setOrders(ordersData);
      
      const rxData = await adminApi.getPrescriptions();
      setPrescriptions(rxData);
    } catch (err) {
      setError('Failed to fetch administrator order database.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrdersAndRx();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await adminApi.updateOrderStatus(orderId, newStatus);
      fetchOrdersAndRx();
    } catch (err) {
      alert('Failed to update order status.');
    }
  };

  const handleVerifyRx = async (rxId, status) => {
    try {
      await adminApi.verifyPrescription(rxId, status);
      setZoomRx(null);
      fetchOrdersAndRx();
    } catch (err) {
      alert('Verification update failed.');
    }
  };

  if (loading && orders.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen space-y-8">
      
      {/* Title */}
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-3xl font-extrabold text-dark-900 tracking-tight">Orders & Verification</h1>
        <p className="text-sm text-slate-500 font-medium">Verify customer upload credentials and update shipment dispatches.</p>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-100 text-rose-600 p-4 rounded-2xl text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Main Tabbed Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Orders List Table (Left 2 columns) */}
        <div className="lg:col-span-2 bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
          <div className="p-6 border-b border-slate-100">
            <h3 className="font-extrabold text-dark-800 text-base">All Transactions</h3>
          </div>
          <div className="overflow-x-auto text-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">Order Details</th>
                  <th className="px-6 py-4">Total</th>
                  <th className="px-6 py-4">Payment</th>
                  <th className="px-6 py-4">Shipment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-dark-700 font-medium">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <strong className="block text-dark-900 font-mono text-xs">{order._id}</strong>
                        <span className="block text-xs text-slate-400">
                          User: {order.userId?.name || 'Guest'} ({order.userId?.email || 'N/A'})
                        </span>
                        <span className="block text-[11px] text-slate-500">
                          {new Date(order.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <strong className="text-dark-900 text-base">₹{order.totalPrice}</strong>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold border uppercase ${
                        order.paymentDetails?.status === 'Paid'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          : 'bg-amber-50 text-amber-700 border-amber-100'
                      }`}>
                        {order.paymentDetails?.status || 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={order.orderStatus}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-dark-800 font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500"
                      >
                        <option value="Prescription Verification">Prescription Verification</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Prescription Verification panel (Right 1 column) */}
        <div className="bg-white border border-slate-100 rounded-3xl shadow-sm p-6 space-y-6">
          <h3 className="font-extrabold text-dark-800 text-base flex items-center gap-2 pb-3 border-b border-slate-100">
            <FileText size={18} className="text-primary-600" />
            Rx Prescription Queue
          </h3>

          <div className="space-y-4">
            {prescriptions.length === 0 ? (
              <p className="text-slate-400 text-xs py-4 text-center">No prescriptions uploaded yet.</p>
            ) : (
              prescriptions.map((rx) => (
                <div 
                  key={rx._id} 
                  className="bg-slate-50 border border-slate-100 rounded-2xl p-4 space-y-3 text-xs"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <strong className="block text-dark-800">{rx.userId?.name || 'Customer'}</strong>
                      <span className="text-[10px] text-slate-400">OrderID: ...{rx.associatedOrderId?._id.slice(-6)}</span>
                    </div>
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold border uppercase ${
                      rx.status === 'Approved'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                        : rx.status === 'Rejected'
                        ? 'bg-rose-50 text-rose-700 border-rose-100'
                        : 'bg-amber-50 text-amber-700 border-amber-100'
                    }`}>
                      {rx.status}
                    </span>
                  </div>

                  <div className="flex justify-between items-center pt-2">
                    <button
                      onClick={() => setZoomRx(rx)}
                      className="inline-flex items-center space-x-1 font-bold text-primary-600 hover:underline"
                    >
                      <Eye size={14} />
                      <span>Inspect Slip</span>
                    </button>

                    {rx.status === 'Pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleVerifyRx(rx._id, 'Approved')}
                          className="bg-emerald-600 text-white p-1.5 rounded-lg hover:bg-emerald-700 transition-colors"
                          title="Approve"
                        >
                          <Check size={14} />
                        </button>
                        <button
                          onClick={() => handleVerifyRx(rx._id, 'Rejected')}
                          className="bg-rose-600 text-white p-1.5 rounded-lg hover:bg-rose-700 transition-colors"
                          title="Reject"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Prescription Inspector Modal */}
      {zoomRx && (
        <div className="fixed inset-0 z-50 bg-dark-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-6 shadow-2xl relative">
            <button
              onClick={() => setZoomRx(null)}
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-dark-700 hover:bg-slate-100 rounded-xl transition-all"
            >
              <X size={20} />
            </button>

            <h3 className="text-xl font-extrabold text-dark-900">Inspect Doctor Slip</h3>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
              Uploaded by: {zoomRx.userId?.name}
            </p>

            <div className="bg-slate-50 border border-slate-100 rounded-2xl overflow-hidden h-[300px] flex items-center justify-center p-4">
              <img 
                src={zoomRx.imagePath} 
                alt="Uploaded Prescription" 
                className="object-contain max-h-full max-w-full"
              />
            </div>

            {zoomRx.status === 'Pending' ? (
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => handleVerifyRx(zoomRx._id, 'Approved')}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5"
                >
                  <Award size={18} />
                  <span>Approve & Clear</span>
                </button>
                <button
                  onClick={() => handleVerifyRx(zoomRx._id, 'Rejected')}
                  className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5"
                >
                  <ShieldAlert size={18} />
                  <span>Reject & Cancel</span>
                </button>
              </div>
            ) : (
              <p className="text-center text-xs text-slate-400 font-semibold italic">
                Prescription has been processed as: {zoomRx.status.toUpperCase()}
              </p>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
