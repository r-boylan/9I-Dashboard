const $ = id => document.getElementById(id);
const pages = ["dashboardPage", "registryPage", "statsPage", "cardPage"];

let archive = window.playerArchive;
let activeRole = "Batter";
let activeSeason = archive.seasons[0]?.id || "ALL";
let activeDate = archive.snapshots[0]?.date || "";
let sortKey = "rank";
let sortDir = 1;

let activePlayer = null;
let statsTab = "week";
let playerSeason = "ALL";
let playerWeekDate = null;
let compareTargetId = "";

const fmt = n => (n === "N/A" || n == null || isNaN(Number(n))) ? String(n ?? "—") : Number(n).toLocaleString("en-US");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const BATTER_COLS = [
  ["rank", "RANK"], ["name", "PLAYER"], ["AVG", "AVG"], ["OBP", "OBP"],
  ["SLG", "SLG"], ["OPS", "OPS"], ["SO", "SO"], ["BB", "BB"], ["BBK", "BB/K"], ["HR", "HR%"]
];
const PITCHER_COLS = [
  ["rank", "RANK"], ["name", "PLAYER"], ["IP", "IP"], ["G", "G"],
  ["W", "W"], ["L", "L"], ["ERA", "ERA"], ["WHIP", "WHIP"], ["SV", "SV"], ["HLD", "HLD"]
];

const LOWER_IS_BETTER = new Set(["SO", "ERA", "WHIP", "L"]);

function isStrictlyBetter(statKey, myVal, oppVal) {
  if (myVal === "N/A" || oppVal === "N/A" || myVal == null || oppVal == null) return false;
  const a = parseFloat(String(myVal).replace(/,/g, ""));
  const b = parseFloat(String(oppVal).replace(/,/g, ""));
  if (isNaN(a) || isNaN(b) || a === b) return false;
  return LOWER_IS_BETTER.has(statKey) ? a < b : a > b;
}

function showPage(id) {
  pages.forEach(p => $(p).classList.toggle("hidden", p !== id));
  document.querySelectorAll(".nav-tab").forEach(b =>
    b.classList.toggle("active", b.dataset.page === (id === "registryPage" ? "registry" : "dashboard"))
  );
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".nav-tab").forEach(b =>
  b.addEventListener("click", () => showPage(b.dataset.page === "registry" ? "registryPage" : "dashboardPage"))
);
$("homeLink").addEventListener("click", e => { e.preventDefault(); showPage("dashboardPage"); });

function getSeasonSnapshots(seasonId) {
  if (seasonId === "ALL") return archive.snapshots;
  return archive.snapshots.filter(s => s.seasonId === seasonId);
}

function renderDashboardControls() {
  document.querySelectorAll("#roleToggle .pill-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.role === activeRole);
    btn.onclick = () => {
      activeRole = btn.dataset.role;
      sortKey = "rank";
      sortDir = 1;
      renderDashboardControls();
      renderDashboard();
    };
  });

  const seasonOpts = [{ id: "ALL", label: "All Seasons" }, ...archive.seasons];
  if (!seasonOpts.some(s => s.id === activeSeason)) {
    activeSeason = seasonOpts[0]?.id || "ALL";
  }

  const seasonSel = $("dashboardSeasonSelect");
  seasonSel.innerHTML = seasonOpts.map(s =>
    `<option value="${esc(s.id)}" ${activeSeason === s.id ? "selected" : ""}>${esc(s.label)}</option>`
  ).join("");
  seasonSel.onchange = e => {
    activeSeason = e.target.value;
    const snaps = getSeasonSnapshots(activeSeason);
    if (snaps.length && !snaps.some(s => s.date === activeDate)) {
      activeDate = snaps[0].date;
    }
    renderDashboardControls();
    renderDashboard();
  };

  const snaps = getSeasonSnapshots(activeSeason);
  if (snaps.length && !snaps.some(s => s.date === activeDate)) {
    activeDate = snaps[0].date;
  }
  const dateSel = $("dashboardDateSelect");
  dateSel.innerHTML = snaps.map(s =>
    `<option value="${esc(s.date)}" ${s.date === activeDate ? "selected" : ""}>${esc(s.date)}</option>`
  ).join("");
  dateSel.onchange = e => {
    activeDate = e.target.value;
    renderDashboard();
  };
}

function getStatSortVal(row, key) {
  if (key === "name") return row.name;
  if (key === "rank") return row.rank ?? 999;
  const raw = row[key];
  if (raw === "N/A" || raw == null) return sortDir === 1 ? Infinity : -Infinity;
  return parseFloat(String(raw).replace(/,/g, ""));
}

function renderDashboard() {
  const snap = archive.snapshots.find(s => s.date === activeDate) || archive.snapshots[0];
  if (!snap) return;

  const isBat = activeRole === "Batter";
  const cols = isBat ? BATTER_COLS : PITCHER_COLS;
  const rawRows = isBat ? snap.batters : snap.pitchers;
  const filter = $("dashboardSearch").value.trim().toLowerCase();

  $("dashboardTitleRole").textContent = isBat ? "LINEUP" : "PITCHING";
  $("rosterCount").textContent = rawRows.length;
  $("rosterLabel").textContent = isBat ? "BATTERS" : "PITCHERS";
  $("snapshotDateLabel").textContent = `${snap.date} • ${snap.seasonLabel.toUpperCase()}`;

  $("dashboardHead").innerHTML = `<tr>${cols.map(([k, label]) =>
    `<th class="sortable ${sortKey === k ? "sorted" : ""}" data-sort="${k}">${label} <span class="sort-mark">↕</span></th>`
  ).join("")}<th></th></tr>`;

  document.querySelectorAll("#dashboardHead th.sortable").forEach(th => {
    th.onclick = () => {
      const k = th.dataset.sort;
      sortDir = sortKey === k ? -sortDir : 1;
      sortKey = k;
      renderDashboard();
    };
  });

  const sorted = rawRows
    .filter(r => r.name.toLowerCase().includes(filter))
    .sort((a, b) => {
      const x = getStatSortVal(a, sortKey);
      const y = getStatSortVal(b, sortKey);
      if (typeof x === "string") return x.localeCompare(y) * sortDir;
      return (x - y) * sortDir;
    });

  $("playerRows").innerHTML = sorted.map(r => {
    const playerId = `${r.name}|${activeRole}`;
    const cells = isBat
      ? `<td>${r.AVG}</td><td>${r.OBP}</td><td>${r.SLG}</td><td class="ops">${r.OPS}</td><td>${fmt(r.SO)}</td><td>${fmt(r.BB)}</td><td>${r.BBK}</td><td>${r.HR === "N/A" ? "N/A" : r.HR + "%"}</td>`
      : `<td>${r.IP}</td><td>${fmt(r.G)}</td><td>${fmt(r.W)}</td><td>${fmt(r.L)}</td><td class="ops">${r.ERA}</td><td>${r.WHIP}</td><td>${fmt(r.SV)}</td><td>${fmt(r.HLD)}</td>`;
    return `<tr>
      <td class="rank">${r.rank ?? "—"}</td>
      <td><button class="player-name" data-open-stats="${esc(playerId)}">${esc(r.name)}</button></td>
      ${cells}
      <td><button class="open-card" data-open-card="${esc(playerId)}">VIEW CARD ↗</button></td>
    </tr>`;
  }).join("");

  document.querySelectorAll("[data-open-stats]").forEach(b => b.onclick = () => openStats(b.dataset.openStats));
  document.querySelectorAll("[data-open-card]").forEach(b => b.onclick = () => openCard(b.dataset.openCard));

  const tr = isBat ? snap.batterTeam : snap.pitcherTeam;
  if (tr) {
    $("teamRecordBar").innerHTML = isBat
      ? `<span>TEAM RECORD (${snap.date})</span><b>${tr.AVG} AVG</b><b>${tr.OBP} OBP</b><b>${tr.SLG} SLG</b><b>${tr.OPS} OPS</b><b>${fmt(tr.SO)} SO</b><b>${fmt(tr.BB)} BB</b><b>${tr.HR === "N/A" ? "N/A" : tr.HR + "%"} HR%</b>`
      : `<span>TEAM RECORD (${snap.date})</span><b>${tr.IP} IP</b><b>${fmt(tr.G)} G</b><b>${fmt(tr.W)}-${fmt(tr.L)} W-L</b><b>${tr.ERA} ERA</b><b>${tr.WHIP} WHIP</b><b>${fmt(tr.SV)} SV</b><b>${fmt(tr.HLD)} HLD</b>`;
  } else {
    $("teamRecordBar").innerHTML = "";
  }
}

$("dashboardSearch").addEventListener("input", renderDashboard);

function getStatPairsForRow(row, isBat) {
  if (!row) return [];
  if (isBat) {
    return [
      ["AVG", row.AVG, row.AVG],
      ["OBP", row.OBP, row.OBP],
      ["SLG", row.SLG, row.SLG],
      ["OPS", row.OPS, row.OPS],
      ["SO", row.SO, fmt(row.SO)],
      ["BB", row.BB, fmt(row.BB)],
      ["BBK", row.BBK, row.BBK, "BB/K"],
      ["HR", row.HR, row.HR === "N/A" ? "N/A" : row.HR + "%", "HR%"]
    ];
  }
  return [
    ["IP", row.IP, row.IP],
    ["G", row.G, fmt(row.G)],
    ["W", row.W, fmt(row.W)],
    ["L", row.L, fmt(row.L)],
    ["ERA", row.ERA, row.ERA],
    ["WHIP", row.WHIP, row.WHIP],
    ["SV", row.SV, fmt(row.SV)],
    ["HLD", row.HLD, fmt(row.HLD)]
  ];
}

function openStats(playerId) {
  const p = archive.players.find(x => x.id === playerId);
  if (!p) return;
  activePlayer = p;
  statsTab = "week";
  const pSeasons = Array.from(new Set(p.weekly.map(w => w.seasonId)));
  playerSeason = pSeasons.includes(activeSeason) ? activeSeason : (pSeasons[0] || "ALL");
  const exactWeek = p.weekly.find(w => w.date === activeDate);
  playerWeekDate = exactWeek?.date || p.weekly.find(w => w.seasonId === playerSeason)?.date || p.weekly[0]?.date;
  compareTargetId = "";
  renderStats();
  showPage("statsPage");
}

function renderStats() {
  const p = activePlayer;
  const isBat = p.position === "Batter";
  const pSeasonIds = Array.from(new Set(p.weekly.map(w => w.seasonId)));
  const seasonOptions = [
    { id: "ALL", label: "All Seasons" },
    ...archive.seasons.filter(s => pSeasonIds.includes(s.id))
  ];
  if (!seasonOptions.some(s => s.id === playerSeason)) {
    playerSeason = seasonOptions[0]?.id || "ALL";
  }

  const filteredWeeks = playerSeason === "ALL"
    ? p.weekly
    : p.weekly.filter(w => w.seasonId === playerSeason);

  if (!filteredWeeks.some(w => w.date === playerWeekDate)) {
    playerWeekDate = filteredWeeks[0]?.date;
  }

  const seasonLatest = filteredWeeks[0] || p.weekly[0];
  const selectedWeek = filteredWeeks.find(w => w.date === playerWeekDate) || seasonLatest;
  const activeRow = statsTab === "week" ? selectedWeek : seasonLatest;
  const statPairs = getStatPairsForRow(activeRow, isBat);

  const currentSeasonObj = archive.seasons.find(s => s.id === playerSeason);
  const currentSeasonTitle = playerSeason === "ALL" ? "All Seasons" : (currentSeasonObj?.label || playerSeason);
  const peers = archive.players.filter(x => x.position === p.position && x.id !== p.id);

  $("statsContent").innerHTML = `
    <div class="detail-head">
      <div class="avatar">${esc(p.name.split(" ").map(x => x[0]).join("").slice(0, 2))}</div>
      <div class="detail-name">
        <small>PLAYER PERFORMANCE • ${esc(p.position.toUpperCase())}</small>
        <h2>${esc(p.name.toUpperCase())}</h2>
        <div class="detail-meta">${esc(currentSeasonTitle)} • RANK #${activeRow?.rank ?? "—"} • ${filteredWeeks.length} WEEKS</div>
      </div>
      <div class="jersey">${String(activeRow?.rank ?? 0).padStart(2, "0")}</div>
    </div>

    <div class="stats-controls-bar">
      <div class="date-picker-wrap">
        <label for="playerSeasonSelect">SEASON:</label>
        <select id="playerSeasonSelect">
          ${seasonOptions.map(s => `<option value="${esc(s.id)}" ${playerSeason === s.id ? "selected" : ""}>${esc(s.label)}</option>`).join("")}
        </select>
      </div>
      <div class="tabs" style="margin:0">
        <button class="tab ${statsTab === "week" ? "active" : ""}" data-stat-tab="week">WEEK</button>
        <button class="tab ${statsTab === "season" ? "active" : ""}" data-stat-tab="season">SEASON</button>
      </div>
    </div>

    <div class="snapshot-label">
      ${statsTab === "week"
        ? `<span>WEEKLY SNAPSHOT:</span>
           <select class="week-select" id="playerWeekSelect">
             ${filteredWeeks.map(w => `<option value="${esc(w.date)}" ${w.date === selectedWeek.date ? "selected" : ""}>${esc(w.date)} • ${esc(w.seasonLabel)} (Rank #${w.rank ?? "—"})</option>`).join("")}
           </select>`
        : `<span>${esc(currentSeasonTitle.toUpperCase())} • LATEST SNAPSHOT ${esc(seasonLatest?.date ?? "—")}</span>`
      }
    </div>

    <div class="stat-grid">
      ${statPairs.map(([key, raw, display, label], i) => `
        <div class="stat ${i < 4 ? "primary" : "secondary"}">
          <label>${label || key}</label>
          <strong>${display}</strong>
        </div>
      `).join("")}
    </div>

    <div class="weekly-history">
      <div class="history-title">
        <div>
          <small>${esc(currentSeasonTitle)}</small>
          <h3>WEEK-BY-WEEK LOG (${filteredWeeks.length} WEEKS)</h3>
        </div>
      </div>
      <div class="table-wrap">
        <table class="history-table">
          <thead>
            <tr>
              <th>WEEK DATE</th>
              <th>RANK</th>
              ${(isBat ? BATTER_COLS.slice(2) : PITCHER_COLS.slice(2)).map(([, lbl]) => `<th>${lbl}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${filteredWeeks.map(w => `
              <tr>
                <td>${w.date}</td>
                <td>${w.rank ?? "—"}</td>
                ${isBat
                  ? `<td>${w.AVG}</td><td>${w.OBP}</td><td>${w.SLG}</td><td class="ops">${w.OPS}</td><td>${fmt(w.SO)}</td><td>${fmt(w.BB)}</td><td>${w.BBK}</td><td>${w.HR === "N/A" ? "N/A" : w.HR + "%"}</td>`
                  : `<td>${w.IP}</td><td>${fmt(w.G)}</td><td>${fmt(w.W)}</td><td>${fmt(w.L)}</td><td class="ops">${w.ERA}</td><td>${w.WHIP}</td><td>${fmt(w.SV)}</td><td>${fmt(w.HLD)}</td>`
                }
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>

    <div class="detail-bottom">
      <div class="compare-controls">
        <select id="compareSelect">
          <option value="">Compare with another ${p.position.toLowerCase()}...</option>
          ${peers.map(peer => `<option value="${esc(peer.id)}" ${peer.id === compareTargetId ? "selected" : ""}>${esc(peer.name)}</option>`).join("")}
        </select>
        <button class="compare-button" id="runCompareBtn">COMPARE STATS</button>
      </div>
      <button class="compare-button secondary-btn" id="statsViewCard">VIEW IN-GAME CARD DETAILS ↗</button>
    </div>

    <div id="compareArea"></div>
  `;

  $("playerSeasonSelect").onchange = e => {
    playerSeason = e.target.value;
    renderStats();
  };

  document.querySelectorAll("[data-stat-tab]").forEach(btn => {
    btn.onclick = () => {
      statsTab = btn.dataset.statTab;
      renderStats();
    };
  });

  const wkSel = $("playerWeekSelect");
  if (wkSel) {
    wkSel.onchange = e => {
      playerWeekDate = e.target.value;
      renderStats();
    };
  }

  $("compareSelect").onchange = e => {
    compareTargetId = e.target.value;
    renderCompare(activeRow);
  };
  $("runCompareBtn").onclick = () => {
    compareTargetId = $("compareSelect").value;
    renderCompare(activeRow);
  };
  $("statsViewCard").onclick = () => openCard(p.id);

  if (compareTargetId) renderCompare(activeRow);
}

function renderCompare(myRow) {
  const area = $("compareArea");
  if (!area) return;
  if (!compareTargetId) {
    area.innerHTML = "";
    return;
  }

  const peer = archive.players.find(x => x.id === compareTargetId);
  if (!peer) return;

  const isBat = activePlayer.position === "Batter";
  const peerRow =
    peer.weekly.find(w => w.date === myRow.date) ||
    (playerSeason !== "ALL" ? peer.weekly.find(w => w.seasonId === playerSeason) : null) ||
    peer.weekly[0];

  const myPairs = getStatPairsForRow(myRow, isBat);
  const peerPairs = getStatPairsForRow(peerRow, isBat);

  const buildTable = (pairs, otherPairs) =>
    `<table><tbody>${pairs.map(([key, raw, display, label], idx) => {
      const oppRaw = otherPairs[idx]?.[1];
      const better = isStrictlyBetter(key, raw, oppRaw);
      return `<tr><td>${label || key}</td><td class="${better ? "better" : ""}">${display}</td></tr>`;
    }).join("")}</tbody></table>`;

  area.innerHTML = `
    <div class="compare-area">
      <h3>HEAD-TO-HEAD COMPARISON</h3>
      <p class="compare-sub">Only numbers strictly better than the compared player are highlighted in gold.</p>
      <div class="compare-cards">
        <div class="compare-card">
          <h4>${esc(activePlayer.name)}</h4>
          <div class="compare-meta">DATE: ${myRow.date} • RANK #${myRow.rank ?? "—"}</div>
          ${buildTable(myPairs, peerPairs)}
        </div>
        <div class="compare-card">
          <h4>${esc(peer.name)}</h4>
          <div class="compare-meta">DATE: ${peerRow.date} • RANK #${peerRow.rank ?? "—"}</div>
          ${buildTable(peerPairs, myPairs)}
        </div>
      </div>
    </div>
  `;
}

function openCard(playerId) {
  const p = archive.players.find(x => x.id === playerId);
  if (!p) return;
  activePlayer = p;
  renderCard();
  showPage("cardPage");
}

function renderCard() {
  const p = activePlayer, c = p.card, bat = c.position !== "Pitcher";
  const keys = bat ? ["CON", "POW", "EYE", "SPD", "FLD"] : ["LOC", "VEL", "STA", "FB", "BRK"];
  const u = c.upgrades;
  const mlb = c.mlb;
  const statTile = k => `<button class="base-stat" data-base="${k}"><span>${k}</span><b>${esc(c.base[k] || "—")}</b><small>＋ DETAILS</small></button>`;

  $("cardContent").innerHTML = `
    <div class="card-page-title">
      <div><p class="eyebrow">MLB 9 INNINGS • INDIVIDUAL CARD</p><h1>${esc(p.name.toUpperCase())}</h1></div>
      <button class="save-card" id="saveCard">SAVE CARD INFO</button>
    </div>
    <div class="showcase-grid">
      <section class="trading-card">
        <div class="card-ribbon">${esc(c.type || "PLAYER CARD")}</div>
        <div class="card-artwork ${c.cardArt ? "with-real-art" : ""}">
          ${c.cardArt
            ? `<img src="images/trout20-card.webp" alt="Mike Trout 2020 MLB 9 Innings card artwork">`
            : `<div class="card-team">${esc(c.team || "TEAM")}</div><div class="card-big-ovr">${esc(c.ovr || "—")}</div><div class="card-silhouette">${esc(p.name.split(" ").map(x => x[0]).join("").slice(0, 2))}</div><div class="card-nameplate">${esc(p.name)}</div><div class="card-subline">${esc(c.team || "")} • ${esc(c.position || "")}</div>`
          }
        </div>
        <div class="card-level">LV. 20/20 <span>IN USE</span></div>
        <div class="real-stats-panel">
          <div class="real-stats-heading">${c.supreme ? "CAREER MLB STATISTICS" : "REAL MLB SEASON STATISTICS"} <span>${esc(mlb.year || c.year || "YEAR")}</span></div>
          <div class="real-stats-grid">
            ${[["YEAR", mlb.year || c.year], ["G", mlb.g], ["AVG", mlb.avg], ["AB", mlb.ab], ["H", mlb.h], ["HR", mlb.hr], ["SB", mlb.sb]].map(([k, v]) => `<div><b>${esc(v || "—")}</b><small>${k}</small></div>`).join("")}
          </div>
        </div>
        <div class="skill-list">${c.skills.map((s, i) => `<div class="skill-line skill-${i}">${esc(s || "SKILL SLOT " + (i + 1))}</div>`).join("")}</div>
        <div class="card-name-bottom">${esc(p.name)}</div>
        <div class="card-base-block">
          <div class="base-head"><span>BASE STATISTICS</span><span>OVR ${esc(c.ovr || "—")}</span></div>
          <div class="base-tiles">${keys.map(statTile).join("")}</div>
        </div>
      </section>

      <section class="upgrade-panel">
        <h2>CARD ADDITIONS &amp; UPGRADES</h2>
        ${[["blackDiamond", "BLACK DIAMOND"], ["specialTraining", "SPECIAL TRAINING"], ["signatureIncrease", "SIGNATURE INCREASE"], ["development", "DEVELOPMENT"], ["gradeIncrease", "GRADE INCREASE"], ["normalLineup", "NORMAL LINEUP STATS"]].map(([k, label]) => `
          <div class="upgrade-row">
            <div class="upgrade-heading"><b>${label}</b><strong>${k === "blackDiamond" ? "+5" : k === "specialTraining" ? "+26" : k === "signatureIncrease" ? "+60" : k === "development" ? "+57" : k === "gradeIncrease" ? "+75" : ""}</strong></div>
            <div class="upgrade-values">${(u[k] || ["", "", "", "", ""]).map(v => `<span>${esc(v || "—")}</span>`).join("")}</div>
          </div>
        `).join("")}
        <div class="basic-total"><span>BASIC STATS</span><div>${keys.map(k => `<b>${esc(c.base[k] || "—")}</b>`).join("")}</div></div>
        <div class="normal-total"><span>NORMAL LINEUP STATS</span><div>${(u.normalLineup || []).map(v => `<b>${esc(v || "—")}</b>`).join("")}</div></div>

        <h2 class="edit-heading">EDIT CARD INFORMATION</h2>
        <div class="form-grid">${[["year", "Card year"], ["team", "Team"], ["position", "Position"], ["type", "Card type"], ["ovr", "OVR"], ["available", "Available"]].map(([k, l]) => `<label>${l}<input data-meta="${k}" value="${esc(c[k] || "")}"></label>`).join("")}</div>
        <div class="form-grid">${[["year", "MLB year"], ["g", "Games"], ["avg", "AVG"], ["ab", "AB"], ["h", "Hits"], ["hr", "HR"], ["sb", "SB"]].map(([k, l]) => `<label>MLB ${l}<input data-mlb="${k}" value="${esc(mlb[k] || "")}"></label>`).join("")}</div>
        <div class="form-grid">${[0, 1, 2].map(i => `<label>Skill ${i + 1}<input data-skill="${i}" value="${esc(c.skills[i] || "")}"></label>`).join("")}</div>
        <div class="upgrade-edit">${[["blackDiamond", "Black Diamond"], ["specialTraining", "Special Training"], ["signatureIncrease", "Signature Increase"], ["development", "Development"], ["gradeIncrease", "Grade Increase"], ["normalLineup", "Normal Lineup Stats"]].map(([k, l]) => `<label>${l}<input data-upgrade="${k}" value="${esc((u[k] || []).join(", "))}" placeholder="5 values separated by commas"></label>`).join("")}</div>
        <label class="checkline"><input type="checkbox" id="supremeCheck" ${c.supreme ? "checked" : ""}> Supreme card — use career MLB statistics</label>
      </section>
    </div>
    <div id="baseDetail" class="base-detail hidden"></div>
  `;

  $("saveCard").onclick = saveCard;
  document.querySelectorAll("[data-base]").forEach(b => b.onclick = () => showBaseDetail(b.dataset.base));
}

function showBaseDetail(key) {
  const c = activePlayer.card, d = $("baseDetail");
  d.classList.remove("hidden");
  d.innerHTML = `<h2>${key} — BASE STAT DETAIL</h2><p>Breakdown of the base value and additional points applied to this attribute.</p><div class="form-grid"><label>Base ${key}<input id="baseValue" value="${esc(c.base[key] || "")}" placeholder="Base value"></label><label>Adjustment / bonus<input id="baseExtra" value="${esc(c.base[key + "_extra"] || "")}" placeholder="e.g. +3 or -3"></label></div><button class="compare-button" id="saveBase">SAVE ${key}</button>`;
  $("saveBase").onclick = () => {
    c.base[key] = $("baseValue").value + ($("baseExtra").value ? " (" + $("baseExtra").value + ")" : "");
    saveLocal();
    renderCard();
  };
}

function saveCard() {
  const c = activePlayer.card;
  document.querySelectorAll("[data-mlb]").forEach(x => c.mlb[x.dataset.mlb] = x.value);
  document.querySelectorAll("[data-skill]").forEach(x => c.skills[+x.dataset.skill] = x.value);
  document.querySelectorAll("[data-meta]").forEach(x => c[x.dataset.meta] = x.value);
  document.querySelectorAll("[data-upgrade]").forEach(x => c.upgrades[x.dataset.upgrade] = x.value.split(",").map(v => v.trim()));
  c.supreme = $("supremeCheck").checked;
  saveLocal();
  renderCard();
  alert("Card information saved in this browser.");
}

function saveLocal() {
  localStorage.setItem("diamondVaultCardData", JSON.stringify(
    archive.players.map(p => ({ name: p.name, position: p.position, card: p.card }))
  ));
}

function renderRegistry(filter = "") {
  const pos = $("positionFilter").value, typ = $("cardFilter").value;
  const list = archive.players.filter(p =>
    p.name.toLowerCase().includes(filter.toLowerCase()) &&
    (!pos || p.card.position === pos) &&
    (!typ || p.card.type.toLowerCase() === typ.toLowerCase())
  );
  $("registryRows").innerHTML = list.map(p => `
    <tr>
      <td><button class="player-name" data-regcard="${esc(p.id)}">${esc(p.name)}</button></td>
      <td>${esc(p.card.team || "Not entered")}</td>
      <td>${esc(p.card.position || "Not entered")}</td>
      <td>${esc(p.card.type || "Not entered")}</td>
      <td>${esc(p.card.ovr || "Not entered")}</td>
      <td>${esc(p.card.available || "Not entered")}</td>
      <td><button class="open-card" data-regcard="${esc(p.id)}">CARD DETAILS</button></td>
    </tr>
  `).join("");
  document.querySelectorAll("[data-regcard]").forEach(b => b.onclick = () => openCard(b.dataset.regcard));
}

$("registrySearch").addEventListener("input", e => renderRegistry(e.target.value));
$("positionFilter").onchange = () => renderRegistry($("registrySearch").value);
$("cardFilter").onchange = () => renderRegistry($("registrySearch").value);
$("statsBack").onclick = () => showPage("dashboardPage");
$("cardBack").onclick = () => showPage("dashboardPage");

$("statsFileInput").addEventListener("change", async e => {
  const files = Array.from(e.target.files || []);
  if (!files.length) return;
  let batText = "", pitText = "";
  for (const f of files) {
    const txt = await f.text();
    if (/pitcher/i.test(f.name) || /\bIP\b.*\bERA\b/i.test(txt)) pitText += "\n" + txt;
    else batText += "\n" + txt;
  }
  const parsed = parseStatsArchive({ battersText: batText, pitchersText: pitText });
  if (parsed.snapshots.length) {
    window.playerArchive = parsed;
    archive = window.playerArchive;
    activeSeason = archive.seasons[0]?.id || "ALL";
    activeDate = archive.snapshots[0]?.date || "";
    renderDashboardControls();
    renderDashboard();
    renderRegistry();
  }
});

renderDashboardControls();
renderDashboard();
renderRegistry();

window.loadAllStatsFiles().then(loaded => {
  if (loaded) {
    archive = window.playerArchive;
    activeSeason = archive.seasons[0]?.id || "ALL";
    activeDate = archive.snapshots[0]?.date || "";
    renderDashboardControls();
    renderDashboard();
    renderRegistry();
  }
});