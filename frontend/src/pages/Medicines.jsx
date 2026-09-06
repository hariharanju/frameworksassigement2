import React, { useState, useEffect, useContext } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { medicines as medicinesApi } from '../services/api';
import { CartContext } from '../context/CartContext';
import { Search, SlidersHorizontal, ShoppingCart, Info, RotateCcw } from 'lucide-react';

const categories = ['All', 'Pain Relief', 'Antibiotics', 'Heart Health', 'Diabetes', 'Digestion', 'Allergy Relief'];

export default function Medicines() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useContext(CartContext);

  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Cart adding states to show loading spinner per product
  const [addingId, setAddingId] = useState(null);
  const [addSuccessId, setAddSuccessId] = useState(null);

  // Filters state mapping parameters from query string
  const searchQuery = searchParams.get('search') || '';
  const categoryQuery = searchParams.get('category') || 'All';
  const rxQuery = searchParams.get('rx') || '';
  const minPriceQuery = searchParams.get('minPrice') || '';
  const maxPriceQuery = searchParams.get('maxPrice') || '';

  const fetchMedicinesList = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (searchQuery) params.search = searchQuery;
      if (categoryQuery && categoryQuery !== 'All') params.category = categoryQuery;
      if (rxQuery) params.prescriptionRequired = rxQuery;
      if (minPriceQuery) params.minPrice = minPriceQuery;
      if (maxPriceQuery) params.maxPrice = maxPriceQuery;

      const data = await medicinesApi.list(params);
      setMedicines(data);
    } catch (err) {
      setError('Could not load medicines list. Please verify server connection.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicinesList();
  }, [searchParams]);

  const updateFilters = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value === '' || value === 'All') {
      newParams.delete(key);
    } else {
      newParams.set(key, value);
    }
    setSearchParams(newParams);
  };

  const clearFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const handleAddToCart = async (id) => {
    setAddingId(id);
    try {
      await addToCart(id, 1);
      setAddSuccessId(id);
      setTimeout(() => setAddSuccessId(null), 2000);
    } catch (err) {
      alert(err.message || 'Failed to add item to cart.');
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen">
      {/* Search Header */}
      <div className="mb-10 text-center space-y-4">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-dark-900 tracking-tight">Medicine Catalogue</h1>
        <p className="text-sm text-slate-500 max-w-lg mx-auto">
          Search over certified pharmaceuticals and therapeutic supplements approved by expert health panels.
        </p>

        {/* Big Search Input */}
        <div className="max-w-2xl mx-auto relative flex items-center bg-white border border-slate-200 rounded-2xl p-1.5 shadow-sm text-dark-800 focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-transparent transition-all">
          <div className="pl-3 text-slate-400">
            <Search size={20} />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => updateFilters('search', e.target.value)}
            placeholder="Type brand name, active molecule generic name, dosage..."
            className="w-full pl-3 pr-4 py-2 bg-transparent text-sm text-dark-800 placeholder-slate-400 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Panel */}
        <aside className="lg:col-span-1 space-y-6">
          <div className="glass-panel p-6 rounded-3xl space-y-6 border border-slate-200">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <span className="font-extrabold text-dark-800 text-base flex items-center gap-2">
                <SlidersHorizontal size={18} className="text-primary-600" />
                Filters
              </span>
              {(searchQuery || categoryQuery !== 'All' || rxQuery || minPriceQuery || maxPriceQuery) && (
                <button
                  onClick={clearFilters}
                  className="text-xs text-rose-500 hover:text-rose-600 font-semibold flex items-center gap-1"
                >
                  <RotateCcw size={12} />
                  Reset
                </button>
              )}
            </div>

            {/* Category Filter */}
            <div className="space-y-3">
              <h3 className="font-bold text-dark-800 text-sm">Therapeutic Category</h3>
              <div className="flex flex-col space-y-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => updateFilters('category', cat)}
                    className={`text-left text-sm px-3 py-2 rounded-xl transition-all font-medium ${
                      categoryQuery === cat
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-dark-600 hover:bg-slate-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Prescription Requirement */}
            <div className="space-y-3 pt-2">
              <h3 className="font-bold text-dark-800 text-sm">Prescription Required</h3>
              <div className="grid grid-cols-3 gap-2 bg-slate-50 p-1 rounded-xl">
                {[
                  { label: 'All', value: '' },
                  { label: 'Yes', value: 'true' },
                  { label: 'No', value: 'false' },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    onClick={() => updateFilters('rx', opt.value)}
                    className={`text-center py-1.5 text-xs font-semibold rounded-lg transition-all ${
                      rxQuery === opt.value
                        ? 'bg-white text-primary-700 shadow-sm'
                        : 'text-dark-500 hover:text-dark-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div className="space-y-3 pt-2">
              <h3 className="font-bold text-dark-800 text-sm">Max Price (INR)</h3>
              <input
                type="range"
                min="0"
                max="500"
                step="10"
                value={maxPriceQuery || '500'}
                onChange={(e) => updateFilters('maxPrice', e.target.value)}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
              />
              <div className="flex justify-between text-xs font-semibold text-slate-500">
                <span>₹0</span>
                <span className="text-primary-700">Up to ₹{maxPriceQuery || '500'}</span>
                <span>₹500</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Medicines Grid */}
        <main className="lg:col-span-3">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="animate-pulse bg-white border border-slate-100 rounded-3xl p-6 h-96 space-y-4">
                  <div className="bg-slate-200 h-44 w-full rounded-2xl"></div>
                  <div className="h-4 bg-slate-200 rounded w-2/3"></div>
                  <div className="h-4 bg-slate-200 rounded w-1/3"></div>
                  <div className="h-10 bg-slate-200 rounded w-full mt-4"></div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="glass-panel p-8 rounded-3xl text-center space-y-4 border border-rose-100">
              <p className="text-rose-500 font-semibold">{error}</p>
              <button
                onClick={fetchMedicinesList}
                className="bg-primary-600 text-white font-semibold px-6 py-2 rounded-xl"
              >
                Retry Connection
              </button>
            </div>
          ) : medicines.length === 0 ? (
            <div className="glass-panel p-12 rounded-3xl text-center space-y-4 border border-slate-100">
              <Info size={40} className="mx-auto text-slate-400" />
              <h3 className="font-extrabold text-dark-800 text-xl">No Medicines Found</h3>
              <p className="text-sm text-slate-500 max-w-sm mx-auto">
                We couldn't find matches for the selected filters. Try broadening your keywords or clearing the filter pane.
              </p>
              <button
                onClick={clearFilters}
                className="bg-primary-600 hover:bg-primary-700 text-white font-semibold px-6 py-2.5 rounded-xl transition-all"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {medicines.map((med) => (
                <div
                  key={med._id}
                  className="group bg-white rounded-3xl p-5 border border-slate-100 flex flex-col justify-between hover:shadow-lg relative transition-all"
                >
                  {/* Prescription required badge */}
                  {med.prescriptionRequired && (
                    <span className="absolute top-4 right-4 bg-rose-50 text-rose-600 border border-rose-100 text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider z-10">
                      Rx Required
                    </span>
                  )}
                  
                  <div>
                    {/* Item Image */}
                    <Link to={`/medicines/${med._id}`}>
                      <div className="bg-slate-50 rounded-2xl h-44 overflow-hidden flex items-center justify-center p-4 mb-4">
                        <img
                          src={med.image || 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=600&auto=format&fit=crop'}
                          alt={med.name}
                          className="object-contain h-full w-full group-hover:scale-105 transition-transform"
                        />
                      </div>
                    </Link>

                    {/* Category Label */}
                    <span className="text-xs font-semibold text-primary-600 bg-primary-50 px-2 py-1 rounded-md">
                      {med.category}
                    </span>

                    {/* Name */}
                    <Link to={`/medicines/${med._id}`}>
                      <h3 className="font-bold text-dark-800 text-base mt-2 group-hover:text-primary-600 transition-colors line-clamp-1">
                        {med.name}
                      </h3>
                    </Link>

                    {/* Brand / Pack details */}
                    <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                      by {med.brand || med.manufacturer} • {med.packSize}
                    </p>

                    {/* Generic Name */}
                    {med.genericName && (
                      <p className="text-xs text-slate-500 italic mt-1.5 bg-slate-50 p-1.5 rounded-lg border border-slate-100 line-clamp-1" title={med.genericName}>
                        Chem: {med.genericName}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <div className="flex justify-between items-center mb-3">
                      <div>
                        {med.discountPrice ? (
                          <div className="flex items-baseline space-x-1.5">
                            <span className="font-extrabold text-dark-900 text-lg">₹{med.discountPrice}</span>
                            <span className="text-xs text-slate-400 line-through">₹{med.price}</span>
                          </div>
                        ) : (
                          <span className="font-extrabold text-dark-900 text-lg">₹{med.price}</span>
                        )}
                      </div>
                      <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                        {med.rating?.rate || '0.0'} ★
                      </span>
                    </div>

                    {/* Action buttons */}
                    {med.stock > 0 ? (
                      <button
                        onClick={() => handleAddToCart(med._id)}
                        disabled={addingId === med._id}
                        className={`w-full py-2.5 rounded-xl font-bold flex items-center justify-center space-x-2 text-sm shadow-md transition-all ${
                          addSuccessId === med._id
                            ? 'bg-emerald-600 text-white shadow-emerald-100'
                            : 'bg-primary-600 hover:bg-primary-700 text-white shadow-primary-100 hover:shadow-lg disabled:opacity-50'
                        }`}
                      >
                        <ShoppingCart size={16} />
                        <span>
                          {addingId === med._id
                            ? 'Adding...'
                            : addSuccessId === med._id
                            ? 'Added!'
                            : 'Add to Cart'}
                        </span>
                      </button>
                    ) : (
                      <button
                        disabled
                        className="w-full py-2.5 bg-slate-100 text-slate-400 rounded-xl font-bold text-sm cursor-not-allowed"
                      >
                        Out of Stock
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
