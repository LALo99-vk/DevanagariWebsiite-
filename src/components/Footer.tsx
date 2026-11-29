import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Facebook, Instagram, MessageCircle } from "lucide-react";

const linkClass =
  "block w-fit text-[15px] text-mist transition-colors hover:text-gold-300";

const headingClass = "font-display text-lg text-gold-300 sm:text-xl";

const Footer = () => {
  return (
    <footer className="bg-emerald-900 border-t-[6px] border-door-sand text-cream">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-8 sm:pt-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 sm:gap-12 lg:grid-cols-12">
          {/* Brand */}
          <div className="col-span-2 flex items-center justify-between gap-5 sm:col-span-1 sm:block sm:space-y-5 lg:col-span-4">
            <h3 className="sr-only">Devanagari</h3>
            <p className="max-w-xs text-[14px] leading-[1.6] text-mist sm:text-[15px] sm:leading-[1.7]">
              Wellness, rooted in tradition. Fueling your health with nature's
              finest ingredients.
            </p>
            <div className="flex shrink-0 gap-2">
              <a
                href="https://www.facebook.com/profile.php?id=61580180758661"
                aria-label="Facebook"
                className="grid h-10 w-10 place-items-center rounded-full border border-gold-400/30 text-gold-300 transition-colors hover:border-gold-300 hover:text-gold-200"
              >
                <Facebook size={17} strokeWidth={1.6} />
              </a>
              <a
                href="https://www.instagram.com/sreeshivanifoods?igsh=M3JsbzB1bXdtcXNy"
                aria-label="Instagram"
                className="grid h-10 w-10 place-items-center rounded-full border border-gold-400/30 text-gold-300 transition-colors hover:border-gold-300 hover:text-gold-200"
              >
                <Instagram size={17} strokeWidth={1.6} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3 sm:space-y-4">
            <h4 className={headingClass}>Quick Links</h4>
            <div className="space-y-2 sm:space-y-2.5">
              <Link to="/" className={linkClass}>Home</Link>
              <Link to="/shop" className={linkClass}>Shop</Link>
              <Link to="/about" className={linkClass}>About Us</Link>
              <Link to="/contact" className={linkClass}>Contact</Link>
            </div>
          </div>

          {/* Customer Care */}
          <div className="lg:col-span-2 space-y-3 sm:space-y-4">
            <h4 className={headingClass}>Customer Care</h4>
            <div className="space-y-2 sm:space-y-2.5">
              <Link to="/terms" className={linkClass}>Terms and Conditions</Link>
              <Link to="/privacy" className={linkClass}>Privacy Policy</Link>
            </div>
          </div>

          {/* Contact Info */}
          <div className="col-span-2 space-y-3 sm:col-span-1 sm:space-y-4 lg:col-span-4">
            <h4 className={headingClass}>Contact Info</h4>
            <div className="space-y-2.5 text-[15px] sm:space-y-3">
              <a
                href="mailto:sreeshivanifoods@gmail.com"
                className="flex items-center gap-3 text-mist transition-colors hover:text-gold-300"
              >
                <Mail size={16} strokeWidth={1.6} className="shrink-0 text-gold-400" />
                sreeshivanifoods@gmail.com
              </a>
              <a
                href="tel:+919964560622"
                className="flex items-center gap-3 text-mist transition-colors hover:text-gold-300"
              >
                <Phone size={16} strokeWidth={1.6} className="shrink-0 text-gold-400" />
                +91 9964560622
              </a>
              <a
                href="https://wa.me/919964560622"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-mist transition-colors hover:text-gold-300"
              >
                <MessageCircle size={16} strokeWidth={1.6} className="shrink-0 text-gold-400" />
                WhatsApp us
              </a>
              <a
                href="https://www.instagram.com/sreeshivanifoods?igsh=M3JsbzB1bXdtcXNy"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-mist transition-colors hover:text-gold-300"
              >
                <Instagram size={16} strokeWidth={1.6} className="shrink-0 text-gold-400" />
                @sreeshivanifoods
              </a>
              <div className="flex items-start gap-3 text-mist">
                <MapPin size={16} strokeWidth={1.6} className="mt-1 shrink-0 text-gold-400" />
                <span>#5187/A-22, Maha Shankara Nilaya, Banashankari Layout, Davanagere 577004, Karnataka</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-gold-400/15 pt-6 sm:mt-14 flex flex-col sm:flex-row items-center justify-between gap-2 text-[13px] text-mist">
          <p>© 2025 Devanagari Health Mix. All rights reserved.</p>
          <p>Manufactured by: Sree Shivani Foods</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
