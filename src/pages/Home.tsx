import { Link } from 'react-router-dom';
import {
  MapPin,
  Store,
  Landmark,
  Building2,
  Camera,
  Video,
  HeartHandshake,
  Compass,
  ArrowRight,
  Map as MapIcon,
} from 'lucide-react';
import { RajasthaniVillageHero } from '../components/hero/RajasthaniVillageHero';
import { InstagramPromoSection } from '../components/social/InstagramPromoSection';
import {
  FolkReveal,
  MandanaDivider,
  RajasthaniToranStrip,
} from '../components/animations/MandanaMotifs';
import { DirectoryCard } from '../components/cards/DirectoryCard';
import { VILLAGE_REGION_META } from '../data/locations';
import { useVillageLocations } from '../services/locationService';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const QUICK_EXPLORE_CARDS = [
  {
    title: 'Interactive Village Map',
    hindi: 'गाँव का नक्शा',
    description: 'Explore Bhalu Ratangarh on OpenStreetMap with filters, search, and directions.',
    to: '/map',
    icon: MapIcon,
    accent: 'bg-[#702B32]',
  },
  {
    title: 'Local Shops',
    hindi: 'स्थानीय दुकानें',
    description: 'Discover kirana stores, puncture repair, and neighborhood businesses.',
    to: '/shops',
    icon: Store,
    accent: 'bg-[#B85C38]',
  },
  {
    title: 'Temples & Sacred Places',
    hindi: 'मंदिर एवं धार्मिक स्थल',
    description: 'Radha Krishna Temple, Baba Ramdev Temple, and Guru Maharaj Samadhi Sthal.',
    to: '/temples',
    icon: Landmark,
    accent: 'bg-[#D9A441]',
  },
  {
    title: 'Gram Panchayat & Institutions',
    hindi: 'ग्राम पंचायत व संस्थान',
    description: 'Civic governance under Chamu Tehsil, Jodhpur District.',
    to: '/institutions',
    icon: Building2,
    accent: 'bg-[#344C70]',
  },
  {
    title: 'Village Areas & Nagar',
    hindi: 'गाँव के क्षेत्र व नगर',
    description: 'View Bhalu Ratangarh and the preliminary regional nagar research directory.',
    to: '/areas',
    icon: Compass,
    accent: 'bg-[#77805B]',
  },
  {
    title: 'Gallery & Village Videos',
    hindi: 'फोटो गैलरी और वीडियो',
    description: 'Browse village photography, cultural celebrations, and Reels.',
    to: '/gallery',
    icon: Camera,
    accent: 'bg-[#702B32]',
  },
];

export default function Home() {
  useDocumentTitle(
    'Home — म्हारी माटी, म्हारो मान',
    'Official digital village portal for Bhalu Ratangarh, Chamu, Jodhpur, Rajasthan.'
  );

  const liveLocations = useVillageLocations();
  const featuredPlaces = liveLocations
    .filter((l) => l.id !== 'chamu-bhalu-regional-anchor')
    .slice(0, 3);

  return (
    <div>
      <RajasthaniVillageHero />
      <RajasthaniToranStrip />

      {/* Village Identity Snapshot */}
      <section className="bg-mandana-pattern px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <FolkReveal>
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-block rounded-full border border-[#B85C38]/40 bg-[#FFFDF8] px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#B85C38]">
                Har Gali, Har Jagah, Hamari Pehchaan
              </span>
              <h2 className="font-display mt-3 text-3xl font-extrabold text-[#702B32] sm:text-4xl">
                WELCOME TO BHALU RATANGARH
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#30251F]/85">
                Located in <strong>{VILLAGE_REGION_META.tehsil} Tehsil</strong>,{' '}
                <strong>{VILLAGE_REGION_META.district} District</strong>, Rajasthan (PIN{' '}
                {VILLAGE_REGION_META.pinCode}), Bhalu Ratangarh brings together rural warmth,
                sacred traditions, and modern community connection.
              </p>
              <MandanaDivider className="mt-5" />
            </div>
          </FolkReveal>

          {/* Explore Grid */}
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {QUICK_EXPLORE_CARDS.map((card, idx) => {
              const Icon = card.icon;
              return (
                <FolkReveal key={card.to} delay={idx * 0.05}>
                  <Link
                    to={card.to}
                    className="folk-card group flex h-full flex-col justify-between rounded-2xl p-6 transition hover:-translate-y-1"
                  >
                    <div>
                      <div
                        className={`inline-flex h-12 w-12 items-center justify-center rounded-xl text-[#FFF7E8] shadow-sm ${card.accent}`}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <h3 className="font-display mt-4 text-xl font-bold text-[#702B32] group-hover:underline">
                        {card.title}
                      </h3>
                      <p className="font-hindi text-xs font-semibold text-[#B85C38]">
                        {card.hindi}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-[#30251F]/80">
                        {card.description}
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#702B32]">
                      Open Section <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                    </span>
                  </Link>
                </FolkReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Village Places */}
      <section className="border-y border-[#DFC89F] bg-[#FFFDF8] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#B85C38]">
                Village Directory Highlights
              </span>
              <h2 className="font-display mt-1 text-3xl font-extrabold text-[#702B32]">
                PLACES OF BHALU RATANGARH
              </h2>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 rounded-xl border border-[#702B32] px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-[#702B32] transition hover:bg-[#702B32] hover:text-[#FFF7E8]"
            >
              View Full Directory <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredPlaces.map((place) => (
              <DirectoryCard key={place.id} item={place} />
            ))}
          </div>
        </div>
      </section>

      {/* Instagram Promotional Section */}
      <InstagramPromoSection />

      {/* Community Participation Banner */}
      <section className="bg-[#702B32] px-4 py-14 text-[#FFF7E8] sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 rounded-3xl border-2 border-[#D9A441]/60 bg-[#5C2228] p-8 sm:p-10 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D9A441] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#30251F]">
              <HeartHandshake className="h-3.5 w-3.5" />
              Community Participation
            </span>
            <h2 className="font-display mt-3 text-3xl font-extrabold text-[#FFF7E8]">
              MAKE OUR VILLAGE WEBSITE BETTER
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#EAD8B5] sm:text-base">
              Know a local shop, temple timing, verified GPS coordinate, or village story? Help us
              keep Bhalu Ratangarh’s digital record accurate and complete.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/community"
              className="inline-flex items-center gap-2 rounded-xl bg-[#D9A441] px-5 py-3 text-sm font-bold text-[#30251F] shadow transition hover:bg-[#E7B657]"
            >
              <MapPin className="h-4 w-4" />
              Contribute Information
            </Link>
            <Link
              to="/videos"
              className="inline-flex items-center gap-2 rounded-xl border border-[#EAD8B5]/60 px-5 py-3 text-sm font-semibold text-[#FFF7E8] transition hover:bg-[#702B32]"
            >
              <Video className="h-4 w-4 text-[#D9A441]" />
              Watch Videos
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
