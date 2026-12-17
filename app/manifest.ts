import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Hackathon Tracker",
    short_name: "Hackathons",
    description:
      "Track hackathon registration cutoffs, idea submissions, teammates, and schedule overlaps.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF8F5",
    theme_color: "#1C5675",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
