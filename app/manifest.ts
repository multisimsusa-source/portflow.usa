import type { MetadataRoute } from "next"

import { site } from "@/lib/site"

/** Lets dealers add the portal to a phone's home screen; it opens on the portal. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: "PortFlow USA",
    description: site.description,
    start_url: "/portal",
    scope: "/",
    display: "standalone",
    background_color: "#fcfeff", // design-check-ignore: the manifest cannot read CSS variables
    theme_color: "#1B242B", // design-check-ignore: the logo's navy, for the phone's status bar
    icons: [
      { src: "/icon/192", sizes: "192x192", type: "image/png" },
      { src: "/icon/512", sizes: "512x512", type: "image/png" },
    ],
  }
}
