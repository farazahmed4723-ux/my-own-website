import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AI by Faraz — Websites, AI Agents & Video Editing Toronto",
    short_name: "AI by Faraz",
    description:
      "Business websites, AI agents, AI Front Desk, and short-form video editing built in Toronto by Faraz Ahmed for GTA businesses.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#1D50D2",
    icons: [
      {
        src: "/images/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/images/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
