import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, MapPin, HeartHandshake } from 'lucide-react';
import { PageHeaderBanner } from '../components/layout/PageShell';
import { FolkReveal } from '../components/animations/MandanaMotifs';
import { VillageMediaImage } from '../components/cards/VillageMediaCard';
import { aboutSectionsData, type AboutStorySection } from '../data/about';
import { VILLAGE_REGION_META } from '../data/locations';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { listVillageInfo } from '../services/cmsService';

export default function About() {
  const [sections, setSections] = useState<AboutStorySection[]>(aboutSectionsData);

  useEffect(() => {
    let active = true;
    listVillageInfo(false)
      .then((rows) => {
        if (!active || rows.length === 0) return;
        setSections(
          rows.map((r) => ({
            id: r.id,
            eyebrow: r.eyebrow,
            title: r.title,
            hindiTitle: r.hindi_title,
            body: r.body,
            editableNote: r.editable_note ?? undefined,
          }))
        );
      })
      .catch(() => {
        // Retain static fallback on offline error
      });
    return () => {
      active = false;
    };
  }, []);

  useDocumentTitle(
    'About Our Village — Our Roots, Our Identity',
    'Learn about the history, culture, festivals, and community heritage of Bhalu Ratangarh, Chamu, Jodhpur, Rajasthan.'
  );

  return (
    <div>
      <PageHeaderBanner
        eyebrow="Village Storytelling & Heritage"
        title="OUR ROOTS, OUR IDENTITY"
        hindiSubtitle="म्हारी माटी, म्हारो मान — भालू रतनगढ़"
        description="The story, traditions, festivals, and living community heritage of Bhalu Ratangarh in Chamu Tehsil, Jodhpur, Rajasthan."
        breadcrumbs={[{ label: 'About Our Village' }]}
      />

      <section className="bg-mandana-pattern px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-12">
          {/* Authentic Village Overview Card */}
          <FolkReveal>
            <div className="folk-card grid grid-cols-1 overflow-hidden rounded-3xl lg:grid-cols-12">
              <div className="min-w-0 w-full overflow-hidden bg-[#EAD8B5] lg:col-span-5">
                <VillageMediaImage
                  src="/assets/festivals/village-heritage.jpg"
                  alt="Culture and heritage of Bhalu Ratangarh, Jodhpur"
                  theme="festival"
                  label="Village Heritage"
                  aspectClass="aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[300px]"
                />
              </div>
              <div className="flex min-w-0 flex-col justify-center p-6 sm:p-8 lg:col-span-7">
                <span className="text-xs font-bold uppercase tracking-widest text-[#B85C38]">
                  Administrative & Cultural Profile
                </span>
                <h2 className="font-display mt-2 text-2xl font-bold text-[#702B32] sm:text-3xl">
                  Bhalu Ratangarh (Bhaloo Ratangarh)
                </h2>
                <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-[#EAD8B5] pt-4 text-sm">
                  <div>
                    <dt className="text-xs font-bold uppercase text-[#B85C38]">Gram Panchayat</dt>
                    <dd className="font-semibold text-[#30251F]">Bhalu Ratangarh</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase text-[#B85C38]">Tehsil / Block</dt>
                    <dd className="font-semibold text-[#30251F]">{VILLAGE_REGION_META.tehsil}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase text-[#B85C38]">District & State</dt>
                    <dd className="font-semibold text-[#30251F]">
                      {VILLAGE_REGION_META.district}, {VILLAGE_REGION_META.state}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase text-[#B85C38]">PIN / LGD Code</dt>
                    <dd className="font-semibold text-[#30251F]">
                      {VILLAGE_REGION_META.pinCode} • LGD {VILLAGE_REGION_META.lgdCode}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </FolkReveal>

          {/* Storytelling Sections */}
          <div className="grid gap-6 md:grid-cols-2">
            {sections.map((section, idx) => (
              <FolkReveal key={section.id} delay={idx * 0.05}>
                <article className="folk-card flex h-full flex-col justify-between rounded-2xl p-6 sm:p-7">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#B85C38]">
                      {section.eyebrow}
                    </span>
                    <h3 className="font-display mt-1.5 text-2xl font-bold text-[#702B32]">
                      {section.title}
                    </h3>
                    <p className="font-hindi mt-0.5 text-sm font-semibold text-[#344C70]">
                      {section.hindiTitle}
                    </p>
                    <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#30251F]/90">
                      {section.body.map((para, pIdx) => (
                        <p key={pIdx}>{para}</p>
                      ))}
                    </div>
                  </div>
                  {section.editableNote && (
                    <div className="mt-5 rounded-xl border border-[#D9A441]/60 bg-[#FFF7E8] px-3.5 py-2.5 text-xs text-[#702B32]">
                      <BookOpen className="mr-1.5 inline h-3.5 w-3.5" />
                      {section.editableNote}
                    </div>
                  )}
                </article>
              </FolkReveal>
            ))}
          </div>

          {/* Invite Elders / Community to Share Documented History */}
          <FolkReveal>
            <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border-2 border-[#702B32] bg-[#FFFDF8] p-6 sm:flex-row sm:items-center sm:p-8">
              <div>
                <h3 className="font-display text-2xl font-bold text-[#702B32]">
                  Have Authentic Village History or Elder Stories?
                </h3>
                <p className="mt-1 text-sm text-[#30251F]/80">
                  We never fabricate historical dates or personalities. Contribute verified records
                  or archival photos to enrich this page.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/community"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#702B32] px-5 py-3 text-sm font-semibold text-[#FFF7E8] hover:bg-[#5B2127]"
                >
                  <HeartHandshake className="h-4 w-4 text-[#D9A441]" />
                  Share Village Story
                </Link>
                <Link
                  to="/map"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#702B32] px-4 py-3 text-sm font-semibold text-[#702B32] hover:bg-[#EAD8B5]"
                >
                  <MapPin className="h-4 w-4" />
                  Explore Map
                </Link>
              </div>
            </div>
          </FolkReveal>
        </div>
      </section>
    </div>
  );
}
