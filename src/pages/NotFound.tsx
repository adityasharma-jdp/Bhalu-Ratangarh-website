import { Link } from 'react-router-dom';
import { Home, MapPin } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function NotFound() {
  useDocumentTitle('Page Not Found');

  return (
    <section className="bg-mandana-pattern flex min-h-[60vh] items-center justify-center px-4 py-16">
      <div className="folk-card max-w-lg rounded-3xl p-8 text-center">
        <span className="text-xs font-bold uppercase tracking-widest text-[#B85C38]">404</span>
        <h1 className="font-display mt-2 text-3xl font-extrabold text-[#702B32]">
          Page Not Found
        </h1>
        <p className="mt-2 text-sm text-[#30251F]/80">
          The page you requested does not exist in the Bhalu Ratangarh Digital Village portal.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-[#702B32] px-5 py-2.5 text-sm font-semibold text-[#FFF7E8]"
          >
            <Home className="h-4 w-4 text-[#D9A441]" />
            Go Home
          </Link>
          <Link
            to="/map"
            className="inline-flex items-center gap-2 rounded-xl border border-[#702B32] px-5 py-2.5 text-sm font-semibold text-[#702B32]"
          >
            <MapPin className="h-4 w-4" />
            Explore Map
          </Link>
        </div>
      </div>
    </section>
  );
}
