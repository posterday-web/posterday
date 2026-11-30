// Writes the calendars people subscribe to, from shows.js: calendar.ics for UK shows (as before),
// one per other country (calendar-us.ics and so on) and calendar-all.ics with every show.
// Run with: node tools/build-calendar.js
// A GitHub Action runs this for you whenever shows.js changes, so you don't need to.
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { ics, feedFile } = require("../calendar.js");

const root = path.join(__dirname, "..");
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "shows.js"), "utf8"), sandbox);
const { SHOWS, UPDATED, COUNTRIES } = sandbox.window;

// Use the "updated" date in shows.js as the timestamp, so the file only changes when the shows do.
const updated = new Date(UPDATED + " 12:00 UTC");
const stamp = (isNaN(updated) ? new Date() : updated).toISOString().slice(0, 10).replace(/-/g, "") + "T000000Z";

function write(file, shows, opts) {
  fs.writeFileSync(path.join(root, file), ics(shows, Object.assign({ feed: true, stamp }, opts)));
  console.log(file + ": " + shows.filter(s => s.start).length + " shows with dates");
}
for (const c of Object.keys(COUNTRIES)) {
  const shows = SHOWS.filter(s => s.country === c);
  if (!shows.length) continue;
  const where = COUNTRIES[c].where;
  write(feedFile(c), shows, c === "GB" ? {} : {
    name: "degree shows in " + where,
    desc: "Art and design degree shows in " + where,
    tz: (COUNTRIES[c].tz || "").split(" ").find(z => /^[A-Z][a-z]+\/[A-Za-z_]+$/.test(z)) || "UTC"
  });
}
write("calendar-all.ics", SHOWS, { name: "degree shows, UK and worldwide", desc: "Art and design degree shows in the UK and worldwide", tz: "UTC" });
