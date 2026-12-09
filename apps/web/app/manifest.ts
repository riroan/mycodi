import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "mycodi",
    short_name: "mycodi",
    description: "내 옷장으로 고르는 오늘의 코디, 헤어·피부·운동까지",
    start_url: "/today",
    display: "standalone",
    background_color: "#fbfaf8",
    theme_color: "#fbfaf8",
    lang: "ko",
    icons: [
      { src: "/icon/192", sizes: "192x192", type: "image/png" },
      { src: "/icon/512", sizes: "512x512", type: "image/png" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
