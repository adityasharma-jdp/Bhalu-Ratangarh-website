import { Link } from 'react-router-dom';
import { Instagram, MessageCircle, MapPin, Heart, ArrowUp } from 'lucide-react';
import { SOCIAL_CONFIG } from '../../config/social';
import { VILLAGE_REGION_META } from '../../data/locations';

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t-4 border-[#D9A441] bg-[#30251F] text-[#EAD8B5]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <h2 className="font-display text-xl font-bold text-[#FFF7E8]">
              BHALU RATANGARH
            </h2>
            <p className="font-hindi mt-1 text-sm font-semibold text-[#D9A441]">
              म्हारी माटी, म्हारो मान ❤️
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#EAD8B5]/85">
              Our Village. Our Culture. Our Identity. A community-driven digital portal for{' '}
              {VILLAGE_REGION_META.villageName}, {VILLAGE_REGION_META.tehsil},{' '}
              {VILLAGE_REGION_META.district}, {VILLAGE_REGION_META.state}.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#702B32]/70 px-3 py-1.5 text-xs text-[#FFF7E8]">
              <MapPin className="h-3.5 w-3.5 text-[#D9A441]" />
              PIN: {VILLAGE_REGION_META.pinCode} • LGD: {VILLAGE_REGION_META.lgdCode}
            </div>
          </div>

          {/* Explore Links */}
          <div>
            <h3 className="font-display text-base font-bold text-[#FFF7E8]">Explore Village</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/about" className="hover:text-[#D9A441]">About Our Village</Link></li>
              <li><Link to="/explore" className="hover:text-[#D9A441]">Explore Directory</Link></li>
              <li><Link to="/map" className="hover:text-[#D9A441]">Interactive Village Map</Link></li>
              <li><Link to="/shops" className="hover:text-[#D9A441]">Local Shops</Link></li>
              <li><Link to="/temples" className="hover:text-[#D9A441]">Temples & Religious Places</Link></li>
            </ul>
          </div>

          {/* Community & Governance */}
          <div>
            <h3 className="font-display text-base font-bold text-[#FFF7E8]">Community & Heritage</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/areas" className="hover:text-[#D9A441]">Village Areas & Nagar</Link></li>
              <li><Link to="/institutions" className="hover:text-[#D9A441]">Government & Institutions</Link></li>
              <li><Link to="/gallery" className="hover:text-[#D9A441]">Village Photo Gallery</Link></li>
              <li><Link to="/videos" className="hover:text-[#D9A441]">Village Videos & Reels</Link></li>
              <li><Link to="/community" className="hover:text-[#D9A441]">Contribute / Suggest Place</Link></li>
              <li><Link to="/donate" className="hover:text-[#D9A441]">Village Development Fund</Link></li>
              <li><Link to="/contact" className="hover:text-[#D9A441]">Contact Us</Link></li>
              <li><Link to="/admin/login" className="text-[#FFF7E8]/75 hover:text-[#D9A441]">Admin Portal</Link></li>
            </ul>
          </div>

          {/* Official Instagram */}
          <div>
            <h3 className="font-display text-base font-bold text-[#FFF7E8]">
              {SOCIAL_CONFIG.brandName}
            </h3>
            <p className="mt-2 text-sm text-[#EAD8B5]/85">
              {SOCIAL_CONFIG.instagram.handle} • {SOCIAL_CONFIG.instagram.category}
            </p>
            <p className="font-hindi mt-1 text-xs text-[#D9A441]">
              {SOCIAL_CONFIG.instagram.locationHindi}
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <a
                href={SOCIAL_CONFIG.instagram.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B85C38] px-4 py-2.5 text-sm font-semibold text-[#FFF7E8] transition hover:bg-[#9D4C2C]"
              >
                <Instagram className="h-4 w-4" />
                Follow on Instagram
              </a>
              <a
                href={SOCIAL_CONFIG.instagram.dmUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D9A441]/60 px-4 py-2.5 text-sm font-semibold text-[#FFF7E8] transition hover:bg-[#702B32]"
              >
                <MessageCircle className="h-4 w-4 text-[#D9A441]" />
                Send Direct Message
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#EAD8B5]/20 pt-6 text-xs text-[#EAD8B5]/75 sm:flex-row">
          <p className="flex items-center gap-1.5 text-center sm:text-left">
            Made with <Heart className="h-3.5 w-3.5 fill-[#B85C38] text-[#B85C38]" /> for Bhalu Ratangarh, Chamu, Jodhpur, Rajasthan. Map data © OpenStreetMap contributors.
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9A441]/50 bg-[#702B32] px-3 py-1.5 font-semibold text-[#FFF7E8] transition hover:bg-[#B85C38]"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            Back to Top
          </button>
        </div>
      </div>
    </footer>
  );
}
