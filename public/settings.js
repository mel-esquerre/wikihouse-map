/* =====================================================================
   WikiHouse partner map – SETTINGS
   ---------------------------------------------------------------------
   This is the only file you need to edit to change the map.

   Rules that keep it working:
   • Keep every quote mark "  and every comma , at the end of a line.
   • Text goes inside "double quotes". If your text contains a double
     quote, use a curly one instead: “like this”.
   • Lines starting with // are notes and are ignored.
   • After saving, open the map with ?check on the end of the address
     (for example https://map.wikihouse.cc/?check) to see a report of
     any country names the map didn't recognise.
   ===================================================================== */

window.MAP_SETTINGS = {

  // Shown under the map. Update it whenever you review the lists below.
  lastReviewed: "December 2026",

  /* ---------------------------------------------------------------
     DARK GREEN – "WikiHouse partners are based here"
     One entry per country. Inside, one line per partner:
       ["Partner name", "City"],
     Countries can be written by name ("Germany") or by 3-letter code
     ("DEU"). The full list of names and codes is in COUNTRY-CODES.md.
     --------------------------------------------------------------- */
  partners: {
    "United Kingdom": [
      ["Andrew Waring Associates", "Bath"],
      ["Chop Shop CNC Ltd", "Sheffield"],
      ["Duke Makes", "Leeds"],
      ["Fables Creative", "London"],
      ["First Call", "Northampton"],
      ["GEO PLY", "Humbie"],
      ["Hub Workshop Ltd", "London"],
      ["Momentum", "London"],
      ["Nexus Solutions", "Hull"],
    ],
    "Australia": [
      ["Central CNC", "Brisbane"],
    ],
    "Hungary": [
      ["Home 4.0", "Székesfehérvár"],
    ],
    "Germany": [
      ["Meisterbetrieb Herrmann", "Saarbrücken"],
    ],
  },

  /* ---------------------------------------------------------------
     LIGHT GREEN – "We're looking to grow the network here"
     ⚠ PLACEHOLDER LIST – the team still needs to agree the real one.
     To move a country to dark green, delete it here and add it to
     "partners" above. Every country not listed anywhere is grey.
     --------------------------------------------------------------- */
  growing: [
    "United States",
    "Canada",
    "France",
    "Ireland",
    "Netherlands",
    "Spain",
    "Italy",
    "Switzerland",
    "Austria",
    "Belgium",
    "Poland",
    "Sweden",
    "Norway",
    "Denmark",
    "Japan",
    "New Zealand",
  ],

  /* ---------------------------------------------------------------
     WORDING
     --------------------------------------------------------------- */
  text: {
    // Legend and hover labels for the three tones
    partners: "WikiHouse partners are based here",
    growing:  "We’re looking to grow the network here",
    untested: "Open source and free to use, but untested",

    // Panel before anyone clicks
    startTag:     "Select a country",
    startTitle:   "Click or tap a country",
    startBody:    "You’ll see whether we have partners there, whether we’re looking to grow the network, and what to do next.",

    // Panel for each tone
    partnersBody: "Interested in joining them?",
    growingBody:  "No listed partner here yet. Interested in becoming one?",
    untestedBody: "This isn’t an active focus for the network right now. WikiHouse is open source, so you’re welcome to experiment, but our designs and experience come mostly from temperate climates and we can’t make guarantees.",
    untestedBody2:"If you do try it, share what you learn on the community forum.",

    // Buttons
    becomePartnerButton: "Become a partner",
    allPartnersButton:   "See all partners",
    forumButton:         "Visit the community forum",

    // Before the date under the map
    lastReviewedLabel: "Last reviewed:",
  },

  /* ---------------------------------------------------------------
     LINKS – buttons open these in the main page (not inside the map)
     --------------------------------------------------------------- */
  links: {
    becomePartner: "https://www.wikihouse.cc/partners#become-a-partner",
    allPartners:   "https://www.wikihouse.cc/partners",
    forum:         "https://community.wikihouse.cc/",
  },

  /* ---------------------------------------------------------------
     COLOURS – any CSS colour: "#1f6b3b", "rgb(31,107,59)" …
     --------------------------------------------------------------- */
  colours: {
    partners:  "#1f6b3b",   // dark green
    growing:   "#9ad7a6",   // light green
    untested:  "#d9d9d9",   // grey
    borders:   "#ffffff",   // lines between countries
    regionLines: "#0f3d22", // state / province lines (shown faint)
    selected:  "#111111",   // outline of the clicked country
    text:      "#1d2420",
    mutedText: "#5b6660",
    background:"transparent", // behind the map; "transparent" lets the Webflow section show through
    panel:     "#f4f6f5",   // the box below the map
    panelLine: "#dfe5e1",
    button:    "#1f6b3b",
    buttonText:"#ffffff",
    tagOnPartners: "#ffffff", // text colour on the dark-green label in the panel
    tagOnGrowing:  "#12301b", // text colour on the light-green label in the panel
  },

  /* Colours used only when theme is "dark" (or "auto" and the visitor's device is in dark mode) */
  darkColours: {
    partners:  "#2f9a56",
    growing:   "#6fae7d",
    untested:  "#3b444a",
    borders:   "#13181a",
    regionLines: "#e8ece9",
    selected:  "#ffffff",
    text:      "#e8ece9",
    mutedText: "#9aa6a0",
    background:"#13181a",
    panel:     "#1c2326",
    panelLine: "#2c3539",
    button:    "#6fcf8d",
    buttonText:"#0c1a10",
    tagOnPartners: "#ffffff",
    tagOnGrowing:  "#0c1a10",
  },

  // "light", "dark", or "auto" (follow the visitor's device). Use "light"
  // unless the Webflow page itself switches to dark mode.
  theme: "light",

  /* ---------------------------------------------------------------
     FONT – match the Webflow site.
     family:     the CSS font name(s), e.g. "'Inter', sans-serif"
     stylesheet: a link to the font's CSS if it isn't a system font,
                 e.g. "https://fonts.googleapis.com/css2?family=Inter:wght@400;600&display=swap"
                 Leave "" for none.
     --------------------------------------------------------------- */
  font: {
    family: "system-ui, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif",
    stylesheet: "",
  },

  /* ---------------------------------------------------------------
     MAP BEHAVIOUR
     --------------------------------------------------------------- */
  zoom: {
    max: 8,              // how far in visitors can zoom (8 = eight times)
    zoomOnClick: true,   // clicking a country zooms in on it as well as opening the panel
  },
  regions: {
    show: true,          // state / province / nation lines in green countries
    labels: true,        // their names, where there is room
  },
};
