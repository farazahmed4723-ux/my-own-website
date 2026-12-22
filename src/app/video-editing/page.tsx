import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { ArrowRight, Check } from "lucide-react";
import {
  buildBreadcrumbJsonLd,
  buildCustomFaqJsonLd,
  buildPageMetadata,
  SITE_URL,
} from "@/lib/seo";
import HomeVideoSection from "@/components/HomeVideoSection";
import { VERIFIED_GALLERY_CLIPS } from "@/data/video-clips";
import WhatsAppButton from "@/components/WhatsAppButton";

export const metadata: Metadata = buildPageMetadata({
  path: "/video-editing",
  title: "Video Editor Toronto",
  description:
    "Short-form video editing in Toronto for Instagram Reels, TikTok, and YouTube Shorts with clean pacing, readable English or Roman Urdu captions, and clear audio. Book a free call.",
  ogImage: {
    url: "/images/videos/cover-canada-reel.webp",
    width: 1200,
    height: 675,
    alt: "Short-Form Video Editing Samples by AI by Faraz in Toronto",
  },
});

const VIDEO_EDITING_FAQS = [
  {
    question: "Can I send footage from my phone?",
    answer:
      "Yes. Both before-and-after examples on this page start from phone recordings. Send your clips via Google Drive, Dropbox, or another file link so quality stays intact.",
  },
  {
    question: "Can you add Roman Urdu captions?",
    answer:
      "Yes — see the Asal Kamyabi Kya Hai? edit above. I edit captions in English, Roman Urdu, and Urdu timed to the speaker’s words.",
  },
  {
    question: "Can I choose the style?",
    answer:
      "Yes. Select any sample from the gallery above to note the style you want to discuss — from clean cuts and subtitles to text behind the speaker or motion graphics.",
  },
  {
    question: "How much does editing cost?",
    answer:
      "Every project is quoted in writing after reviewing your footage and scope — no public price list and no hidden fees. In our conversation we confirm video length, number of edits, publishing platform, turnaround, revisions, and music rights before you decide.",
  },
];

const WHAT_CHANGED_NOTES = [
  {
    title: "Tighter pacing and pause removal",
    desc: "Dead air, false starts, and long breaths are trimmed so each sentence moves naturally into the next.",
  },
  {
    title: "Readable English and Roman Urdu captions",
    desc: "Timed subtitles follow the speaker’s phrasing so mobile viewers watching on mute can read every point effortlessly.",
  },
  {
    title: "Subject masking, 3D depth text and VFX",
    desc: "Where demonstrated (Canada vs Pakistan in 3D and Cash effect breakdown), the speaker is separated from the background so text or graphics sit cleanly behind or around them.",
  },
  {
    title: "Voice cleanup and cutaways",
    desc: "Room echo and background hiss are reduced, vocal levels are balanced, and animated B-roll cutaways illustrate key lines.",
  },
];

export default function VideoEditingPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: "Video Editing", path: "/video-editing" },
  ]);

  const faqJsonLd = buildCustomFaqJsonLd(VIDEO_EDITING_FAQS);

  // Authoritative video schema from single source of truth (VERIFIED_GALLERY_CLIPS).
  // Emits VideoObject ONLY for clips with a real owner-verified uploadDate;
  // otherwise emits accurate CreativeWork items without inventing placeholder dates.
  const videoServiceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE_URL}/video-editing#service`,
    name: "Short-Form Video Editing in Toronto",
    serviceType: "Video Editing",
    description:
      "Short-form vertical video editing for Instagram Reels, TikTok, and YouTube Shorts with tighter cuts, English and Roman Urdu captions, motion graphics, and audio cleanup.",
    url: `${SITE_URL}/video-editing`,
    provider: { "@id": `${SITE_URL}/#business` },
    areaServed: [
      { "@type": "City", name: "Toronto" },
      { "@type": "AdministrativeArea", name: "Greater Toronto Area" },
      { "@type": "Country", name: "Canada" },
      { "@type": "Place", name: "Worldwide" },
    ],
  };

  const verifiedVideoObjects = VERIFIED_GALLERY_CLIPS.filter((c) => Boolean(c.verifiedUploadDate));
  const videoListJsonLd =
    verifiedVideoObjects.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: verifiedVideoObjects.map((clip, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "VideoObject",
              name: clip.title,
              description: clip.description,
              thumbnailUrl: `${SITE_URL}${clip.posterUrl}`,
              contentUrl: `${SITE_URL}${clip.videoUrl}`,
              uploadDate: clip.verifiedUploadDate,
              duration: clip.isoDuration,
            },
          })),
        }
      : {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Short-Form Video Editing Samples by AI by Faraz",
          itemListElement: VERIFIED_GALLERY_CLIPS.map((clip, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "CreativeWork",
              name: clip.title,
              description: clip.description,
              image: `${SITE_URL}${clip.posterUrl}`,
              url: `${SITE_URL}/video-editing#edits`,
              creator: { "@id": `${SITE_URL}/#faraz` },
            },
          })),
        };

  return (
    <div className="surface-paper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoServiceJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoListJsonLd) }}
      />

      {/* 1. Concise H1 + Plain Sentence + Actions */}
      <section
        data-surface="light"
        className="surface-paper py-12 sm:py-16 px-4 sm:px-6 border-b border-line"
      >
        <div className="max-w-[1100px] mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="text-xs font-medium text-muted mb-4 flex items-center gap-2"
          >
            <Link href="/" className="hover:text-cobalt hover:underline underline-offset-4">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/services" className="hover:text-cobalt hover:underline underline-offset-4">
              Services
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink font-semibold">Video editing</span>
          </nav>

          <p className="afb-label mb-3">Video editing / Toronto &amp; GTA</p>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-[46px] font-bold text-ink leading-[1.08] max-w-[26ch] mb-4">
            Video editing for Reels, TikTok, and YouTube Shorts
          </h1>
          <p className="text-base sm:text-lg text-muted max-w-[64ch] leading-relaxed mb-7">
            I turn raw phone recordings into finished Instagram Reels, TikToks, and YouTube Shorts with tighter cuts, English or Roman Urdu captions, motion graphics, and clean voice audio.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <a href="#edits" className="btn-primary">
              <span>Watch editing samples</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <Link href="/contact?service=Video%20Editing" className="btn-secondary">
              Discuss a video edit
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Comparisons & Full Wall of 5 Edits BEFORE longer explanation */}
      <HomeVideoSection showServicePageLink={false} />

      {/* 3. What changed in this edit? + Readable sample notes without playing */}
      <section
        data-surface="light"
        className="surface-paper py-16 px-4 sm:px-6 border-b border-line"
      >
        <div className="max-w-[1100px] mx-auto">
          <p className="afb-label mb-2">Editing breakdown</p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink mb-8">
            What changed in this edit?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-12">
            {WHAT_CHANGED_NOTES.map((item) => (
              <div key={item.title} className="surface-card p-6 flex items-start gap-3">
                <Check className="w-5 h-5 text-cobalt shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <h3 className="font-heading text-lg font-bold text-ink mb-1">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-base text-muted leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <h3 className="font-heading text-xl font-bold text-ink mb-4">
            Summary of all five edited samples
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {VERIFIED_GALLERY_CLIPS.map((clip) => (
              <div key={clip.id} className="surface-band border border-line rounded-[12px] p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <strong className="font-heading text-base font-bold text-ink">
                    {clip.title}
                  </strong>
                  <span className="text-xs font-bold text-cobalt tabular-nums shrink-0">
                    {clip.duration}
                  </span>
                </div>
                <p className="text-xs font-semibold text-cobalt mt-0.5">{clip.technique}</p>
                <p className="text-sm text-muted mt-1.5 leading-relaxed">{clip.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. How sharing footage and quoting works */}
      <section
        data-surface="light"
        className="surface-band py-16 px-4 sm:px-6 border-b border-line"
      >
        <div className="max-w-[1100px] mx-auto">
          <p className="afb-label mb-2">How it works</p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink mb-8">
            From your phone clip to a ready-to-post vertical video
          </h2>

          <ol className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <li className="surface-card p-6">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-cobalt text-[var(--afb-on-action)] font-bold text-sm mb-3">
                01
              </span>
              <h3 className="font-heading text-lg font-bold text-ink mb-2">
                Share your recording and pick a style
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                Send your raw phone footage via Google Drive or a file link and point to the sample style you like — English or Roman Urdu captions, cuts, masking, or motion graphics.
              </p>
            </li>
            <li className="surface-card p-6">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-cobalt text-[var(--afb-on-action)] font-bold text-sm mb-3">
                02
              </span>
              <h3 className="font-heading text-lg font-bold text-ink mb-2">
                Confirm scope and written quote
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                We discuss clip length, number of edits, and publishing platform, then confirm deliverables, delivery time, revision rounds, and music rights in writing before starting.
              </p>
            </li>
            <li className="surface-card p-6">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-cobalt text-[var(--afb-on-action)] font-bold text-sm mb-3">
                03
              </span>
              <h3 className="font-heading text-lg font-bold text-ink mb-2">
                Review and export
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                Review the finished 9:16 edit, request any agreed caption or pacing adjustments, and receive clean files ready for Reels, TikTok, and Shorts.
              </p>
            </li>
          </ol>
        </div>
      </section>

      {/* 5. FAQ */}
      <section
        data-surface="light"
        className="surface-paper py-16 px-4 sm:px-6 border-b border-line"
      >
        <div className="max-w-[920px] mx-auto">
          <p className="afb-label mb-2">Questions &amp; answers</p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink mb-6">
            Frequently asked questions
          </h2>
          <div className="space-y-3">
            {VIDEO_EDITING_FAQS.map((faq, idx) => (
              <details key={idx} className="group surface-card p-5 sm:p-6">
                <summary className="font-heading text-base font-bold text-ink cursor-pointer list-none flex items-center justify-between gap-4">
                  <span>{faq.question}</span>
                  <span className="text-cobalt font-bold text-xl shrink-0 group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="text-sm sm:text-base text-muted leading-relaxed mt-3 max-w-[64ch]">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Bottom CTA */}
      <section data-surface="dark" className="surface-dark py-16 px-4 sm:px-6">
        <div className="max-w-[1100px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-3 max-w-[54ch]">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white">
              Want to discuss an edit for your channel or business?
            </h2>
            <p className="text-sm sm:text-base text-supporting">
              Every project is quoted in writing after reviewing your footage and scope — no public price list and no hidden fees.
            </p>
            <div className="flex flex-wrap gap-4 pt-2 text-sm">
              <Link href="/services/ai-agents#email-replies" className="text-white underline underline-offset-4 hover:text-accent-dark">
                Email agents
              </Link>
              <Link href="/services/website-development" className="text-white underline underline-offset-4 hover:text-accent-dark">
                Website development
              </Link>
              <Link href="/portfolio" className="text-white underline underline-offset-4 hover:text-accent-dark">
                See client work
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href="/contact?service=Video%20Editing" className="btn-primary-on-dark">
              <span>Discuss a video edit</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <WhatsAppButton
              location="cta"
              needOverride="Video Editing"
              variant="on-dark"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
