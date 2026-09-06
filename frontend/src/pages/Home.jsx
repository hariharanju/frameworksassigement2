import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { medicines as medicinesApi } from '../services/api';
import { 
  Search, 
  Upload, 
  ChevronRight, 
  Heart, 
  ShieldCheck, 
  Truck, 
  UserCheck, 
  Layers 
} from 'lucide-react';

const categoriesList = [
  { name: 'Pain Relief', icon: '💊', color: 'from-pink-500 to-rose-400' },
  { name: 'Antibiotics', icon: '🧫', color: 'from-blue-500 to-indigo-400' },
  { name: 'Heart Health', icon: '❤️', color: 'from-red-500 to-orange-400' },
  { name: 'Diabetes', icon: '🍭', color: 'from-purple-500 to-indigo-400' },
  { name: 'Digestion', icon: '🧪', color: 'from-green-500 to-emerald-400' },
  { name: 'Allergy Relief', icon: '🌸', color: 'from-teal-500 to-cyan-400' }
];

export default function Home() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredMedicines, setFeaturedMedicines] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const data = await medicinesApi.list({ maxPrice: 150 });
        setFeaturedMedicines(data.slice(0, 4));
      } catch (err) {
        console.error('Error fetching featured products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/medicines?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-700 via-primary-600 to-emerald-800 text-white py-20 lg:py-28 px-4 sm:px-6 lg:px-8 bg-grid-pattern">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-96 h-96 bg-primary-900/20 rounded-full blur-3xl"></div>

        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 text-center lg:text-left">
            <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/30 text-emerald-100 border border-emerald-400/20 backdrop-blur-sm">
              ✨ Modern Pharmacy, Handled Smartly
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Your Health, <br />
              <span className="bg-gradient-to-r from-emerald-200 to-teal-300 bg-clip-text text-transparent">
                Delivered in Clicks.
              </span>
            </h1>
            <p className="text-lg text-emerald-100/90 max-w-xl mx-auto lg:mx-0">
              Browse genuine medicines, upload prescriptions, and experience secure digital checkouts with doorstep delivery.
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearchSubmit} className="max-w-md mx-auto lg:mx-0 relative flex items-center bg-white rounded-2xl p-1.5 shadow-xl text-dark-800 focus-within:ring-2 focus-within:ring-emerald-400 transition-all">
              <div className="pl-3 text-slate-400">
                <Search size={20} />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search paracetamol, Crocin, antibiotics..."
                className="w-full pl-3 pr-4 py-2 bg-transparent text-sm text-dark-800 placeholder-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                className="bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition-all"
              >
                Search
              </button>
            </form>

            <div className="flex flex-wrap justify-center lg:justify-start gap-4 pt-2">
              <Link
                to="/medicines"
                className="inline-flex items-center space-x-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold px-6 py-3 rounded-xl transition-all text-sm"
              >
                <span>Browse Catalogue</span>
                <ChevronRight size={16} />
              </Link>
            </div>
          </div>

          {/* Quick Prescription Upload Panel */}
          <div className="lg:block">
            <div className="glass-panel text-dark-800 p-8 rounded-3xl shadow-2xl space-y-6 max-w-md mx-auto border border-white/40">
              <div className="w-12 h-12 rounded-2xl bg-primary-100 text-primary-600 flex items-center justify-center font-bold">
                <Upload size={24} />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-dark-800">Quick Prescription Upload</h3>
                <p className="text-sm text-slate-500">
                  Have a doctor's slip? Upload it during checkout and our qualified pharmacists will verify and dispatch your required items.
                </p>
              </div>
              <Link
                to="/medicines"
                className="flex items-center justify-center space-x-2 w-full py-3 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl shadow-lg shadow-primary-200 transition-all"
              >
                <Layers size={18} />
                <span>Select Medicines</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Core Badges */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glass-card p-6 rounded-2xl flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h4 className="font-bold text-dark-800 text-sm">Certified Genuine</h4>
              <p className="text-xs text-slate-500">Directly from verified labs</p>
            </div>
          </div>
          <div className="glass-card p-6 rounded-2xl flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Truck size={24} />
            </div>
            <div>
              <h4 className="font-bold text-dark-800 text-sm">Super Fast Delivery</h4>
              <p className="text-xs text-slate-500">Secure doorstep delivery</p>
            </div>
          </div>
          <div className="glass-card p-6 rounded-2xl flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <UserCheck size={24} />
            </div>
            <div>
              <h4 className="font-bold text-dark-800 text-sm">Pharmacist Approved</h4>
              <p className="text-xs text-slate-500">Double check verification</p>
            </div>
          </div>
          <div className="glass-card p-6 rounded-2xl flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <Heart size={24} />
            </div>
            <div>
              <h4 className="font-bold text-dark-800 text-sm">Dedicated Support</h4>
              <p className="text-xs text-slate-500">1800 Toll Free Helpline</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center md:text-left space-y-2 mb-10">
          <h2 className="text-3xl font-extrabold text-dark-900 tracking-tight">Shop by Category</h2>
          <p className="text-sm text-slate-500">Find exactly what you need sorted by symptom or category.</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
          {categoriesList.map((cat, idx) => (
            <Link
              key={idx}
              to={`/medicines?category=${encodeURIComponent(cat.name)}`}
              className="group glass-card p-6 rounded-2xl flex flex-col items-center justify-center text-center space-y-4 hover:shadow-lg transition-all"
            >
              <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                {cat.icon}
              </div>
              <span className="font-semibold text-dark-800 text-sm group-hover:text-primary-600 transition-colors">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-24">
        <div className="flex justify-between items-end mb-10">
          <div className="space-y-2">
            <h2 className="text-3xl font-extrabold text-dark-900 tracking-tight">Featured Medications</h2>
            <p className="text-sm text-slate-500 font-medium">Top selling remedies with ratings.</p>
          </div>
          <Link
            to="/medicines"
            className="flex items-center space-x-1 text-sm font-semibold text-primary-600 hover:text-primary-700 hover:underline"
          >
            <span>View All Catalog</span>
            <ChevronRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="animate-pulse bg-white border border-slate-100 rounded-3xl p-6 h-80 space-y-4">
                <div className="bg-slate-200 h-40 w-full rounded-2xl"></div>
                <div className="h-4 bg-slate-200 rounded w-2/3"></div>
                <div className="h-4 bg-slate-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredMedicines.map((med) => (
              <Link
                key={med._id}
                to={`/medicines/${med._id}`}
                className="group glass-card overflow-hidden rounded-3xl p-5 border border-slate-100 flex flex-col justify-between hover:shadow-lg relative"
              >
                {med.prescriptionRequired && (
                  <span className="absolute top-4 right-4 bg-rose-50 text-rose-600 border border-rose-100 text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider z-10">
                    Rx Required
                  </span>
                )}
                <div>
                  {/* Image container */}
                  <div className="bg-slate-50 rounded-2xl h-44 overflow-hidden flex items-center justify-center p-4 mb-4 relative">
                    <img
                      src={med.image || 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=600&auto=format&fit=crop'}
                      alt={med.name}
                      className="object-contain h-full w-full group-hover:scale-105 transition-transform"
                    />
                  </div>

                  <span className="text-xs font-semibold text-primary-600 bg-primary-50 px-2 py-1 rounded-md">
                    {med.category}
                  </span>
                  
                  <h3 className="font-bold text-dark-800 text-base mt-2 group-hover:text-primary-600 transition-colors line-clamp-1">
                    {med.name}
                  </h3>
                  
                  <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                    by {med.brand || med.manufacturer}
                  </p>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-slate-100 mt-4">
                  <div>
                    {med.discountPrice ? (
                      <div className="flex items-center space-x-1.5">
                        <span className="font-extrabold text-dark-900">₹{med.discountPrice}</span>
                        <span className="text-xs text-slate-400 line-through">₹{med.price}</span>
                      </div>
                    ) : (
                      <span className="font-extrabold text-dark-900">₹{med.price}</span>
                    )}
                  </div>
                  <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                    {med.rating?.rate} ★
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
