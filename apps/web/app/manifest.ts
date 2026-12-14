import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "VNTEZ — Build. Connect. Transform.",
    short_name: "VNTEZ",
    description:
      "Technology company operating across Cloud infrastructure, Business solutions, Digital products and Engineering services.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#0071E3",
    icons: [
      {
        src: "/favicon.png?v=3",
        sizes: "32x32",
        type: "image/png",
      },
      {
        src: "/apple-touch-icon.png?v=2",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  }
}
