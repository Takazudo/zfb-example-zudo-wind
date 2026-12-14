// Keep this outside the site root so ordinary zfb preview stays local.
export default {
  worker: {
    name: "zfb-example-zudo-wind",
    compatibilityDate: "2026-12-14",
    domains: ["zfb-example-zudo-wind.zudolab.dev"],
    workersDev: false,
    previewUrls: false,
    assets: { htmlHandling: "auto-trailing-slash" },
  },
};
