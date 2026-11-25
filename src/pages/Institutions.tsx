import { Building2, CheckCircle2 } from 'lucide-react';
import { PageHeaderBanner } from '../components/layout/PageShell';
import { DirectoryCard } from '../components/cards/DirectoryCard';
import { institutionsData } from '../data/institutions';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useVillageLocations } from '../services/locationService';

export default function Institutions() {
  const liveLocations = useVillageLocations();
  const staticSlugs = new Set(institutionsData.map((i) => i.slug));
  const cmsInstitutions = liveLocations.filter(
    (loc) => loc.category === 'Government' && !staticSlugs.has(loc.slug)
  );
  const allInstitutions = [...cmsInstitutions, ...institutionsData];

  useDocumentTitle(
    'Government & Public Institutions',
    'Official public institutions including Gram Panchayat Bhalu Ratangarh, Chamu, Jodhpur.'
  );

  return (
    <div>
      <PageHeaderBanner
        eyebrow="Civic & Public Administration"
        title="GOVERNMENT & PUBLIC INSTITUTIONS"
        hindiSubtitle="ग्राम पंचायत एवं सार्वजनिक संस्थान"
        description="Public institutions serving civic administration, community welfare, and rural governance in Bhalu Ratangarh."
        breadcrumbs={[{ label: 'Government & Public Institutions' }]}
      />

      <section className="bg-mandana-pattern px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-6">
              {allInstitutions.map((inst) => (
                <DirectoryCard key={inst.id} item={inst} />
              ))}
            </div>

            <div className="folk-card flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-6">
              <div>
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#344C70] text-[#FFF7E8]">
                  <Building2 className="h-5 w-5" />
                </div>
                <h2 className="font-display mt-4 text-2xl font-bold text-[#702B32]">
                  Gram Panchayat Bhalu Ratangarh Overview
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#30251F]/85">
                  Confirmed as an official Gram Panchayat under Chamu Tehsil / Panchayat Samiti in
                  Jodhpur District, Rajasthan (LGD Code: 85233, PIN: 342025).
                </p>

                <ul className="mt-5 space-y-2.5 text-sm text-[#30251F]">
                  {institutionsData[0]?.servicesProvided.map((service) => (
                    <li key={service} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#77805B]" />
                      <span>{service}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 rounded-xl border border-[#EAD8B5] bg-[#FFF7E8] p-4 text-xs text-[#30251F]/80">
                Additional public facilities (schools, health sub-centers, Anganwadi, water works)
                can be submitted with verified names and locations via the Community Contributions
                page.
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
