import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Santa GPT: A Pixel-Art Christmas Gift Quest",
    short_name: "Santa GPT",
    description: "Santa's AI workshop finds personal gift ideas that fit your budget.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b1d3a",
    theme_color: "#0b1d3a",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
