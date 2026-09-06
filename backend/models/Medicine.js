const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  genericName: {
    type: String,
    trim: true,
  },
  brand: {
    type: String,
    trim: true,
  },
  category: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  discountPrice: {
    type: Number,
    min: 0,
  },
  stock: {
    type: Number,
    required: true,
    default: 0,
    min: 0,
  },
  image: {
    type: String,
    default: '',
  },
  manufacturer: {
    type: String,
    trim: true,
  },
  dosage: {
    type: String,
    trim: true,
  },
  packSize: {
    type: String,
    trim: true,
  },
  prescriptionRequired: {
    type: Boolean,
    required: true,
    default: false,
  },
  expiryDate: {
    type: Date,
  },
  rating: {
    rate: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    count: {
      type: Number,
      default: 0,
    },
  },
}, {
  timestamps: true,
});

const Medicine = mongoose.model('Medicine', medicineSchema);
module.exports = Medicine;
