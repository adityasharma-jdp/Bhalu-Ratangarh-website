import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Navigation, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { LocationEntry } from '../../data/locations';
import { VillageMediaImage } from './VillageMediaCard';

export function VerificationBadge({ status, coordinateVerified }: {
  status: LocationEntry['verificationStatus'];
  coordinateVerified: boolean;
}) {
  if (status === 'verified' && coordinateVerified) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#77805B]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#4D5538]">
        <CheckCircle2 className="h-3 w-3" />
        Verified Location
      </span>
    );
  }
  if (status === 'provisional') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#D9A441]/25 px-2.5 py-0.5 text-[11px] font-semibold text-[#702B32]">
        <AlertCircle className="h-3 w-3" />
        Provisional • GPS Pending
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#B85C38]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#9B4323]">
      <AlertCircle className="h-3 w-3" />
      {status === 'verified' ? 'Verified • GPS Pending' : 'Pending Verification'}
    </span>
  );
}

export function DirectoryCard({ item }: { item: LocationEntry }) {
  return (
    <article className="folk-card group flex flex-col overflow-hidden rounded-2xl transition-all duration-300">
      <div className="relative">
        <VillageMediaImage
          src={item.image}
          alt={item.name}
          theme={item.fallbackTheme}
          label={item.category}
        />
        <div className="absolute left-3 top-3 rounded-full bg-[#702B32]/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FFF7E8] shadow">
          {item.category}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <VerificationBadge
            status={item.verificationStatus}
            coordinateVerified={item.coordinateVerified}
          />
        </div>

        <h3 className="font-display text-xl font-bold text-[#702B32]">{item.name}</h3>
        {item.hindiName && (
          <p className="font-hindi mt-0.5 text-sm font-medium text-[#B85C38]">{item.hindiName}</p>
        )}

        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#30251F]/85">
          {item.description}
        </p>

        <div className="mt-4 space-y-1.5 border-t border-[#EAD8B5] pt-3 text-xs text-[#30251F]/80">
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B85C38]" />
            <span>{item.address}</span>
          </div>
          {item.openingHours && (
            <div className="flex items-start gap-2">
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B85C38]" />
              <span>{item.openingHours}</span>
            </div>
          )}
          <div className="flex items-start gap-2">
            <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B85C38]" />
            <span>{item.phone ?? 'Phone number not yet verified'}</span>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            to={`/directory/${item.slug}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#702B32] px-3.5 py-2.5 text-xs font-semibold text-[#FFF7E8] transition hover:bg-[#5B2127]"
          >
            View Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <a
            href={item.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#702B32]/40 bg-[#FFF7E8] px-3.5 py-2.5 text-xs font-semibold text-[#702B32] transition hover:bg-[#EAD8B5]"
          >
            <Navigation className="h-3.5 w-3.5 text-[#B85C38]" />
            {item.coordinateVerified ? 'Get Directions' : 'Find on Maps'}
          </a>
        </div>
      </div>
    </article>
  );
}
