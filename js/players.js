const POWER_RANKING_SEASONS = [
  { id: "2027-1h", label: "2027 First Half Power Rankings", start: "10/11/2026", end: "4/4/2027" },
  { id: "2026-2h", label: "2026 Second Half Power Rankings", start: "4/12/2026", end: "10/4/2026" },
  { id: "2026-1h", label: "2026 First Half Power Rankings", start: "11/9/2025", end: "4/5/2026" },
  { id: "2025-2h", label: "2025 Second Half Power Rankings", start: "7/27/2025", end: "11/2/2025" },
  { id: "2025-1h", label: "2025 First Half Power Rankings", start: "4/13/2025", end: "7/20/2025" },
  { id: "2025-pre", label: "2025 Preseason Power Rankings", start: "11/10/2024", end: "4/6/2025" },
  { id: "2024-2h", label: "2024 Second Half Power Rankings", start: "7/21/2024", end: "11/3/2024" },
  { id: "2024-1h", label: "2024 First Half Power Rankings", start: "4/7/2024", end: "7/14/2024" },
  { id: "2024-pre", label: "2024 Preseason Power Rankings", start: "11/5/2023", end: "3/31/2024" },
  { id: "2023-2h", label: "2023 Second Half Power Rankings", start: "8/6/2023", end: "10/29/2023" },
  { id: "2023-1h", label: "2023 First Half Power Rankings", start: "4/9/2023", end: "7/30/2023" },
  { id: "2023-pre", label: "2023 Preseason Power Rankings", start: "11/6/2022", end: "4/2/2023" },
  { id: "2022-2h", label: "2022 Second Half Power Rankings", start: "7/31/2022", end: "10/30/2022" }
];

const SEED_DATA = [
  "Date\tRank\tPlayers\tAVG\tOBP\tSLG\tOPS\tSO\tBB\tBB/K\tHR%\t\tRank\tPlayers\tIP\tG\tW\tL\tERA\tWHIP\tSV\tHLD",
  "2026/12/13\t\tTEAM RECORD\t0.231\t0.274\t0.356\t0.630\t29312\t6178\t0.21\t2.5\t\t\tTEAM RECORD\t27478.0\t3125\t1444\t1303\t2.98\t1.05\t944\t772",
  "2026/12/13\t1\tW.McCovey\t0.258\t0.328\t0.520\t0.848\t3014\t1198\t0.40\t6.6\t\t1\tS.Ohtani '22\t4325.0\t616\t269\t161\t1.60\t0.76\t0\t0",
  "2026/12/13\t2\tJ.Edmonds '95\t0.274\t0.304\t0.461\t0.765\t3333\t553\t0.17\t3.6\t\t2\tS.Shields '05\t1497.2\t1618\t104\t81\t2.01\t0.85\t82\t683",
  "2026/12/13\t3\tA.Rendon '20\t0.272\t0.326\t0.397\t0.723\t2954\t931\t0.32\t1.9\t\t3\tD.Bundy '20\t4434.1\t625\t303\t160\t2.04\t0.87\t0\t0",
  "2026/12/13\t4\tT.Speaker '23\t0.274\t0.337\t0.364\t0.701\t2947\t1157\t0.39\t1.4\t\t4\tG.Maddux\t4239.0\t616\t214\t199\t2.07\t0.92\t0\t0",
  "2026/12/13\t5\tR.Hornsby '25\t0.250\t0.320\t0.343\t0.663\t2786\t1269\t0.46\t1.7\t\t5\tR.Iglesias '21\t946.1\t990\t5\t40\t2.19\t0.84\t858\t6",
  "2026/12/13\t6\tR.Carew '77\t0.220\t0.241\t0.338\t0.579\t3298\t324\t0.10\t2.8\t\t6\tD.Sutton '72\t4256.2\t616\t238\t196\t2.33\t1.03\t0\t0",
  "2026/12/13\t6\tM.Trout '20\t0.220\t0.232\t0.347\t0.579\t3464\t196\t0.06\t3.0\t\t7\tJ.Smith '14\t904.1\t549\t31\t0\t2.41\t1.02\t0\t1",
  "2026/12/13\t8\tZ.Neto '25\t0.197\t0.217\t0.274\t0.491\t3952\t272\t0.07\t0.7\t\t8\tT.Percival '96\t923.1\t538\t32\t0\t3.06\t1.19\t0\t1",
  "2026/12/13\t9\tL.O'Hoppe '24\t0.100\t0.123\t0.133\t0.256\t3564\t278\t0.08\t0.6\t\t9\tR.Detmers '25\t1092.2\t593\t23\t0\t3.96\t1.33\t0\t1",
  "2026/12/13\t\t\t\t\t\t\t\t\t\t\t\t10\tH.Street '15\t706.2\t614\t57\t135\t4.32\t1.42\t4\t80",
  "2026/12/13\t\t\t\t\t\t\t\t\t\t\t\t11\tJ.Marichal '65\t3748.1\t616\t168\t289\t4.72\t1.33\t0\t0",
  "2026/12/13\t\t\t\t\t\t\t\t\t\t\t\t12\tY.Petit '17\t69.0\t43\t0\t0\t16.96\t3.03\t0\t0"
].join("\n");

const HEADER_TOKENS = new Set([
  "rank", "player", "players", "avg", "obp", "slg", "ops",
  "so", "bb", "bb/k", "bbk", "hr", "hr%", "ip", "g", "w", "l",
  "era", "whip", "sv", "hld", "date", "team", "ovr"
]);

function parseYMD(dateStr) {
  const parts = String(dateStr).trim().split("/");
  const y = Number(parts[0]);
  const m = Number(parts[1]) || 1;
  const d = Number(parts[2]) || 1;
  return new Date(y, m - 1, d);
}

function parseMDY(dateStr) {
  const parts = String(dateStr).trim().split("/");
  const m = Number(parts[0]) || 1;
  const d = Number(parts[1]) || 1;
  const y = Number(parts[2]);
  return new Date(y, m - 1, d);
}

function getSeasonForDate(dateStr) {
  const dt = parseYMD(dateStr);
  for (const s of POWER_RANKING_SEASONS) {
    if (dt >= parseMDY(s.start) && dt <= parseMDY(s.end)) {
      return s;
    }
  }
  const yr = String(dateStr).split("/")[0];
  return { id: "other", label: "Other (" + yr + ")", start: "", end: "" };
}

function normalizePlayerName(raw) {
  let n = String(raw || "").trim().replace(/\s+/g, " ");
  n = n.replace(/^([A-Z])\.([A-Z])/, function (_, a, b) { return a + ". " + b; });
  n = n.replace(/\s(\d{2})$/, function (_, yy) { return " '" + yy; });
  return n;
}

function isHeaderOrJunkName(name) {
  const cleaned = String(name || "").trim().toLowerCase();
  if (!cleaned) return true;
  if (cleaned === "team record") return false;
  return HEADER_TOKENS.has(cleaned);
}

function isHeaderRowCols(cols) {
  const c1 = String(cols[1] || "").trim().toLowerCase();
  const c2 = String(cols[2] || "").trim().toLowerCase();
  const c3 = String(cols[3] || "").trim().toLowerCase();
  if (c1 === "rank" || c2 === "player" || c2 === "players" || c2 === "avg" || c3 === "avg" || c3 === "obp") {
    return true;
  }
  return false;
}

function cleanVal(v, digits, isRate) {
  if (v == null) return "N/A";
  const s = String(v).trim();
  if (!s || s.toUpperCase() === "N/A") return "N/A";
  if (HEADER_TOKENS.has(s.toLowerCase())) return "N/A";
  const num = parseFloat(s.replace(/,/g, ""));
  if (Number.isNaN(num)) return s;
  if (isRate) return num.toFixed(3).replace(/^0(?=\.)/, "");
  if (typeof digits === "number") return num.toFixed(digits);
  return Number.isInteger(num) ? Math.trunc(num) : num;
}

function buildDefaultCard(name, position) {
  const isTrout20 = name === "M. Trout '20";
  const yrMatch = name.match(/'(\d{2})$/);
  const yrNum = yrMatch ? Number(yrMatch[1]) : NaN;
  const cardYear = Number.isNaN(yrNum) ? "—" : (yrNum > 30 ? "19" + yrMatch[1] : "20" + yrMatch[1]);
  const isBat = position === "Batter";

  if (isTrout20) {
    return {
      team: "LAA", position: "Batter", type: "Signature", ovr: "71", available: "Yes", year: "2020", supreme: false,
      mlb: { year: "20", g: "53", avg: ".281", ab: "199", h: "56", hr: "17", sb: "1" },
      base: { CON: "75", POW: "88 (+3)", EYE: "72", SPD: "58", FLD: "66 (-3)" },
      skills: ["Bad Ball Hitter Lv. 6", "Barrel it up Lv. 8", "Spotlight Lv. 5"],
      upgrades: {
        blackDiamond: ["+1", "+1", "+1", "+1", "+1"],
        specialTraining: ["+4", "+12", "+10", "0", "0"],
        signatureIncrease: ["+12", "+12", "+12", "+12", "+12"],
        development: ["+12", "+20", "+13", "+5", "+7"],
        gradeIncrease: ["+17", "+22", "+15", "+8", "+13"],
        normalLineup: ["142", "169", "153", "101", "116"]
      },
      cardArt: "trout-demo"
    };
  }

  return {
    team: "—", position: position, type: "—", ovr: "—", available: "—", year: cardYear, supreme: false,
    mlb: { year: cardYear, g: "—", avg: "—", ab: "—", h: "—", hr: "—", sb: "—" },
    base: isBat
      ? { CON: "—", POW: "—", EYE: "—", SPD: "—", FLD: "—" }
      : { LOC: "—", VEL: "—", STA: "—", FB: "—", BRK: "—" },
    skills: ["", "", ""],
    upgrades: {
      blackDiamond: ["—", "—", "—", "—", "—"],
      specialTraining: ["—", "—", "—", "—", "—"],
      signatureIncrease: ["—", "—", "—", "—", "—"],
      development: ["—", "—", "—", "—", "—"],
      gradeIncrease: ["—", "—", "—", "—", "—"],
      normalLineup: ["—", "—", "—", "—", "—"]
    },
    cardArt: ""
  };
}

function stripWrappedQuotes(line) {
  let s = String(line || "").replace(/\r$/, "");
  if (s.startsWith('"') && s.endsWith('"') && s.length >= 2) {
    s = s.slice(1, -1).split('""').join('"');
  }
  return s;
}

function loadSavedCardsMap() {
  const savedRaw = localStorage.getItem("diamondVaultCardData");
  const savedMap = new Map();
  if (!savedRaw) return savedMap;
  try {
    const parsed = JSON.parse(savedRaw);
    if (Array.isArray(parsed)) {
      parsed.forEach(function (item) {
        if (!item || isHeaderOrJunkName(item.name)) return;
        const cleanName = normalizePlayerName(item.name);
        savedMap.set(cleanName + "|" + item.position, item.card);
      });
    }
  } catch (e) {}
  return savedMap;
}

function finalizeArchive(snapshotsMap) {
  const snapshots = Array.from(snapshotsMap.values()).sort(function (a, b) {
    return parseYMD(b.date) - parseYMD(a.date);
  });

  const seasons = POWER_RANKING_SEASONS
    .map(function (s) { return { id: s.id, label: s.label, range: s.start + " - " + s.end }; })
    .filter(function (s) { return snapshots.some(function (snap) { return snap.seasonId === s.id; }); });

  if (snapshots.some(function (snap) { return snap.seasonId === "other"; })) {
    seasons.push({ id: "other", label: "Other Dates", range: "" });
  }

  const savedMap = loadSavedCardsMap();
  const playersMap = new Map();

  for (let i = 0; i < snapshots.length; i += 1) {
    const snap = snapshots[i];
    for (let j = 0; j < snap.batters.length; j += 1) {
      const b = snap.batters[j];
      if (!b.name || b.name === "TEAM RECORD" || isHeaderOrJunkName(b.name)) continue;
      const key = b.name + "|Batter";
      if (!playersMap.has(key)) {
        playersMap.set(key, {
          id: key,
          name: b.name,
          position: "Batter",
          weekly: [],
          card: savedMap.get(key) || buildDefaultCard(b.name, "Batter")
        });
      }
      playersMap.get(key).weekly.push({
        date: snap.date,
        seasonId: snap.seasonId,
        seasonLabel: snap.seasonLabel,
        rank: b.rank,
        AVG: b.AVG, OBP: b.OBP, SLG: b.SLG, OPS: b.OPS,
        SO: b.SO, BB: b.BB, BBK: b.BBK, HR: b.HR
      });
    }

    for (let k = 0; k < snap.pitchers.length; k += 1) {
      const p = snap.pitchers[k];
      if (!p.name || p.name === "TEAM RECORD" || isHeaderOrJunkName(p.name)) continue;
      const key = p.name + "|Pitcher";
      if (!playersMap.has(key)) {
        playersMap.set(key, {
          id: key,
          name: p.name,
          position: "Pitcher",
          weekly: [],
          card: savedMap.get(key) || buildDefaultCard(p.name, "Pitcher")
        });
      }
      playersMap.get(key).weekly.push({
        date: snap.date,
        seasonId: snap.seasonId,
        seasonLabel: snap.seasonLabel,
        rank: p.rank,
        IP: p.IP, G: p.G, W: p.W, L: p.L,
        ERA: p.ERA, WHIP: p.WHIP, SV: p.SV, HLD: p.HLD
      });
    }
  }

  return { snapshots: snapshots, seasons: seasons, players: Array.from(playersMap.values()) };
}

function buildArchiveFromExport(exported) {
  const rawSnaps = Array.isArray(exported && exported.snapshots) ? exported.snapshots : [];
  const snapshotsMap = new Map();

  for (let i = 0; i < rawSnaps.length; i += 1) {
    const s = rawSnaps[i];
    if (!s || !s.date) continue;
    const seasonObj = getSeasonForDate(s.date);
    snapshotsMap.set(s.date, {
      date: s.date,
      seasonId: s.seasonId || seasonObj.id,
      seasonLabel: s.seasonLabel || seasonObj.label,
      batterTeam: s.batterTeam || null,
      pitcherTeam: s.pitcherTeam || null,
      batters: (Array.isArray(s.batters) ? s.batters : [])
        .filter(function (b) { return b && !isHeaderOrJunkName(b.name); })
        .map(function (b) {
          return {
            rank: b.rank != null ? Number(b.rank) : null,
            name: b.name === "TEAM RECORD" ? "TEAM RECORD" : normalizePlayerName(b.name),
            AVG: cleanVal(b.AVG, 3, true),
            OBP: cleanVal(b.OBP, 3, true),
            SLG: cleanVal(b.SLG, 3, true),
            OPS: cleanVal(b.OPS, 3, true),
            SO: cleanVal(b.SO, null, false),
            BB: cleanVal(b.BB, null, false),
            BBK: cleanVal(b.BBK, 2, false),
            HR: cleanVal(b.HR, 1, false)
          };
        }),
      pitchers: (Array.isArray(s.pitchers) ? s.pitchers : [])
        .filter(function (p) { return p && !isHeaderOrJunkName(p.name); })
        .map(function (p) {
          return {
            rank: p.rank != null ? Number(p.rank) : null,
            name: p.name === "TEAM RECORD" ? "TEAM RECORD" : normalizePlayerName(p.name),
            IP: cleanVal(p.IP, 1, false),
            G: cleanVal(p.G, null, false),
            W: cleanVal(p.W, null, false),
            L: cleanVal(p.L, null, false),
            ERA: cleanVal(p.ERA, 2, false),
            WHIP: cleanVal(p.WHIP, 2, false),
            SV: cleanVal(p.SV, null, false),
            HLD: cleanVal(p.HLD, null, false)
          };
        })
    });
  }

  return finalizeArchive(snapshotsMap);
}

function parseStatsArchive(input) {
  const battersText = input && input.battersText ? input.battersText : "";
  const pitchersText = input && input.pitchersText ? input.pitchersText : "";
  const snapshotsMap = new Map();

  function ensureSnap(dateStr) {
    if (!snapshotsMap.has(dateStr)) {
      const seasonObj = getSeasonForDate(dateStr);
      snapshotsMap.set(dateStr, {
        date: dateStr,
        seasonId: seasonObj.id,
        seasonLabel: seasonObj.label,
        batterTeam: null,
        pitcherTeam: null,
        batters: [],
        pitchers: []
      });
    }
    return snapshotsMap.get(dateStr);
  }

  if (battersText) {
    let curDate = null;
    const lines = battersText.split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      const cleaned = stripWrappedQuotes(lines[i]);
      const cols = cleaned.split("\t").map(function (c) { return c.trim(); });
      if (!cols.some(Boolean)) continue;
      if (isHeaderRowCols(cols)) continue;

      if (/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(cols[0])) {
        curDate = cols[0];
      }
      if (!curDate) continue;
      const snap = ensureSnap(curDate);

      const bRank = cols[1];
      const bName = cols[2];
      if (bName && !isHeaderOrJunkName(bName)) {
        const entry = {
          rank: bRank && !Number.isNaN(Number(bRank)) ? Number(bRank) : null,
          name: bName === "TEAM RECORD" ? "TEAM RECORD" : normalizePlayerName(bName),
          AVG: cleanVal(cols[3], 3, true),
          OBP: cleanVal(cols[4], 3, true),
          SLG: cleanVal(cols[5], 3, true),
          OPS: cleanVal(cols[6], 3, true),
          SO: cleanVal(cols[7], null, false),
          BB: cleanVal(cols[8], null, false),
          BBK: cleanVal(cols[9], 2, false),
          HR: cleanVal(cols[10], 1, false)
        };
        if (bName === "TEAM RECORD") snap.batterTeam = entry;
        else snap.batters.push(entry);
      }

      if (cols.length > 13 && cols[13] && !isHeaderOrJunkName(cols[13])) {
        const pRank = cols[12];
        const pName = cols[13];
        const entry = {
          rank: pRank && !Number.isNaN(Number(pRank)) ? Number(pRank) : null,
          name: pName === "TEAM RECORD" ? "TEAM RECORD" : normalizePlayerName(pName),
          IP: cleanVal(cols[14], 1, false),
          G: cleanVal(cols[15], null, false),
          W: cleanVal(cols[16], null, false),
          L: cleanVal(cols[17], null, false),
          ERA: cleanVal(cols[18], 2, false),
          WHIP: cleanVal(cols[19], 2, false),
          SV: cleanVal(cols[20], null, false),
          HLD: cleanVal(cols[21], null, false)
        };
        if (pName === "TEAM RECORD") snap.pitcherTeam = entry;
        else snap.pitchers.push(entry);
      }
    }
  }

  if (pitchersText) {
    let curDate = null;
    const lines = pitchersText.split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      const cleaned = stripWrappedQuotes(lines[i]);
      const cols = cleaned.split("\t").map(function (c) { return c.trim(); });
      if (!cols.some(Boolean)) continue;
      if (isHeaderRowCols(cols)) continue;

      if (/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(cols[0])) {
        curDate = cols[0];
      }
      if (!curDate) continue;
      const snap = ensureSnap(curDate);

      const pRank = cols[1];
      const pName = cols[2];
      if (pName && !isHeaderOrJunkName(pName)) {
        const entry = {
          rank: pRank && !Number.isNaN(Number(pRank)) ? Number(pRank) : null,
          name: pName === "TEAM RECORD" ? "TEAM RECORD" : normalizePlayerName(pName),
          IP: cleanVal(cols[3], 1, false),
          G: cleanVal(cols[4], null, false),
          W: cleanVal(cols[5], null, false),
          L: cleanVal(cols[6], null, false),
          ERA: cleanVal(cols[7], 2, false),
          WHIP: cleanVal(cols[8], 2, false),
          SV: cleanVal(cols[9], null, false),
          HLD: cleanVal(cols[10], null, false)
        };
        if (pName === "TEAM RECORD") snap.pitcherTeam = entry;
        else snap.pitchers.push(entry);
      }
    }
  }

  return finalizeArchive(snapshotsMap);
}

window.playerArchive =
  typeof FULL_ARCHIVED_DATA !== "undefined"
    ? buildArchiveFromExport(FULL_ARCHIVED_DATA)
    : parseStatsArchive({ battersText: SEED_DATA, pitchersText: "" });

window.loadAllStatsFiles = async function () {
  async function tryFetch(name) {
    try {
      const res = await fetch(name);
      if (!res.ok) return "";
      return await res.text();
    } catch (e) {
      return "";
    }
  }

  const batCsv = await tryFetch("Batters.csv");
  const pitCsv = await tryFetch("Pitchers.csv");
  const combinedTxt = await tryFetch("Ranked_Stats.txt");

  if (batCsv || pitCsv) {
    const parsed = parseStatsArchive({ battersText: batCsv, pitchersText: pitCsv });
    if (parsed.snapshots.length) {
      window.playerArchive = parsed;
      return true;
    }
  }
  if (combinedTxt) {
    const parsed = parseStatsArchive({ battersText: combinedTxt, pitchersText: "" });
    if (parsed.snapshots.length) {
      window.playerArchive = parsed;
      return true;
    }
  }
  return false;
};