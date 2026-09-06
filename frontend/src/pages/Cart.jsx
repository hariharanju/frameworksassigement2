import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { Trash2, ShoppingBag, Plus, Minus, ArrowRight, ShieldCheck } from 'lucide-react';

export default function Cart() {
  const navigate = useNavigate();
  const { 
    cartItems, 
    loading, 
    updateCartQty, 
    removeFromCart, 
    cartTotalPrice 
  } = useContext(CartContext);

  const handleQtyChange = async (itemId, currentQty, type) => {
    const nextQty = type === 'inc' ? currentQty + 1 : currentQty - 1;
    await updateCartQty(itemId, nextQty);
  };

  const deliveryCharges = cartTotalPrice > 500 ? 0 : 50;
  const estimatedTax = Math.round(cartTotalPrice * 0.18); // 18% GST estimate
  const grandTotal = cartTotalPrice + deliveryCharges + estimatedTax;

  if (loading && cartItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen">
      <h1 className="text-3xl font-extrabold text-dark-900 tracking-tight mb-8">Shopping Cart</h1>

      {cartItems.length === 0 ? (
        <div className="glass-panel p-16 rounded-3xl text-center space-y-6 max-w-lg mx-auto border border-slate-100">
          <div className="w-16 h-16 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto">
            <ShoppingBag size={28} />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-dark-800">Your Cart is Empty</h2>
            <p className="text-sm text-slate-500">
              Looks like you haven't added any medicines yet. Browse our medical catalogue to select prescriptions.
            </p>
          </div>
          <Link
            to="/medicines"
            className="inline-flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold px-6 py-3 rounded-xl shadow-md transition-all text-sm"
          >
            <span>Browse Medicines</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Cart items list */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => {
              if (!item.medicineId) return null;
              const med = item.medicineId;
              const itemPrice = med.discountPrice || med.price;

              return (
                <div 
                  key={item._id} 
                  className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4"
                >
                  <div className="flex items-center space-x-4 w-full sm:w-auto">
                    {/* Item Image */}
                    <div className="bg-slate-50 rounded-xl p-2 h-16 w-16 flex items-center justify-center shrink-0">
                      <img 
                        src={med.image || 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=600&auto=format&fit=crop'} 
                        alt={med.name} 
                        className="object-contain h-full w-full"
                      />
                    </div>
                    {/* Item Info */}
                    <div className="space-y-1">
                      {med.prescriptionRequired && (
                        <span className="inline-block bg-rose-50 text-rose-600 border border-rose-100 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">
                          Rx Required
                        </span>
                      )}
                      <h3 className="font-bold text-dark-800 text-sm hover:text-primary-600 transition-colors">
                        <Link to={`/medicines/${med._id}`}>{med.name}</Link>
                      </h3>
                      <p className="text-xs text-slate-400">by {med.brand || med.manufacturer} • {med.packSize}</p>
                    </div>
                  </div>

                  {/* Quantity & Actions row */}
                  <div className="flex items-center justify-between w-full sm:w-auto gap-8">
                    {/* Qty Counter */}
                    <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 justify-between w-24">
                      <button 
                        onClick={() => handleQtyChange(med._id, item.quantity, 'dec')}
                        disabled={item.quantity <= 1}
                        className="w-6 h-6 rounded-lg bg-white hover:bg-slate-50 flex items-center justify-center text-dark-700 shadow-sm disabled:opacity-50 transition-all"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="font-extrabold text-dark-800 text-sm">{item.quantity}</span>
                      <button 
                        onClick={() => handleQtyChange(med._id, item.quantity, 'inc')}
                        disabled={item.quantity >= med.stock}
                        className="w-6 h-6 rounded-lg bg-white hover:bg-slate-50 flex items-center justify-center text-dark-700 shadow-sm disabled:opacity-50 transition-all"
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    {/* Price and delete button */}
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <span className="font-extrabold text-dark-800 text-base">₹{itemPrice * item.quantity}</span>
                        {item.quantity > 1 && (
                          <span className="block text-[10px] text-slate-400">₹{itemPrice} each</span>
                        )}
                      </div>
                      <button
                        onClick={() => removeFromCart(med._id)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                        title="Remove Item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pricing Summary Sidepanel */}
          <div className="space-y-6">
            <div className="glass-panel p-6 rounded-3xl border border-slate-200 space-y-6">
              <h3 className="font-extrabold text-dark-800 text-base pb-3 border-b border-slate-100">Order Summary</h3>

              <div className="space-y-3 text-sm font-medium">
                <div className="flex justify-between text-slate-500">
                  <span>Price ({cartItems.length} items)</span>
                  <span className="text-dark-800">₹{cartTotalPrice}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Estimated GST (18%)</span>
                  <span className="text-dark-800">₹{estimatedTax}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Delivery Charges</span>
                  {deliveryCharges === 0 ? (
                    <span className="text-emerald-600 font-bold">FREE</span>
                  ) : (
                    <span className="text-dark-800">₹{deliveryCharges}</span>
                  )}
                </div>
                {deliveryCharges > 0 && (
                  <p className="text-[10px] text-slate-400 italic">
                    Add ₹{500 - cartTotalPrice} more to get FREE Delivery!
                  </p>
                )}
              </div>

              <hr className="border-slate-100" />

              <div className="flex justify-between items-baseline font-extrabold text-dark-800">
                <span className="text-base">Grand Total</span>
                <span className="text-2xl text-primary-700">₹{grandTotal}</span>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full py-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-2xl shadow-lg shadow-primary-200 hover:shadow-xl transition-all flex items-center justify-center space-x-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight size={18} />
              </button>
            </div>

            {/* Security banner */}
            <div className="flex items-start space-x-3 text-xs text-slate-500 font-medium px-4">
              <ShieldCheck size={20} className="text-primary-600 shrink-0" />
              <p>
                Payments are processed through SSL encrypted gateways using sandbox validation models. Your transactions are safe.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
