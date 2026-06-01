/**
 * Scrape map data from faworee.com/soundspacecustoms/
 * Outputs scraped-maps.json with all map entries.
 *
 * Usage: node scripts/scrape.mjs
 */

import puppeteer from "puppeteer";
import { writeFileSync } from "fs";

const URL = "https://faworee.com/soundspacecustoms/";

const DIFFICULTY_CATEGORY = {
  "🟩": { label: "Easy", base: 2 },
  "🟨": { label: "Medium", base: 3 },
  "🟥": { label: "Hard", base: 5 },
  "🟪": { label: "Logic", base: 6 },
  "⬜": { label: "Brrr", base: 8 },
  "🟦": { label: "Tasukete", base: 10 },
};

async function scrape() {
  console.log("Launching browser…");
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  console.log(`Navigating to ${URL}`);
  await page.goto(URL, { waitUntil: "networkidle2", timeout: 60000 });

  console.log("Waiting for cards to load…");
  await page.waitForSelector("a[href*='raw.githubusercontent.com'], a[href*='gist.githubusercontent.com']", { timeout: 30000 });

  await new Promise((r) => setTimeout(r, 3000));

  console.log("Extracting map data from DOM…");
  const rawMaps = await page.evaluate(() => {
    const maps = [];

    const cards = document.querySelectorAll(".map-card");

    for (const card of cards) {
      try {
        const link = card.querySelector(".map-title a, a[href*='raw.githubusercontent.com'], a[href*='gist.githubusercontent.com']");
        if (!link) continue;
        const title = link.textContent.trim();
        const githubRawUrl = link.href;
        if (!title || !githubRawUrl) continue;

        const cardText = card.innerText || "";
        const lines = cardText.split("\n").map((l) => l.trim()).filter(Boolean);

        let starRating = 0;
        const starMatch = cardText.match(/★\s*([\d.]+)/);
        if (starMatch) starRating = parseFloat(starMatch[1]);

        let artist = "";
        let creator = "";
        const titleIdx = lines.findIndex((l) => l === title);
        if (titleIdx >= 0 && titleIdx + 1 < lines.length) {
          artist = lines[titleIdx + 1];
        }

        const mapperLine = lines.find((l) => l.startsWith("Mapper:"));
        if (mapperLine) {
          const m = mapperLine.match(/^Mapper:\s*(.+?)\s*-\s*Difficulty:/);
          if (m) creator = m[1].trim();
          else creator = mapperLine.replace("Mapper:", "").trim();
        }

        let difficultyEmoji = "";
        const diffIdx = lines.findIndex((l) => l.includes("Difficulty:"));
        if (diffIdx >= 0 && diffIdx + 1 < lines.length) {
          const nextLine = lines[diffIdx + 1];
          if (/^[🟩🟨🟥🟪⬜🟦]$/.test(nextLine)) {
            difficultyEmoji = nextLine;
          }
        }

        let copyCount = 0;
        const copyLine = lines.find((l) => l.match(/^\d[\d,]*\s*cop/i));
        if (copyLine) {
          const cm = copyLine.match(/^([\d,]+)/);
          if (cm) copyCount = parseInt(cm[1].replace(/,/g, ""), 10);
        }

        let patterns = "";
        const patIdx = lines.findIndex((l) => l === "Patterns:");
        if (patIdx >= 0 && patIdx + 1 < lines.length) {
          patterns = lines[patIdx + 1];
          if (patterns === "No Pattern Data" || patterns === "None") patterns = "";
        }

        let duration = "";
        let noteCount = 0;
        const durLine = lines.find((l) => /^\d+:\d{2}\s*-$/.test(l));
        if (durLine) {
          duration = durLine.replace(/\s*-$/, "").trim();
          const durIdx = lines.indexOf(durLine);
          if (durIdx + 1 < lines.length) {
            const nc = lines[durIdx + 1].replace(/,/g, "");
            if (/^\d+$/.test(nc)) noteCount = parseInt(nc, 10);
          }
        }

        maps.push({
          title,
          artist,
          creator,
          githubRawUrl,
          starRating,
          difficultyEmoji,
          copyCount,
          patterns,
          duration,
          noteCount,
        });
      } catch (e) {
      }
    }

    return maps;
  });

  await browser.close();

  const maps = rawMaps.map((m) => {
    let suggestedDifficulty = Math.round(m.starRating);
    if (suggestedDifficulty < 1) suggestedDifficulty = 1;
    if (suggestedDifficulty > 10) suggestedDifficulty = 10;

    if (!suggestedDifficulty && m.difficultyEmoji && DIFFICULTY_CATEGORY[m.difficultyEmoji]) {
      suggestedDifficulty = DIFFICULTY_CATEGORY[m.difficultyEmoji].base;
    }

    return {
      title: m.title,
      artist: m.artist || "Unknown",
      creator: m.creator || "Unknown",
      github_raw_url: m.githubRawUrl,
      suggested_difficulty: suggestedDifficulty || 5,
      copy_count: m.copyCount || 0,
      _meta: {
        original_star_rating: m.starRating,
        difficulty_emoji: m.difficultyEmoji,
        patterns: m.patterns,
        duration: m.duration,
        note_count: m.noteCount,
      },
    };
  });

  const seen = new Set();
  const unique = maps.filter((m) => {
    if (seen.has(m.github_raw_url)) return false;
    seen.add(m.github_raw_url);
    return true;
  });

  console.log(`\nScraped ${rawMaps.length} entries, ${unique.length} unique maps`);

  const outPath = "scripts/scraped-maps.json";
  writeFileSync(outPath, JSON.stringify(unique, null, 2));
  console.log(`Saved to ${outPath}`);
}

scrape().catch((err) => {
  console.error("Scrape failed:", err);
  process.exit(1);
});
