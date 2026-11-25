import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Compass, ArrowRight } from 'lucide-react';
import { PageHeaderBanner } from '../components/layout/PageShell';
import { villageAreasData } from '../data/areas';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function Areas() {
  useDocumentTitle(
    'Village Areas & Nagar',
    'Preliminary research directory of Bhalu Ratangarh and regional nagar & habitation names.'
  );

  const [filter, setFilter] = useState<'all' | 'verified' | 'preliminary'>('all');

  const visibleAreas = villageAreasData.filter((area) => {
    if (filter === 'verified') return area.verified;
    if (filter === 'preliminary') return !area.verified;
    return true;
  });

  return (
    <div>
      <PageHeaderBanner
        eyebrow="Regional Habitations & Research"
        title="VILLAGE AREAS & NAGAR"
        hindiSubtitle="भालू रतनगढ़ क्षेत्र व नगर सूची (सत्यापन प्रगति पर)"
        description="A transparent directory distinguishing the officially recognized Gram Panchayat of Bhalu Ratangarh from the preliminary regional research list of nagars and dhanis."
        breadcrumbs={[{ label: 'Village Areas & Nagar' }]}
        actions={
          <Link
            to="/community"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#702B32] px-4 py-2 text-xs font-semibold text-[#FFF7E8] hover:bg-[#5B2127]"
          >
            Help Verify Administrative Status
          </Link>
        }
      />

      <section className="bg-mandana-pattern px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-8">
          {/* Important Administrative Verification Disclaimer */}
          <div className="rounded-2xl border-2 border-[#B85C38]/50 bg-[#FFFDF8] p-5 text-sm leading-relaxed text-[#30251F]">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#B85C38]" />
              <div>
                <h2 className="font-display text-lg font-bold text-[#702B32]">
                  Important Administrative Verification Notice
                </h2>
                <p className="mt-1 text-[#30251F]/85">
                  The 11 names below come from a preliminary community research list. Not every name
                  is automatically classified as an officially recognized revenue village, ward, or
                  nagar. Verified administrative status is explicitly separated from preliminary
                  unverified entries, and records remain editable as official panchayat records are
                  confirmed.
                </p>
              </div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: `All Entries (${villageAreasData.length})` },
              { id: 'verified', label: 'Officially Recognized (1)' },
              { id: 'preliminary', label: 'Preliminary Research List (10)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as 'all' | 'verified' | 'preliminary')}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  filter === tab.id
                    ? 'bg-[#702B32] text-[#FFF7E8]'
                    : 'border border-[#DFC89F] bg-[#FFFDF8] text-[#30251F] hover:border-[#B85C38]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Cards */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleAreas.map((area) => (
              <article key={area.id} className="folk-card flex flex-col justify-between rounded-2xl p-5">
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        area.verified
                          ? 'bg-[#77805B]/15 text-[#4D5538]'
                          : 'bg-[#D9A441]/25 text-[#702B32]'
                      }`}
                    >
                      {area.verified ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <Compass className="h-3 w-3" />
                      )}
                      {area.verified ? 'Officially Recognized' : 'Preliminary List'}
                    </span>
                    <span className="text-[11px] font-medium text-[#30251F]/65">
                      {area.coordinateVerified ? 'GPS Verified' : 'GPS Pending'}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-[#702B32]">{area.name}</h3>
                  <p className="font-hindi text-sm font-medium text-[#B85C38]">{area.hindiName}</p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#30251F]/85">
                    {area.description}
                  </p>
                </div>

                <div className="mt-4 border-t border-[#EAD8B5] pt-3">
                  <p className="text-xs text-[#30251F]/70">{area.notes}</p>
                  <Link
                    to={`/directory/${area.slug}`}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#702B32] hover:underline"
                  >
                    View Entry Details <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
