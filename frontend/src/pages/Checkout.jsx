import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { orders as ordersApi } from '../services/api';
import { ArrowLeft, MapPin, Upload, FileText, CheckCircle, CreditCard } from 'lucide-react';

export default function Checkout() {
  const navigate = useNavigate();
  const { cartItems, cartTotalPrice, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);

  const [address, setAddress] = useState({
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    zipCode: user?.address?.zipCode || '',
    phone: user?.address?.phone || '',
  });

  const [prescriptionFile, setPrescriptionFile] = useState(null);
  const [prescriptionUrl, setPrescriptionUrl] = useState('');
  const [uploadingPrescription, setUploadingPrescription] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  
  const [placingOrder, setPlacingOrder] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Derived calculation
  const deliveryCharges = cartTotalPrice > 500 ? 0 : 50;
  const estimatedTax = Math.round(cartTotalPrice * 0.18);
  const grandTotal = cartTotalPrice + deliveryCharges + estimatedTax;

  // Check if prescription required
  const rxRequired = cartItems.some((item) => item.medicineId?.prescriptionRequired);

  useEffect(() => {
    if (cartItems.length === 0) {
      navigate('/cart');
    }
  }, [cartItems]);

  // Load Razorpay Checkout.js Script
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleAddressChange = (e) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
  };

  // Upload prescription image to Cloudinary/Local backend
  const handlePrescriptionChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setPrescriptionFile(file);
    setUploadingPrescription(true);
    setUploadSuccess(false);
    setErrorMessage('');

    const formData = new FormData();
    formData.append('prescription', file);

    try {
      const response = await ordersApi.uploadPrescription(formData);
      setPrescriptionUrl(response.url);
      setUploadSuccess(true);
    } catch (err) {
      setErrorMessage('Prescription upload failed. Please try a valid JPG/PNG/PDF file.');
      console.error(err);
    } finally {
      setUploadingPrescription(false);
    }
  };

  // Submit Order & Trigger Payment Options
  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (!address.street || !address.city || !address.state || !address.zipCode || !address.phone) {
      setErrorMessage('Please fill in complete shipping address details.');
      return;
    }

    if (rxRequired && !prescriptionUrl) {
      setErrorMessage('One or more medicines in your cart require a physician prescription. Please upload file.');
      return;
    }

    setPlacingOrder(true);
    setErrorMessage('');

    try {
      // 1. Create order on backend
      const itemsToOrder = cartItems.map((item) => ({
        medicineId: item.medicineId._id,
        name: item.medicineId.name,
        price: item.medicineId.discountPrice || item.medicineId.price,
        quantity: item.quantity,
      }));

      const orderData = {
        items: itemsToOrder,
        shippingAddress: address,
        prescriptionUrl: prescriptionUrl,
      };

      const order = await ordersApi.create(orderData);
      
      const isMockOrder = order.paymentDetails.razorpayOrderId.startsWith('mock_');

      if (isMockOrder) {
        // Automatically bypass to mock payment verification
        await handlePaymentVerification({
          razorpayOrderId: order.paymentDetails.razorpayOrderId,
          razorpayPaymentId: `mock_pay_${Date.now()}`,
          razorpaySignature: `mock_sig_${Date.now()}`,
        });
      } else {
        // Attempt load Razorpay
        const scriptLoaded = await loadRazorpayScript();
        if (!scriptLoaded) {
          throw new Error('Razorpay SDK failed to load. Try mock/sandbox validation.');
        }

        const options = {
          key: 'rzp_test_dummykey123', // Hardcoded standard sandbox ID (replaced on signature verification)
          amount: Math.round(grandTotal * 100),
          currency: 'INR',
          name: 'Apothecary E-Commerce',
          description: 'Payment for medicines purchase',
          order_id: order.paymentDetails.razorpayOrderId,
          handler: async function (response) {
            await handlePaymentVerification({
              razorpayOrderId: order.paymentDetails.razorpayOrderId,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
          },
          prefill: {
            name: user.name,
            email: user.email,
            contact: address.phone,
          },
          theme: {
            color: '#10b981',
          },
        };

        const paymentObject = new window.Razorpay(options);
        paymentObject.open();
        setPlacingOrder(false);
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || err.message || 'An error occurred placing your order.');
      setPlacingOrder(false);
    }
  };

  // Verify payment and redirect to dashboard/orders
  const handlePaymentVerification = async (paymentData) => {
    try {
      await ordersApi.verify(paymentData);
      clearCart();
      navigate('/orders?success=true');
    } catch (err) {
      setErrorMessage('Payment verification failed. Please contact toll-free support.');
      setPlacingOrder(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen">
      <div className="mb-8">
        <Link 
          to="/cart" 
          className="inline-flex items-center space-x-2 text-sm font-semibold text-dark-500 hover:text-primary-600 transition-colors"
        >
          <ArrowLeft size={16} />
          <span>Back to Shopping Cart</span>
        </Link>
      </div>

      <h1 className="text-3xl font-extrabold text-dark-900 tracking-tight mb-8">Secure Checkout</h1>

      {errorMessage && (
        <div className="bg-rose-50 border border-rose-100 text-rose-600 p-4 rounded-2xl text-sm font-medium mb-6">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleCheckoutSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Shipping Address and Prescription uploads */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Shipping Address Container */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-6">
            <h2 className="text-xl font-extrabold text-dark-800 flex items-center gap-2">
              <MapPin size={20} className="text-primary-600" />
              Shipping Address
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Street Address</label>
                <input
                  type="text"
                  name="street"
                  required
                  value={address.street}
                  onChange={handleAddressChange}
                  placeholder="Apartment name, building number, street name"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-dark-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">City</label>
                <input
                  type="text"
                  name="city"
                  required
                  value={address.city}
                  onChange={handleAddressChange}
                  placeholder="e.g. Bangalore"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-dark-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">State</label>
                <input
                  type="text"
                  name="state"
                  required
                  value={address.state}
                  onChange={handleAddressChange}
                  placeholder="e.g. Karnataka"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-dark-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Zip Code / PIN</label>
                <input
                  type="text"
                  name="zipCode"
                  required
                  value={address.zipCode}
                  onChange={handleAddressChange}
                  placeholder="e.g. 560001"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-dark-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Contact Mobile Number</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={address.phone}
                  onChange={handleAddressChange}
                  placeholder="e.g. +91 9876543210"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-dark-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
          </div>

          {/* Prescription Upload Container (Conditional) */}
          {rxRequired && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-6">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <h2 className="text-xl font-extrabold text-dark-800 flex items-center gap-2">
                    <Upload size={20} className="text-rose-600" />
                    Doctor's Prescription Required
                  </h2>
                  <p className="text-xs text-slate-500">
                    Your cart contains medicines that require authorization. Please upload an official doctor slip.
                  </p>
                </div>
                <span className="bg-rose-50 text-rose-600 text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">
                  Required
                </span>
              </div>

              {/* Upload Dropzone */}
              <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-3 relative hover:border-primary-500 transition-colors">
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={handlePrescriptionChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                
                {uploadSuccess ? (
                  <>
                    <CheckCircle size={32} className="text-emerald-600" />
                    <div>
                      <p className="text-sm font-bold text-dark-800">Prescription Uploaded!</p>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-1">{prescriptionFile?.name}</p>
                    </div>
                  </>
                ) : uploadingPrescription ? (
                  <>
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary-600"></div>
                    <p className="text-xs text-slate-400 font-semibold">Uploading prescription details...</p>
                  </>
                ) : (
                  <>
                    <FileText size={32} className="text-slate-400" />
                    <div>
                      <p className="text-sm font-bold text-dark-800">Click to upload doctor prescription</p>
                      <p className="text-xs text-slate-400 mt-1">Accepts JPG, PNG or PDF (Max 5MB)</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

        </div>

        {/* Payment Checkout Panel */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-slate-200 space-y-6">
            <h3 className="font-extrabold text-dark-800 text-base pb-3 border-b border-slate-100">Review Pricing</h3>

            <div className="space-y-3 text-sm font-medium">
              <div className="flex justify-between text-slate-500">
                <span>Medicines Subtotal</span>
                <span className="text-dark-800">₹{cartTotalPrice}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>GST Tax (18%)</span>
                <span className="text-dark-800">₹{estimatedTax}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Delivery Dispatch</span>
                {deliveryCharges === 0 ? (
                  <span className="text-emerald-600 font-bold">FREE</span>
                ) : (
                  <span className="text-dark-800">₹{deliveryCharges}</span>
                )}
              </div>
            </div>

            <hr className="border-slate-100" />

            <div className="flex justify-between items-baseline font-extrabold text-dark-800">
              <span className="text-base">Order Total</span>
              <span className="text-2xl text-primary-700 font-black">₹{grandTotal}</span>
            </div>

            <button
              type="submit"
              disabled={placingOrder}
              className="w-full py-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-2xl shadow-lg shadow-primary-200 hover:shadow-xl transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <CreditCard size={18} />
              <span>
                {placingOrder 
                  ? 'Processing Payment...' 
                  : rxRequired && !prescriptionUrl
                  ? 'Upload Prescription First'
                  : 'Pay with Razorpay'}
              </span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
