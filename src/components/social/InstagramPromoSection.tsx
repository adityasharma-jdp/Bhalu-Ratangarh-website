import { Instagram, MessageCircle, Play, Users, Sparkles, ExternalLink } from 'lucide-react';
import { SOCIAL_CONFIG } from '../../config/social';
import { VillageMediaImage } from '../cards/VillageMediaCard';
import { FolkReveal } from '../animations/MandanaMotifs';

export function InstagramPromoSection() {
  const { instagram, brandName, featuredReels } = SOCIAL_CONFIG;

  return (
    <section className="bg-gradient-to-b from-[#FFF7E8] to-[#F3E2C1] px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <FolkReveal>
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B85C38]/40 bg-[#FFFDF8] px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#B85C38]">
              <Instagram className="h-3.5 w-3.5" />
              Official Village Social Channel
            </span>
            <h2 className="font-display mt-3 text-3xl font-extrabold text-[#702B32] sm:text-4xl">
              FOLLOW OUR VILLAGE JOURNEY
            </h2>
            <p className="mt-2 text-base font-medium text-[#344C70]">
              Village Life | Culture | Reels
            </p>
          </div>
        </FolkReveal>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Left: Profile Card inspired by supplied Instagram reference */}
          <FolkReveal className="lg:col-span-5">
            <div className="folk-card flex h-full flex-col justify-between rounded-3xl p-6 sm:p-8">
              <div>
                <div className="flex items-center gap-4">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-4 border-[#D9A441] shadow-md">
                    <VillageMediaImage
                      src={instagram.avatarPath}
                      alt={`${brandName} profile avatar`}
                      theme="social"
                      label="Profile"
                      aspectClass="aspect-square"
                    />
                  </div>
                  <div>
                    <span className="inline-block rounded-full bg-[#344C70]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#344C70]">
                      {instagram.category}
                    </span>
                    <h3 className="font-display mt-1 text-xl font-bold text-[#702B32]">
                      {brandName}
                    </h3>
                    <p className="text-sm font-semibold text-[#B85C38]">{instagram.handle}</p>
                    <p className="text-xs text-[#30251F]/70">{instagram.displayName}</p>
                  </div>
                </div>

                {/* Official Bio Lines */}
                <div className="mt-5 rounded-2xl border border-[#EAD8B5] bg-[#FFF7E8] p-4">
                  <ul className="font-hindi space-y-1.5 text-sm leading-relaxed text-[#30251F]">
                    {instagram.bioLines.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>

                <p className="mt-3 text-xs text-[#30251F]/75">
                  Note: We link directly to our verified Instagram profile & DM without fabricating follower metrics or simulating live API feeds. If direct DM links do not open in your browser, use the profile page fallback button.
                </p>
              </div>

              {/* 5 Official Instagram CTA Buttons */}
              <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                <a
                  href={instagram.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#702B32] px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-[#FFF7E8] shadow-sm transition hover:bg-[#5B2127]"
                >
                  <Instagram className="h-4 w-4 text-[#D9A441]" />
                  FOLLOW US
                </a>

                <a
                  href={instagram.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B85C38] px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-[#FFF7E8] shadow-sm transition hover:bg-[#9E4B2B]"
                >
                  <Play className="h-4 w-4" />
                  WATCH OUR REELS
                </a>

                <a
                  href={instagram.dmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#702B32] bg-[#FFF7E8] px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-[#702B32] transition hover:bg-[#EAD8B5]"
                >
                  <MessageCircle className="h-4 w-4" />
                  SEND US A MESSAGE
                </a>

                <a
                  href={instagram.dmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#344C70]/40 bg-[#344C70] px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-[#FFF7E8] transition hover:bg-[#293D5B]"
                >
                  <Users className="h-4 w-4 text-[#D9A441]" />
                  COLLABORATE WITH US
                </a>

                <a
                  href={instagram.dmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D9A441] bg-[#D9A441]/25 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-[#30251F] transition hover:bg-[#D9A441]/45 sm:col-span-2"
                >
                  <Sparkles className="h-4 w-4 text-[#702B32]" />
                  SHARE VILLAGE INFORMATION (VIA INSTAGRAM DM)
                </a>
              </div>
            </div>
          </FolkReveal>

          {/* Right: Editable Reels Thumbnail Gallery */}
          <FolkReveal delay={0.1} className="lg:col-span-7">
            <div className="grid gap-4 sm:grid-cols-2">
              {featuredReels.map((reel) => (
                <a
                  key={reel.id}
                  href={reel.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="folk-card group relative flex flex-col overflow-hidden rounded-2xl transition hover:-translate-y-1"
                >
                  <div className="relative">
                    <VillageMediaImage
                      src={reel.thumbnailPath}
                      alt={reel.title}
                      theme={reel.category === 'Temples' ? 'temple' : reel.category === 'Celebrations' ? 'festival' : 'village'}
                      label={reel.category}
                      aspectClass="aspect-[16/10]"
                    />
                    <div className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#702B32]/90 text-[#FFF7E8] shadow">
                      <Play className="h-4 w-4 fill-current" />
                    </div>
                  </div>
                  <div className="p-4">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#B85C38]">
                      {reel.category}
                    </span>
                    <h4 className="font-display mt-0.5 text-base font-bold text-[#702B32] group-hover:underline">
                      {reel.title}
                    </h4>
                    <p className="font-hindi text-xs font-medium text-[#30251F]/80">
                      {reel.hindiTitle}
                    </p>
                    <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#344C70]">
                      Open on Instagram <ExternalLink className="h-3 w-3" />
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </FolkReveal>
        </div>
      </div>
    </section>
  );
}
