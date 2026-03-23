const fs = require("fs");
const lines = fs.readFileSync("frontend/franchies/src/pages/guest/GuestPage.tsx", "utf8").split(/\r?\n/);
for (let i = 380; i < 430; i++) {
  if (lines[i]) console.log(`${i+1}: ${lines[i]}`);
}
