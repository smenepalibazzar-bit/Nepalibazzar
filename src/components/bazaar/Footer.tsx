import { Facebook, Instagram, MessageCircle, Phone, Mail, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

export const Footer = () => {
  return (
    <footer className="bg-[#800000] text-gray-200 pt-16 pb-8 border-t border-red-900">
      <div className="container px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 mb-16">
          {/* Brand Section */}
          <div className="flex flex-col">
            <Link to="/" className="text-2xl font-black tracking-tight flex items-center">
              <span className="text-[#001F3F]">Nepali</span>
              <span className="text-white ml-1">Bazzar</span>
            </Link>
            <p className="text-sm italic tracking-wide text-gray-200 mt-1">
              For world by Nepalese
            </p>
            <p className="text-sm leading-relaxed text-gray-200 mt-4">
              Bazzar is your one-stop destination for everyday essentials. We bring you quality products at affordable prices, delivered right to your doorstep with care and speed.
            </p>
            <div className="flex items-center gap-4 mt-6">
              <a 
                href="https://www.facebook.com/bazaarnp" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-800 hover:bg-[#001F3F] hover:text-white transition-all duration-300"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a 
                href="https://www.instagram.com/sasto.cart?igsh=MWI5YXc5N3Vua3R4bg==" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-800 hover:bg-[#001F3F] hover:text-white transition-all duration-300"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a 
                href="https://wa.me/9779746695656" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-800 hover:bg-[#001F3F] hover:text-white transition-all duration-300"
              >
                <MessageCircle className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-6">
            <h4 className="text-white font-bold uppercase tracking-widest text-xs">Quick Links</h4>
            <ul className="space-y-4 text-sm">
              <li>
                <Link to="/" className="text-white hover:text-[#001F3F] transition-colors duration-200 font-medium">Home</Link>
              </li>
              <li>
                <Link to="/blog" className="text-white hover:text-[#001F3F] transition-colors duration-200 font-medium">Blog</Link>
              </li>
              <li>
                <Link to="/my-orders" className="text-white hover:text-[#001F3F] transition-colors duration-200 font-medium">My Orders</Link>
              </li>
              <li>
                <Link to="/my-profile" className="text-white hover:text-[#001F3F] transition-colors duration-200 font-medium">My Profile</Link>
              </li>
            </ul>
          </div>

          {/* Contact Section */}
          <div className="space-y-6">
            <h4 className="text-white font-bold uppercase tracking-widest text-xs">Connect with Us</h4>
            <ul className="space-y-4 text-sm">
              <li className="flex items-center gap-3 text-gray-200">
                <Phone className="h-4 w-4 text-white" />
                <span className="font-medium">+977-9746695656</span>
              </li>
              <li className="flex items-center gap-3 text-gray-200">
                <Mail className="h-4 w-4 text-white" />
                <span className="font-medium">sme.nepalibazzar@gmail.com</span>
              </li>
              <li className="flex items-center gap-3 text-gray-200">
                <MapPin className="h-4 w-4 text-white" />
                <span className="font-medium">Birganj, Nepal</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-red-900 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-bold text-gray-200 uppercase tracking-widest">
          <p>© 2026 Bazzar. All rights reserved.</p>
          <div className="flex gap-8">
            <Link to="/privacy" className="text-white hover:text-[#001F3F] transition-colors duration-200">Privacy Policy</Link>
            <Link to="/terms" className="text-white hover:text-[#001F3F] transition-colors duration-200">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
