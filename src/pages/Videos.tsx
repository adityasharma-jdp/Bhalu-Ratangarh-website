import { useState } from 'react';
import { Instagram, Play, ExternalLink, Video } from 'lucide-react';
import { PageHeaderBanner } from '../components/layout/PageShell';
import { VillageMediaImage } from '../components/cards/VillageMediaCard';
import { villageVideosData, VillageVideoItem } from '../data/videos';
import { SOCIAL_CONFIG } from '../config/social';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

type VideoFilter = 'All' | VillageVideoItem['category'];
const VIDEO_FILTERS: VideoFilter[] = [
  'All',
  'Village Celebrations',
  'Local Events',
  'Cultural Moments',
  'Community Activities',
];

export default function Videos() {
  useDocumentTitle(
    'Village Videos — Life in Bhalu Ratangarh',
    'Watch village reels, celebrations, cultural moments, and local events from Bhalu Ratangarh Updates.'
  );

  const [filter, setFilter] = useState<VideoFilter>('All');

  const visibleVideos =
    filter === 'All'
      ? villageVideosData
      : villageVideosData.filter((v) => v.category === filter);

  return (
    <div>
      <PageHeaderBanner
        eyebrow="Reels & Village Storytelling"
        title="LIFE IN BHALU RATANGARH"
        hindiSubtitle="भालू रतनगढ़ के वीडियो और रील्स"
        description="Authentic village moments, cultural celebrations, temple gatherings, and everyday stories from @bhaluratanagarh_updates."
        breadcrumbs={[{ label: 'Village Videos' }]}
        actions={
          <div className="flex flex-wrap gap-2">
            <a
              href={SOCIAL_CONFIG.instagram.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#702B32] px-4 py-2 text-xs font-semibold text-[#FFF7E8] hover:bg-[#5B2127]"
            >
              <Instagram className="h-3.5 w-3.5 text-[#D9A441]" />
              FOLLOW OUR PAGE
            </a>
          </div>
        }
      />

      <section className="bg-mandana-pattern px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {VIDEO_FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    filter === f
                      ? 'bg-[#702B32] text-[#FFF7E8]'
                      : 'border border-[#DFC89F] bg-[#FFFDF8] text-[#30251F] hover:border-[#B85C38]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <a
              href={SOCIAL_CONFIG.instagram.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[#702B32] bg-[#FFFDF8] px-4 py-2 text-xs font-bold uppercase tracking-wide text-[#702B32] hover:bg-[#EAD8B5]"
            >
              <Video className="h-4 w-4 text-[#B85C38]" />
              WATCH ON INSTAGRAM
            </a>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {visibleVideos.map((item) => (
              <article key={item.id} className="folk-card overflow-hidden rounded-3xl">
                {item.videoFilePath ? (
                  <video
                    controls
                    preload="metadata"
                    poster={item.thumbnailPath}
                    className="aspect-video w-full bg-[#30251F]"
                  >
                    <source src={item.videoFilePath} type="video/mp4" />
                  </video>
                ) : (
                  <a
                    href={item.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative block"
                  >
                    <VillageMediaImage
                      src={item.thumbnailPath}
                      alt={item.title}
                      theme={
                        item.category === 'Local Events'
                          ? 'temple'
                          : item.category === 'Village Celebrations'
                          ? 'festival'
                          : 'village'
                      }
                      label={item.category}
                      aspectClass="aspect-video"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-[#30251F]/20 transition group-hover:bg-[#30251F]/35">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#D9A441] bg-[#702B32] text-[#FFF7E8] shadow-xl transition group-hover:scale-110">
                        <Play className="h-6 w-6 fill-current" />
                      </span>
                    </div>
                  </a>
                )}

                <div className="p-6">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#B85C38]">
                    {item.category}
                  </span>
                  <h2 className="font-display mt-1 text-2xl font-bold text-[#702B32]">
                    {item.title}
                  </h2>
                  <p className="font-hindi text-sm font-medium text-[#344C70]">
                    {item.hindiTitle}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#30251F]/85">
                    {item.description}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <a
                      href={item.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#702B32] px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-[#FFF7E8] hover:bg-[#5B2127]"
                    >
                      <Instagram className="h-4 w-4 text-[#D9A441]" />
                      WATCH ON INSTAGRAM
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href={SOCIAL_CONFIG.instagram.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-[#702B32] px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-[#702B32] hover:bg-[#EAD8B5]"
                    >
                      FOLLOW OUR PAGE
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
