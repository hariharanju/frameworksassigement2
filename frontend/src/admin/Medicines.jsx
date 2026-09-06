import React, { useState, useEffect } from 'react';
import { medicines as medicinesApi } from '../services/api';
import { Plus, Edit, Trash2, X, AlertCircle } from 'lucide-react';

export default function MedicinesManager() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMed, setEditingMed] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    genericName: '',
    brand: '',
    category: 'Pain Relief',
    description: '',
    price: '',
    discountPrice: '',
    stock: '',
    manufacturer: '',
    dosage: '',
    packSize: '',
    prescriptionRequired: false,
    image: '',
  });

  const fetchMedicinesList = async () => {
    setLoading(true);
    try {
      const data = await medicinesApi.list();
      setMedicines(data);
    } catch (err) {
      setError('Could not download catalogue data.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicinesList();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleOpenAddModal = () => {
    setEditingMed(null);
    setFormData({
      name: '',
      genericName: '',
      brand: '',
      category: 'Pain Relief',
      description: '',
      price: '',
      discountPrice: '',
      stock: '',
      manufacturer: '',
      dosage: '',
      packSize: '',
      prescriptionRequired: false,
      image: '',
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (med) => {
    setEditingMed(med);
    setFormData({
      name: med.name || '',
      genericName: med.genericName || '',
      brand: med.brand || '',
      category: med.category || 'Pain Relief',
      description: med.description || '',
      price: med.price || '',
      discountPrice: med.discountPrice || '',
      stock: med.stock || '',
      manufacturer: med.manufacturer || '',
      dosage: med.dosage || '',
      packSize: med.packSize || '',
      prescriptionRequired: med.prescriptionRequired || false,
      image: med.image || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Format numbers
    const payload = {
      ...formData,
      price: Number(formData.price),
      discountPrice: formData.discountPrice ? Number(formData.discountPrice) : Number(formData.price),
      stock: Number(formData.stock),
    };

    try {
      if (editingMed) {
        await medicinesApi.update(editingMed._id, payload);
      } else {
        await medicinesApi.create(payload);
      }
      setModalOpen(false);
      fetchMedicinesList();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving medicine details.');
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this item from the catalog?')) return;
    setError(null);
    try {
      await medicinesApi.delete(id);
      fetchMedicinesList();
    } catch (err) {
      setError('Failed to delete item from catalogue.');
      console.error(err);
    }
  };

  if (loading && medicines.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen space-y-6">
      
      {/* Title */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-extrabold text-dark-900 tracking-tight">Manage Medicines</h1>
          <p className="text-sm text-slate-500 font-medium">Add, update, or remove medicines from the user inventory catalog.</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center space-x-1 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-md transition-all"
        >
          <Plus size={16} />
          <span>Add Medicine</span>
        </button>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-100 text-rose-600 p-4 rounded-2xl text-xs font-semibold flex items-center gap-2">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Grid List Table */}
      <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="px-6 py-4">Medicine Info</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Stock</th>
                <th className="px-6 py-4 text-center">Rx Required</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-dark-700 font-medium">
              {medicines.map((med) => (
                <tr key={med._id} className="hover:bg-slate-50/50">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="bg-slate-100 p-1 rounded-lg w-10 h-10 flex items-center justify-center shrink-0">
                        <img src={med.image || 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=600&auto=format&fit=crop'} alt="" className="object-contain max-h-full max-w-full" />
                      </div>
                      <div>
                        <strong className="block text-dark-900">{med.name}</strong>
                        <span className="text-xs text-slate-400">by {med.brand || med.manufacturer}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">{med.category}</td>
                  <td className="px-6 py-4">
                    {med.discountPrice && med.discountPrice !== med.price ? (
                      <div>
                        <span className="font-extrabold text-dark-800">₹{med.discountPrice}</span>
                        <span className="text-xs text-slate-400 line-through pl-1.5">₹{med.price}</span>
                      </div>
                    ) : (
                      <span className="font-extrabold text-dark-800">₹{med.price}</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-bold ${
                      med.stock <= 10
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}>
                      {med.stock} in stock
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    {med.prescriptionRequired ? (
                      <span className="inline-block bg-rose-50 text-rose-600 border border-rose-100 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Yes</span>
                    ) : (
                      <span className="inline-block bg-slate-50 text-slate-500 border border-slate-100 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">No</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => handleOpenEditModal(med)}
                        className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all"
                        title="Edit Details"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(med._id)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                        title="Remove"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Editor Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-dark-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-dark-700 hover:bg-slate-100 rounded-xl transition-all"
            >
              <X size={20} />
            </button>

            <h3 className="text-xl font-extrabold text-dark-900">
              {editingMed ? 'Edit Medicine Details' : 'Add New Medicine'}
            </h3>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Medicine Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-dark-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Generic Molecule Name</label>
                <input
                  type="text"
                  name="genericName"
                  value={formData.genericName}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-dark-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Brand</label>
                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-dark-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-dark-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="Pain Relief">Pain Relief</option>
                  <option value="Antibiotics">Antibiotics</option>
                  <option value="Heart Health">Heart Health</option>
                  <option value="Diabetes">Diabetes</option>
                  <option value="Digestion">Digestion</option>
                  <option value="Allergy Relief">Allergy Relief</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Price (₹)</label>
                <input
                  type="number"
                  name="price"
                  required
                  value={formData.price}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-dark-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Discount Price (₹)</label>
                <input
                  type="number"
                  name="discountPrice"
                  value={formData.discountPrice}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-dark-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Stock Level</label>
                <input
                  type="number"
                  name="stock"
                  required
                  value={formData.stock}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-dark-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Manufacturer</label>
                <input
                  type="text"
                  name="manufacturer"
                  value={formData.manufacturer}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-dark-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Dosage</label>
                <input
                  type="text"
                  name="dosage"
                  value={formData.dosage}
                  onChange={handleInputChange}
                  placeholder="e.g. 1 capsule daily"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-dark-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Pack Size</label>
                <input
                  type="text"
                  name="packSize"
                  value={formData.packSize}
                  onChange={handleInputChange}
                  placeholder="e.g. 10 Tablets"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-dark-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Image URL</label>
                <input
                  type="text"
                  name="image"
                  value={formData.image}
                  onChange={handleInputChange}
                  placeholder="https://example.com/image.jpg"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-dark-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Description</label>
                <textarea
                  name="description"
                  rows="3"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-dark-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                ></textarea>
              </div>

              <div className="sm:col-span-2 flex items-center space-x-2 py-2">
                <input
                  type="checkbox"
                  name="prescriptionRequired"
                  id="prescriptionRequired"
                  checked={formData.prescriptionRequired}
                  onChange={handleInputChange}
                  className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                />
                <label htmlFor="prescriptionRequired" className="text-sm font-semibold text-dark-700 cursor-pointer">
                  Require official doctor prescription for checkouts
                </label>
              </div>

              <button
                type="submit"
                className="sm:col-span-2 py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl transition-all"
              >
                Save Details
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
