// Checks shows.js: every show needs a different name and a known country, and the map
// must be able to place it. Lists any problems, then where every show lands with --all.
// Usage: node tools/check-places.js        (only problems)
//        node tools/check-places.js --all  (every show)
const path = require("path");
global.window = {};
require(path.join(__dirname, "..", "shows.js"));
require(path.join(__dirname, "..", "places.js"));
const all = process.argv.includes("--all");
let missing = 0;
const seen = new Set();
for (const s of window.SHOWS) {
  if (seen.has(s.name)) { missing++; console.log("SAME NAME AS ANOTHER SHOW  " + s.name + "  (give one of them a clearer name)"); }
  seen.add(s.name);
  if (!window.COUNTRIES[s.country]) { missing++; console.log("UNKNOWN COUNTRY  " + s.name + "  (" + s.country + ")"); }
}
for (const s of window.SHOWS) {
  const p = window.placeShow(s);
  if (!p) { missing++; console.log("NOT PLACED  " + s.name + "  (" + s.city + ")"); }
  else if (all) console.log(p.map(n => n.toFixed(4)).join(", ").padEnd(20) + s.name + "  (" + s.city + ")");
}
console.log(missing ? missing + " problem(s) found." : `All ${window.SHOWS.length} shows have different names and are placed on the map.`);
process.exitCode = missing ? 1 : 0;
