import React, { useState, useEffect } from 'react';
import { admin as adminApi } from '../services/api';
import { Mail, Calendar, UserCheck, MapPin } from 'lucide-react';

export default function UsersManager() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const data = await adminApi.getCustomers();
        setCustomers(data);
      } catch (err) {
        setError('Failed to load registered customer database.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomers();
  }, []);

  if (loading && customers.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen space-y-6">
      
      {/* Title */}
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-3xl font-extrabold text-dark-900 tracking-tight">Active Customers</h1>
        <p className="text-sm text-slate-500 font-medium">Browse active customer accounts, address listings, and signup details.</p>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-100 text-rose-600 p-4 rounded-2xl text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Grid Table */}
      <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Registered On</th>
                <th className="px-6 py-4">Default Address Coordinates</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-dark-700 font-medium">
              {customers.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-10 text-center text-slate-400 font-medium">
                    No registered customers found.
                  </td>
                </tr>
              ) : (
                customers.map((cust) => (
                  <tr key={cust._id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 flex items-center space-x-2.5">
                      <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold">
                        {cust.name.charAt(0).toUpperCase()}
                      </div>
                      <strong className="text-dark-950 font-bold">{cust.name}</strong>
                    </td>
                    <td className="px-6 py-4">
                      <span className="flex items-center gap-1.5 text-slate-500 font-semibold font-mono">
                        <Mail size={14} className="text-slate-400" />
                        {cust.email}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="flex items-center gap-1.5 text-slate-500 font-semibold">
                        <Calendar size={14} className="text-slate-400" />
                        {new Date(cust.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {cust.address?.street ? (
                        <div className="flex items-start gap-1.5 text-slate-500 max-w-xs">
                          <MapPin size={14} className="text-slate-400 mt-0.5 shrink-0" />
                          <span className="truncate">
                            {cust.address.street}, {cust.address.city}, {cust.address.state}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-xs italic">No default address provided</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
