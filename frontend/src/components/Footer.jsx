import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Heart, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-dark-900 text-dark-300 border-t border-dark-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo & Description */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <span className="text-xl font-bold bg-gradient-to-r from-primary-400 to-emerald-300 bg-clip-text text-transparent">
                Apothecary
              </span>
            </div>
            <p className="text-sm text-dark-400">
              Your trusted partner in wellness. Order premium quality medicines online and have them delivered to your doorstep quickly and securely.
            </p>
            <div className="flex items-center space-x-2 text-primary-400 text-xs">
              <ShieldCheck size={16} />
              <span>100% Genuine Certified Medicines</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-base mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm text-dark-400">
              <li>
                <Link to="/medicines" className="hover:text-primary-400 transition-colors">Browse Medicines</Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-primary-400 transition-colors">Shopping Cart</Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-primary-400 transition-colors">My Profile</Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-primary-400 transition-colors">Order Tracking</Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-white font-semibold text-base mb-4">Popular Categories</h3>
            <ul className="space-y-2 text-sm text-dark-400">
              <li>
                <Link to="/medicines?category=Pain Relief" className="hover:text-primary-400 transition-colors">Pain Relief</Link>
              </li>
              <li>
                <Link to="/medicines?category=Antibiotics" className="hover:text-primary-400 transition-colors">Antibiotics</Link>
              </li>
              <li>
                <Link to="/medicines?category=Heart Health" className="hover:text-primary-400 transition-colors">Cardiovascular</Link>
              </li>
              <li>
                <Link to="/medicines?category=Diabetes" className="hover:text-primary-400 transition-colors">Diabetes Care</Link>
              </li>
            </ul>
          </div>

          {/* Contact info */}
          <div>
            <h3 className="text-white font-semibold text-base mb-4">Help & Contact</h3>
            <ul className="space-y-3 text-sm text-dark-400">
              <li className="flex items-center space-x-2">
                <Phone size={16} className="text-primary-400" />
                <span>+91 1800-456-7890 (Toll Free)</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail size={16} className="text-primary-400" />
                <span>support@apothecary.com</span>
              </li>
              <li className="flex items-start space-x-2">
                <MapPin size={16} className="text-primary-400 mt-0.5" />
                <span>12, Health Avenue, Sector 6, Bangalore - 560001</span>
              </li>
            </ul>
          </div>
        </div>

        <hr className="border-dark-800 my-8" />

        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0 text-xs text-dark-500">
          <p>© {new Date().getFullYear()} Apothecary Online. All rights reserved.</p>
          <div className="flex items-center space-x-1">
            <span>Made with</span>
            <Heart size={12} className="text-rose-500 fill-rose-500" />
            <span>for a healthier community.</span>
          </div>
          <div className="flex space-x-4">
            <a href="#" className="hover:text-primary-400">Privacy Policy</a>
            <a href="#" className="hover:text-primary-400">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
