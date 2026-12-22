/**
 * Single authoritative video metadata record for AI by Faraz.
 * All durations match verified measured MP4 durations.
 * Upload dates remain null until Faraz confirms the real first-publication date
 * of each clip — never invent placeholder uploadDate values in VideoObject schema.
 */

export interface ClipRecord {
  id: string;
  title: string;
  subtitle: string;
  technique: string;
  duration: string;
  isoDuration: string;
  durationSeconds: number;
  videoUrl: string;
  previewUrl?: string;
  previewIsoDuration?: string;
  posterUrl: string;
  description: string;
  /** Verified ISO-8601 first-publication date (null until confirmed by owner). */
  verifiedUploadDate: string | null;
}

export const COMPARISON_PAIRS = [
  {
    id: "canada-vs-pakistan",
    label: "Canada vs Pakistan",
    title: "Canada vs Pakistan",
    explanation:
      "Follow the opening line. Notice where the pauses disappear and the captions pick up the rhythm of the voice.",
    note: "These clips have different lengths (0:25 raw vs 0:55 edit). Play each one separately.",
    before: {
      id: "canada-raw",
      title: "Canada vs Pakistan · Raw footage",
      subtitle: "Raw footage",
      technique: "Before",
      duration: "0:25",
      isoDuration: "PT25S",
      durationSeconds: 25.0,
      videoUrl: "/videos/canada-raw.mp4",
      posterUrl: "/images/videos/thumb-canada-raw.webp",
      description:
        "Original phone recording. Follow the opening line and notice the pauses before cutting and captioning.",
      verifiedUploadDate: null,
    },
    after: {
      id: "canada-pakistan",
      title: "Canada vs Pakistan · My edit",
      subtitle: "My edit",
      technique: "After",
      duration: "0:55",
      isoDuration: "PT55S",
      durationSeconds: 54.585,
      videoUrl: "/videos/canada-pakistan.mp4",
      previewUrl: "/videos/preview-canada.mp4",
      previewIsoDuration: "PT7S",
      posterUrl: "/images/videos/cover-canada-reel.webp",
      description:
        "Finished vertical edit with tighter cuts, punch-ins, cleaned audio, and readable subtitles.",
      verifiedUploadDate: null,
    },
  },
  {
    id: "asal-kamyabi",
    label: "Asal Kamyabi",
    title: "Asal Kamyabi",
    explanation:
      "Compare the voice cleanup and the timing of the on-screen Roman Urdu captions. Watch for the cash effect in the edited clip.",
    note: "Short comparison (0:25 raw vs 0:15 edit), separate from the 2:05 full story in the gallery below. Play each one separately.",
    before: {
      id: "asal-raw",
      title: "Asal Kamyabi · Raw footage",
      subtitle: "Raw footage",
      technique: "Before",
      duration: "0:25",
      isoDuration: "PT25S",
      durationSeconds: 25.033,
      videoUrl: "/videos/asal-raw.mp4",
      posterUrl: "/images/videos/thumb-asal-raw.webp",
      description:
        "Original phone recording before voice cleanup, captions, and cash VFX.",
      verifiedUploadDate: null,
    },
    after: {
      id: "after",
      title: "Asal Kamyabi · Edited clip",
      subtitle: "My edit",
      technique: "After",
      duration: "0:15",
      isoDuration: "PT15S",
      durationSeconds: 15.019,
      videoUrl: "/videos/after.mp4",
      previewUrl: "/videos/preview-asal.mp4",
      previewIsoDuration: "PT7S",
      posterUrl: "/images/videos/thumb-after-cash.webp",
      description:
        "Short edited cut demonstrating cleaned voice audio, timed captions, and floating cash VFX.",
      verifiedUploadDate: null,
    },
  },
] as const;

export const VERIFIED_GALLERY_CLIPS: ClipRecord[] = [
  {
    id: "asal-kamyabi-full",
    title: "Asal Kamyabi Kya Hai?",
    subtitle: "Asal Kamyabi Kya Hai?",
    technique: "Roman Urdu captions",
    duration: "2:05",
    isoDuration: "PT2M5S",
    durationSeconds: 124.6,
    videoUrl: "/videos/asal-kamyabi-full.mp4",
    previewUrl: "/videos/preview-asal.mp4",
    previewIsoDuration: "PT7S",
    posterUrl: "/images/videos/thumb-asal.webp",
    description:
      "See how the captions follow the speaker’s words through an Urdu story, with short cuts between thoughts.",
    verifiedUploadDate: null,
  },
  {
    id: "canada-pakistan",
    title: "Canada vs Pakistan",
    subtitle: "Canada vs Pakistan",
    technique: "Cuts and subtitles",
    duration: "0:55",
    isoDuration: "PT55S",
    durationSeconds: 54.585,
    videoUrl: "/videos/canada-pakistan.mp4",
    previewUrl: "/videos/preview-canada.mp4",
    previewIsoDuration: "PT7S",
    posterUrl: "/images/videos/thumb-canada.webp",
    description:
      "Watch how a tighter opening, punch-ins and subtitles carry this vertical edit from one thought to the next.",
    verifiedUploadDate: null,
  },
  {
    id: "faraz-reel-master",
    title: "Canada vs Pakistan in 3D",
    subtitle: "Canada vs Pakistan in 3D",
    technique: "Text behind the speaker",
    duration: "0:55",
    isoDuration: "PT55S",
    durationSeconds: 54.633,
    videoUrl: "/videos/faraz-reel-master.mp4",
    previewUrl: "/videos/preview-master.mp4",
    previewIsoDuration: "PT7S",
    posterUrl: "/images/videos/cover-canada-reel.webp",
    description:
      "See how the words sit behind the speaker as he moves, keeping his face clear and the message readable.",
    verifiedUploadDate: null,
  },
  {
    id: "faraz-reel-vfx",
    title: "Cash effect breakdown",
    subtitle: "Cash effect breakdown",
    technique: "Masking and VFX",
    duration: "0:16",
    isoDuration: "PT16S",
    durationSeconds: 16.067,
    videoUrl: "/videos/faraz-reel-vfx.mp4",
    previewUrl: "/videos/preview-vfx.mp4",
    previewIsoDuration: "PT7S",
    posterUrl: "/images/videos/thumb-vfx.webp",
    description:
      "Follow how the speaker is separated from the background so the cash effect can move around him.",
    verifiedUploadDate: null,
  },
  {
    id: "faraz-reel-motion",
    title: "Animated B-roll",
    subtitle: "Animated B-roll",
    technique: "Motion graphics",
    duration: "0:18",
    isoDuration: "PT18S",
    durationSeconds: 18.067,
    videoUrl: "/videos/faraz-reel-motion.mp4",
    previewUrl: "/videos/preview-motion.mp4",
    previewIsoDuration: "PT7S",
    posterUrl: "/images/videos/thumb-motion.webp",
    description:
      "Watch how custom graphics and short cutaways illustrate the narration in a vertical reel.",
    verifiedUploadDate: null,
  },
];
