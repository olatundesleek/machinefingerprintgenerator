// fingerprint-generator.js (CommonJS for pkg)
const si = require("systeminformation");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

async function getFingerprint(outputFile) {
  try {
    // =========================
    // Collect BIOS info
    // =========================
    const bios = await si.bios();
    const biosSerial = bios.serial?.trim() || "";
    const biosVersion = bios.version?.trim() || "";

    // =========================
    // Collect first disk info
    // =========================
    const disk = await si.diskLayout();
    const diskSerial = disk[0]?.serialNum?.trim() || "";
    const diskName = disk[0]?.name?.trim() || "";

    // =========================
    // Canonicalize info for consistent hash
    // =========================
    const source = {
      biosSerial,
      biosVersion,
      diskSerial,
      diskName,
    };

    const raw = JSON.stringify(source);
    const fingerprint = crypto.createHash("sha256").update(raw).digest("hex");

    const output = {
      fingerprint,
      source,
    };

    // =========================
    // Print to console
    // =========================
    console.log(JSON.stringify(output, null, 2));

    // =========================
    // Save JSON file if requested
    // =========================
    if (outputFile) {
      const absPath = path.resolve(outputFile);
      fs.writeFileSync(absPath, JSON.stringify(output, null, 2), "utf8");
      console.log(`\n✅ Fingerprint saved to ${absPath}`);
    }

    // Keep console open
    console.log("\nPress Enter to exit...");
    process.stdin.resume();
  } catch (err) {
    console.error("Error generating fingerprint:", err);
    console.log("\nPress Enter to exit...");
    process.stdin.resume();
  }
}

// Run and optionally save to fingerprint.json
getFingerprint("fingerprint.json");
