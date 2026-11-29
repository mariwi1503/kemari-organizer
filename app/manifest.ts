import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Kemari Wedding Organizer Surabaya",
    short_name: "Kemari WO",
    description:
      "Bespoke Luxury Wedding Organizer & Client Portal di Surabaya, Jawa Timur.",
    start_url: "/",
    display: "standalone",
    background_color: "#fcf9f4",
    theme_color: "#b6893e",
    icons: [
      {
        src: "/images/logo.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
