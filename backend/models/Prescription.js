const mongoose = require('mongoose');

const prescriptionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  imagePath: {
    type: String,
    required: true,
  },
  associatedOrderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
  },
  status: {
    type: String,
    required: true,
    default: 'Pending',
    enum: ['Pending', 'Approved', 'Rejected'],
  },
}, {
  timestamps: true,
});

const Prescription = mongoose.model('Prescription', prescriptionSchema);
module.exports = Prescription;
