import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { medicines as medicinesApi } from '../services/api';
import { CartContext } from '../context/CartContext';
import { 
  ArrowLeft, 
  ShoppingCart, 
  ShieldCheck, 
  Plus, 
  Minus, 
  Calendar, 
  Award, 
  AlertTriangle 
} from 'lucide-react';

export default function MedicineDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);

  const [medicine, setMedicine] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [addSuccess, setAddSuccess] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await medicinesApi.details(id);
        setMedicine(data);
      } catch (err) {
        setError('Medicine details could not be found.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  const handleQtyChange = (type) => {
    if (type === 'inc') {
      if (quantity < (medicine?.stock || 1)) setQuantity(quantity + 1);
    } else {
      if (quantity > 1) setQuantity(quantity - 1);
    }
  };

  const handleAddToCart = async () => {
    if (!medicine) return;
    setAdding(true);
    try {
      await addToCart(medicine._id, quantity);
      setAddSuccess(true);
      setTimeout(() => setAddSuccess(false), 2000);
    } catch (err) {
      alert(err.message || 'Failed to add item to cart.');
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error || !medicine) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-dark-800">{error || 'Medicine Not Found'}</h2>
        <Link to="/medicines" className="inline-flex items-center space-x-2 text-primary-600 font-semibold hover:underline">
          <ArrowLeft size={16} />
          <span>Back to catalogue</span>
        </Link>
      </div>
    );
  }

  // Calculate discount percentage if discount price exists
  const discountPercent = medicine.discountPrice
    ? Math.round(((medicine.price - medicine.discountPrice) / medicine.price) * 100)
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen">
      {/* Breadcrumb / Back button */}
      <div className="mb-8">
        <Link 
          to="/medicines" 
          className="inline-flex items-center space-x-2 text-sm font-semibold text-dark-500 hover:text-primary-600 transition-colors"
        >
          <ArrowLeft size={16} />
          <span>Back to Medicines</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white p-6 sm:p-10 rounded-3xl border border-slate-100 shadow-sm">
        {/* Left Side: Product Image */}
        <div className="space-y-6">
          <div className="bg-slate-50 rounded-3xl p-8 flex items-center justify-center relative overflow-hidden h-[400px]">
            {discountPercent > 0 && (
              <span className="absolute top-4 left-4 bg-emerald-600 text-white text-xs font-extrabold px-3 py-1.5 rounded-xl uppercase tracking-wider">
                {discountPercent}% OFF
              </span>
            )}
            {medicine.prescriptionRequired && (
              <span className="absolute top-4 right-4 bg-rose-50 text-rose-600 border border-rose-100 text-xs font-bold px-3 py-1.5 rounded-xl uppercase tracking-wider">
                Rx Required
              </span>
            )}
            <img 
              src={medicine.image || 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=600&auto=format&fit=crop'} 
              alt={medicine.name} 
              className="object-contain h-full max-h-[300px] w-full"
            />
          </div>

          {/* Core USP Badges */}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 bg-slate-50 rounded-2xl flex flex-col items-center text-center space-y-1">
              <ShieldCheck size={20} className="text-primary-600" />
              <span className="text-[10px] font-bold text-dark-700">100% Genuine</span>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl flex flex-col items-center text-center space-y-1">
              <Award size={20} className="text-amber-600" />
              <span className="text-[10px] font-bold text-dark-700">Quality Certified</span>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl flex flex-col items-center text-center space-y-1">
              <Calendar size={20} className="text-blue-600" />
              <span className="text-[10px] font-bold text-dark-700">Expiry Checked</span>
            </div>
          </div>
        </div>

        {/* Right Side: Product Details */}
        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            {/* Category */}
            <span className="text-xs font-bold uppercase tracking-wider text-primary-600 bg-primary-50 px-3 py-1 rounded-xl">
              {medicine.category}
            </span>

            {/* Name */}
            <h1 className="text-3xl sm:text-4xl font-extrabold text-dark-900 tracking-tight leading-tight">
              {medicine.name}
            </h1>

            {/* Sub-details */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500 font-medium">
              <span>Brand: <strong className="text-dark-700">{medicine.brand || 'N/A'}</strong></span>
              <span>•</span>
              <span>Manufacturer: <strong className="text-dark-700">{medicine.manufacturer || 'N/A'}</strong></span>
              <span>•</span>
              <span>Rating: <strong className="text-emerald-600">{medicine.rating?.rate} ★</strong> ({medicine.rating?.count} reviews)</span>
            </div>

            {/* Chemical Generic composition */}
            {medicine.genericName && (
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1">
                  Chemical Generic Name
                </span>
                <span className="text-sm font-semibold text-dark-700 italic">
                  {medicine.genericName}
                </span>
              </div>
            )}

            {/* Pricing Section */}
            <div className="pt-2">
              {medicine.discountPrice ? (
                <div className="space-y-1">
                  <div className="flex items-baseline space-x-3">
                    <span className="text-3xl font-extrabold text-dark-900">₹{medicine.discountPrice}</span>
                    <span className="text-lg text-slate-400 line-through">₹{medicine.price}</span>
                  </div>
                  <p className="text-xs font-semibold text-emerald-600">
                    You save ₹{(medicine.price - medicine.discountPrice).toFixed(2)} ({discountPercent}% Off)
                  </p>
                </div>
              ) : (
                <span className="text-3xl font-extrabold text-dark-900">₹{medicine.price}</span>
              )}
            </div>

            {/* Prescription warnings */}
            {medicine.prescriptionRequired && (
              <div className="bg-rose-50/50 border border-rose-100 p-4 rounded-2xl flex items-start space-x-3 text-rose-700 text-xs">
                <AlertTriangle size={18} className="shrink-0 text-rose-500 mt-0.5" />
                <div>
                  <strong className="block font-bold">Prescription Required</strong>
                  You must upload a valid physician's prescription during checkout to finalize this purchase.
                </div>
              </div>
            )}

            {/* Detailed metadata list */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-sm">
              <div>
                <span className="text-slate-400 text-xs block">PACK SIZE</span>
                <span className="font-semibold text-dark-800">{medicine.packSize || 'N/A'}</span>
              </div>
              <div>
                <span className="text-slate-400 text-xs block">DOSAGE GUIDELINE</span>
                <span className="font-semibold text-dark-800">{medicine.dosage || 'As directed by physician'}</span>
              </div>
              {medicine.expiryDate && (
                <div className="col-span-2">
                  <span className="text-slate-400 text-xs block">EXPIRY DATE</span>
                  <span className="font-semibold text-dark-800">
                    {new Date(medicine.expiryDate).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                    })}
                  </span>
                </div>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2 pt-2">
              <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Description</span>
              <p className="text-sm text-dark-600 leading-relaxed">
                {medicine.description || 'No description provided.'}
              </p>
            </div>
          </div>

          {/* Add to Cart Section */}
          <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row gap-4 items-center">
            {medicine.stock > 0 ? (
              <>
                {/* Quantity counter */}
                <div className="flex items-center bg-slate-100 p-1.5 rounded-2xl border border-slate-200 w-32 justify-between">
                  <button 
                    onClick={() => handleQtyChange('dec')}
                    className="w-8 h-8 rounded-xl bg-white hover:bg-slate-50 flex items-center justify-center text-dark-700 shadow-sm transition-all"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="font-extrabold text-dark-800 text-base">{quantity}</span>
                  <button 
                    onClick={() => handleQtyChange('inc')}
                    className="w-8 h-8 rounded-xl bg-white hover:bg-slate-50 flex items-center justify-center text-dark-700 shadow-sm transition-all"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                {/* Add to Cart button */}
                <button
                  onClick={handleAddToCart}
                  disabled={adding}
                  className={`w-full sm:flex-1 py-4 rounded-2xl font-bold flex items-center justify-center space-x-2 shadow-lg transition-all ${
                    addSuccess
                      ? 'bg-emerald-600 text-white shadow-emerald-100'
                      : 'bg-primary-600 hover:bg-primary-700 text-white shadow-primary-100 hover:shadow-lg disabled:opacity-50'
                  }`}
                >
                  <ShoppingCart size={18} />
                  <span>
                    {adding ? 'Adding...' : addSuccess ? 'Successfully Added!' : 'Add to Cart'}
                  </span>
                </button>
              </>
            ) : (
              <button
                disabled
                className="w-full py-4 bg-slate-100 text-slate-400 font-bold rounded-2xl cursor-not-allowed text-center"
              >
                Currently Out of Stock
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
