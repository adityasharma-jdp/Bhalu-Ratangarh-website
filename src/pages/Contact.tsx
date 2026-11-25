import { Instagram, MessageCircle, MapPin, Users } from 'lucide-react';
import { PageHeaderBanner } from '../components/layout/PageShell';
import { CommunitySubmissionForm } from '../components/forms/CommunitySubmissionForm';
import { SOCIAL_CONFIG } from '../config/social';
import { VILLAGE_REGION_META } from '../data/locations';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function Contact() {
  useDocumentTitle(
    'Contact Us',
    'Connect with Bhalu Ratangarh Updates on Instagram or send a direct message for village news and collaborations.'
  );

  return (
    <div>
      <PageHeaderBanner
        eyebrow="Connect & Collaborate"
        title="CONTACT US"
        hindiSubtitle="गाँव की जानकारी व सहयोग के लिए संपर्क करें"
        description="Reach Bhalu Ratangarh Updates directly through our official Instagram channel or send a message using the form below."
        breadcrumbs={[{ label: 'Contact Us' }]}
      />

      <section className="bg-mandana-pattern px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-12">
          {/* Official Social & Village Address Card */}
          <div className="space-y-6 lg:col-span-5">
            <div className="folk-card rounded-3xl p-6 sm:p-8">
              <span className="inline-block rounded-full bg-[#702B32] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#FFF7E8]">
                Official Contact Channel
              </span>
              <h2 className="font-display mt-3 text-2xl font-bold text-[#702B32]">
                {SOCIAL_CONFIG.brandName}
              </h2>
              <p className="mt-1 text-sm font-semibold text-[#B85C38]">
                Instagram: {SOCIAL_CONFIG.instagram.handle}
              </p>
              <p className="text-xs text-[#30251F]/75">
                {SOCIAL_CONFIG.instagram.displayName} • {SOCIAL_CONFIG.instagram.category}
              </p>

              <div className="mt-5 space-y-2 rounded-2xl border border-[#EAD8B5] bg-[#FFF7E8] p-4 text-sm text-[#30251F]">
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B85C38]" />
                  <span>
                    {VILLAGE_REGION_META.villageName}, {VILLAGE_REGION_META.tehsil},{' '}
                    {VILLAGE_REGION_META.district}, {VILLAGE_REGION_META.state} — PIN{' '}
                    {VILLAGE_REGION_META.pinCode}
                  </span>
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-3">
                <a
                  href={SOCIAL_CONFIG.instagram.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#702B32] px-5 py-3 text-sm font-semibold text-[#FFF7E8] shadow hover:bg-[#5B2127]"
                >
                  <Instagram className="h-4 w-4 text-[#D9A441]" />
                  Follow Instagram ({SOCIAL_CONFIG.instagram.handle})
                </a>

                <a
                  href={SOCIAL_CONFIG.instagram.dmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B85C38] px-5 py-3 text-sm font-semibold text-[#FFF7E8] shadow hover:bg-[#9E4B2B]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Send Direct Message (Instagram DM)
                </a>

                <a
                  href={SOCIAL_CONFIG.instagram.dmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#344C70] bg-[#FFFDF8] px-5 py-3 text-sm font-semibold text-[#344C70] hover:bg-[#344C70] hover:text-[#FFF7E8]"
                >
                  <Users className="h-4 w-4" />
                  Collaborate With Us
                </a>
              </div>

              <p className="mt-4 text-xs text-[#30251F]/70">
                Note: No phone numbers or email addresses are displayed until officially verified
                by the page administrators. If Instagram DM fails to open on your device, visit{' '}
                <a
                  href={SOCIAL_CONFIG.instagram.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#702B32] underline"
                >
                  our profile page
                </a>{' '}
                and tap Message.
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <CommunitySubmissionForm
              defaultKind="contact"
              showPhotoUpload={false}
              heading="Send a Message or Collaboration Inquiry"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
