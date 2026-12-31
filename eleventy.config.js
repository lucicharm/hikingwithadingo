import { HtmlBasePlugin } from "@11ty/eleventy";
import { eleventyImageTransformPlugin } from "@11ty/eleventy-img";

export default function (eleventyConfig) {
  // Rewrites "/..." links so the site works at username.github.io/repo-name/
  eleventyConfig.addPlugin(HtmlBasePlugin);

  // Resizes JPG/PNG photos for the web and strips camera metadata (including GPS)
  eleventyConfig.addPlugin(eleventyImageTransformPlugin, {
    formats: ["webp", "jpeg"],
    widths: [480, 900, 1600],
    urlPath: "/img/",
    htmlOptions: {
      imgAttributes: { loading: "lazy", decoding: "async", sizes: "(min-width: 60rem) 30rem, 100vw" },
    },
  });

  // Original JPG/PNG files are deliberately not copied; only the resized versions are published
  eleventyConfig.addPassthroughCopy("src/assets/{css,js,video}");
  eleventyConfig.addPassthroughCopy("src/assets/{images,photos}/**/*.svg");
  eleventyConfig.addPassthroughCopy("src/assets/images/mascot.png");
  eleventyConfig.addPassthroughCopy({
    "node_modules/leaflet/dist": "vendor/leaflet",
    "node_modules/leaflet.markercluster/dist": "vendor/markercluster",
    "node_modules/@fontsource/rye": "vendor/fonts/rye",
    "node_modules/@fontsource/nunito": "vendor/fonts/nunito",
  });

  eleventyConfig.addCollection("trips", (api) =>
    api.getFilteredByGlob("src/trips/*.md").sort((a, b) => a.date - b.date),
  );

  // UTC keeps "2026-12-21" from displaying as December 20 in US time zones
  eleventyConfig.addFilter("readableDate", (value) =>
    new Date(value).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    }),
  );
  eleventyConfig.addFilter("monthDay", (value) =>
    new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
  );
  eleventyConfig.addFilter("coordinate", (value) => Number(value).toFixed(5));
  eleventyConfig.addFilter("isoDate", (value) => new Date(value).toISOString().slice(0, 10));
  eleventyConfig.addFilter("unique", (trips, key) =>
    [...new Set(trips.map((trip) => trip.data[key]).filter(Boolean))].sort(),
  );
  eleventyConfig.addFilter("json", (value) => JSON.stringify(value).replace(/</g, "\\u003c"));
  eleventyConfig.addFilter("plainText", (html) =>
    String(html).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(),
  );

  return {
    dir: { input: "src", output: "_site" },
    pathPrefix: process.env.PATH_PREFIX || "/",
    markdownTemplateEngine: "njk",
  };
}
