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
     Agreed December 2026: Western, Northern and Eastern Europe. The four
     countries at the end are still placeholders from the first prototype.
     To move a country to dark green, delete it here and add it to
     "partners" above. Every country not listed anywhere is grey.
     --------------------------------------------------------------- */
  growing: [
    // Western and Northern Europe
    "Austria", "Belgium", "Denmark", "Finland", "France", "Iceland",
    "Ireland", "Italy", "Liechtenstein", "Luxembourg", "Netherlands",
    "Norway", "Portugal", "Spain", "Sweden", "Switzerland",
    "Andorra", "Monaco", "San Marino", "Vatican City",
    "Greece", "Malta", "Cyprus",
    // Islands drawn separately on the map
    "Åland", "Faroe Islands", "Isle of Man", "Jersey", "Guernsey",
    // Eastern Europe
    "Poland", "Czechia", "Slovakia", "Slovenia", "Croatia",
    "Estonia", "Latvia", "Lithuania", "Romania", "Bulgaria",
    "Bosnia and Herzegovina", "Serbia", "Montenegro", "North Macedonia",
    "Albania", "Kosovo", "Moldova", "Ukraine",
    // Outside Europe
    "United States", "Canada", "Japan", "New Zealand",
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
    growingBody:  "There’s no WikiHouse partner here yet, and we’d like there to be.",
    untestedBody: "We’re not actively growing the network here yet, and WikiHouse hasn’t been tested in every climate. You can still become the first partner here.",
    // Shown under both texts above: what a new country needs
    newCountryBody: "To start in a new country, the network needs at least one manufacturer, one engineer and a design & build team in your jurisdiction. If they don’t exist yet, you’ll need to find them.",
    untestedBody2:"WikiHouse is open source, so you’re also welcome to use it here. If you do, share what you learn on the community forum.",

    // Panel text when the Webflow page lists partners under the map
    // ({n} = number of partners, {country} = country name)
    partnersListedOne:  "1 WikiHouse partner is based here.",
    partnersListedMany: "{n} WikiHouse partners are based here.",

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
     COLOURS – any CSS colour: "#111111", "rgb(17,17,17)" …
     Matched to wikihouse.cc: white, black text and the site's warm grey
     (#e2e3de), with two forest greens for the map tones.

     Alternative palettes for the three map tones – to use one,
     copy its three values over the matching lines below:
       Plywood:     partners "#111111", growing "#c8a26c", untested "#e2e3de"
       Monochrome:  partners "#111111", growing "#9b9b95", untested "#e2e3de"
     --------------------------------------------------------------- */
  colours: {
    partners:  "#24432f",   // "partners are based here" (dark forest green)
    growing:   "#a9bfa6",   // "looking to grow the network here" (sage)
    untested:  "#e2e3de",   // everything else (the site's warm grey)
    borders:   "#ffffff",   // lines between countries
    regionLines: "#ffffff", // state / province / nation lines
    selected:  "#24432f",   // hairline around the clicked country (it also darkens slightly)
    sea:       "#ffffff",   // behind the land
    text:      "#000000",
    mutedText: "#666666",
    background:"transparent", // around the map; "transparent" lets the Webflow section show through
    panel:     "transparent", // the box below the map
    panelLine: "#e2e3de",   // frame around the map
    tagBackground: "#efefec", // small label pill in the panel
    button:    "#000000",
    buttonText:"#ffffff",
  },

  /* Colours used only when theme is "dark" (or "auto" and the visitor's device is in dark mode) */
  darkColours: {
    partners:  "#7fa487",
    growing:   "#3f5a46",
    untested:  "#3a3b38",
    borders:   "#111111",
    regionLines: "#111111",
    selected:  "#ffffff",
    sea:       "#111111",
    text:      "#ffffff",
    mutedText: "#a0a09a",
    background:"#111111",
    panel:     "transparent",
    panelLine: "#3a3b38",
    tagBackground: "#2a2b28",
    button:    "#ffffff",
    buttonText:"#000000",
  },

  // "light", "dark", or "auto" (follow the visitor's device). Use "light"
  // unless the Webflow page itself switches to dark mode.
  theme: "light",

  // "square" matches wikihouse.cc (square images and frames); "rounded" softens the map frame.
  corners: "square",

  /* ---------------------------------------------------------------
     FONT – match the Webflow site.
     The site looks like it uses Inter (or something very close).
     ⚠ Check the real font name in Webflow (Site settings → Fonts, or the
     Variables panel) and change these two lines if it's different.
     --------------------------------------------------------------- */
  font: {
    family: "'Inter', system-ui, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif",
    stylesheet: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500&display=swap",
  },

  /* ---------------------------------------------------------------
     MAP BEHAVIOUR
     --------------------------------------------------------------- */
  zoom: {
    max: 8,              // how far in visitors can zoom (8 = eight times)
    zoomOnClick: true,   // clicking a country zooms in on it as well as opening the panel
  },
  regions: {
    show: true,          // state / province / nation lines
    labels: true,        // their names (or short forms like "TX", "NSW" where the full name doesn't fit)
    // Which countries show these lines. Add or remove countries here; it doesn't change their colour.
    countries: [
      "United States",
      "Canada",
      "Australia",
      "United Kingdom",
    ],
  },
};
