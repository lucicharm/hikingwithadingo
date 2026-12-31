// Site-wide settings. Edit these values to change text and images across the whole site.
export default {
  title: "Hiking with a Dingo",
  tagline: "Two humans, one dingo-ish dog, and a lot of red dirt.",
  description:
    "Scott, Melissa, and Pica's photo and video journal of hikes in the deserts, canyons, and mountains of the United States.",

  // Set by the GitHub Pages workflow; used for the contact form's "thank you" redirect
  url: process.env.SITE_URL || "http://localhost:8080",

  // To use new mascot art, put the file in src/assets/images/ and change these lines
  mascot: {
    src: "/assets/images/mascot.png",
    alt: "Pica, a cartoon tan dingo-like dog with tall ears and a purple collar",
  },

  contact: {
    // FormSubmit sends each message to the address at the end of this URL.
    // After activating, you can swap the address for the random alias FormSubmit emails you.
    endpoint: "https://formsubmit.co/garmel765@gmail.com",
  },

  map: {
    // Map background: U.S. Geological Survey topographic tiles (free, no key)
    tileUrl: "https://basemap.nationalmap.gov/arcgis/rest/services/USGSTopo/MapServer/tile/{z}/{y}/{x}",
    attribution: 'Map: <a href="https://www.usgs.gov/programs/national-geospatial-program/national-map">USGS The National Map</a>',
    maxZoom: 16,
    // Southwest and northeast corners of the western U.S. as [latitude, longitude]
    bounds: [[31.0, -124.8], [49.0, -102.0]],
    // Draws a dashed line between trips in date order
    showRouteLine: true,
  },
};
