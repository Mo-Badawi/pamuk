import type { MetadataRoute } from "next";

/** Web app manifest: lets phones install Turkish Academy with Pamuk as its icon. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    "name": "Turkish Academy",
    "short_name": "Turkish Academy",
    "description": "Learn Turkish from A0 to C2 with an Arabic, English or Turkish interface.",
    "display": "standalone",
    "orientation": "portrait",
    "background_color": "#fbf7f0",
    "theme_color": "#0a7f87",
    "lang": "en",
    "categories": [
      "education"
    ],
    "start_url": "/",
    "scope": "/",
    "id": "/",
    "icons": [
      {
        "src": "/icons/icon-192.png",
        "sizes": "192x192",
        "type": "image/png",
        "purpose": "any"
      },
      {
        "src": "/icons/icon-512.png",
        "sizes": "512x512",
        "type": "image/png",
        "purpose": "any"
      },
      {
        "src": "/icons/icon-maskable-512.png",
        "sizes": "512x512",
        "type": "image/png",
        "purpose": "maskable"
      }
    ]
  } as MetadataRoute.Manifest;
}
