/**
 * Service worker source. @serwist/next compiles this to public/sw.js during
 * `next build` and fills in the list of files to pre-cache.
 */
import {
  CacheFirst,
  ExpirationPlugin,
  NetworkFirst,
  Serwist,
} from "serwist";

const DAY = 60 * 60 * 24;

// Builds on Windows list public/ files with backslashes; URLs need "/".
const precacheEntries = self.__SW_MANIFEST?.map((entry) => ({
  ...entry,
  url: entry.url.replace(/\\/g, "/"),
}));

const serwist = new Serwist({
  precacheEntries,
  precacheOptions: { cleanupOutdatedCaches: true },
  skipWaiting: true,
  clientsClaim: true,
  runtimeCaching: [
    {
      matcher: ({ url, sameOrigin }) => sameOrigin && url.pathname === "/",
      handler: new NetworkFirst({ cacheName: "start-url" }),
    },
    {
      matcher: /^https:\/\/fonts\.(gstatic|googleapis)\.com\/.*/i,
      handler: new CacheFirst({
        cacheName: "google-fonts",
        plugins: [new ExpirationPlugin({ maxEntries: 10, maxAgeSeconds: DAY * 365 })],
      }),
    },
    {
      matcher: /\/api\/product($|\?)/,
      handler: new NetworkFirst({
        cacheName: "api-products",
        plugins: [new ExpirationPlugin({ maxEntries: 50, maxAgeSeconds: 60 * 5 })],
      }),
    },
    {
      matcher: /\/uploads\/.*/i,
      handler: new CacheFirst({
        cacheName: "uploads",
        plugins: [new ExpirationPlugin({ maxEntries: 200, maxAgeSeconds: DAY * 7 })],
      }),
    },
    {
      matcher: /\/_next\/static\/.*/i,
      handler: new CacheFirst({
        cacheName: "next-static",
        plugins: [new ExpirationPlugin({ maxEntries: 100, maxAgeSeconds: DAY * 365 })],
      }),
    },
  ],
});

serwist.addEventListeners();
