import { MapPin, Camera, Info, Edit3, Users } from 'lucide-react';
import { PageHeaderBanner } from '../components/layout/PageShell';
import { CommunitySubmissionForm } from '../components/forms/CommunitySubmissionForm';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const CONTRIBUTION_OPTIONS = [
  {
    title: 'Suggest a New Place',
    desc: 'Share a shop, temple, school, dharamshala, or landmark in Bhalu Ratangarh.',
    icon: MapPin,
  },
  {
    title: 'Submit a Village Photograph',
    desc: 'Contribute authentic photos of village life, temples, or festivals.',
    icon: Camera,
  },
  {
    title: 'Share Village Information',
    desc: 'Provide verified GPS coordinates, timings, or cultural history.',
    icon: Info,
  },
  {
    title: 'Suggest Corrections',
    desc: 'Update provisional shop names, addresses, or administrative classifications.',
    icon: Edit3,
  },
  {
    title: 'Collaborate With Us',
    desc: 'Partner with @bhaluratanagarh_updates for community storytelling.',
    icon: Users,
  },
];

export default function Community() {
  useDocumentTitle(
    'Community Contributions — Make Our Village Website Better',
    'Suggest a new place, submit a photograph, share verified information, or suggest corrections for Bhalu Ratangarh.'
  );

  return (
    <div>
      <PageHeaderBanner
        eyebrow="Participatory Village Portal"
        title="MAKE OUR VILLAGE WEBSITE BETTER"
        hindiSubtitle="अपने गाँव के डिजिटल मंच को बेहतर बनाने में सहयोग करें"
        description="Bhalu Ratangarh Digital Village grows with real input from villagers, shop owners, elders, and youth."
        breadcrumbs={[{ label: 'Community Contributions' }]}
      />

      <section className="bg-mandana-pattern px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-10">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {CONTRIBUTION_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              return (
                <div key={opt.title} className="folk-card rounded-2xl p-4">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#702B32] text-[#D9A441]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="font-display mt-3 text-base font-bold text-[#702B32]">
                    {opt.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#30251F]/80">{opt.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mx-auto max-w-3xl">
            <CommunitySubmissionForm
              defaultKind="new-place"
              showPhotoUpload={true}
              heading="Community Contribution Form"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
