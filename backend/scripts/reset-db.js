// Restores db.json from db.seed.json. Run with: npm run reset-db
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
fs.copyFileSync(path.join(root, "db.seed.json"), path.join(root, "db.json"));
console.log("db.json reset from db.seed.json");
