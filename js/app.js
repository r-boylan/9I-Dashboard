const $ = id => document.getElementById(id);
const pages = ["dashboardPage", "registryPage", "statsPage", "cardPage"];

let archive = window.playerArchive;
let activeRole = "RankedFinishes";
let activeSeason = archive.seasons[0]?.id || "ALL";
let activeDate = archive.snapshots[0]?.date || "";
let sortKey = "dateNum";
let sortDir = -1;

let activePlayer = null;
let statsTab = "week";
let playerSeason = "ALL";
let playerWeekDate = null;
let compareTargetId = "";

let selectedGraphStats = {
  Batter: new Set(["OPS"]),
  Pitcher: new Set(["ERA"])
};

let disabledGraphPlayers = {
  Batter: new Set(),
  Pitcher: new Set()
};

let expandedGraphStat = null;
let editingFinishIndex = null;

const GRAPH_PALETTE = [
  "#e2d45b", "#38bdf8", "#f472b6", "#4ade80", "#fb923c",
  "#a78bfa", "#2dd4bf", "#facc15", "#60a5fa", "#f87171",
  "#c084fc", "#34d399", "#fbbf24", "#818cf8"
];

const TIER_COLORS = {
  BRONZE: "#a15835",
  SILVER: "#6e7db1",
  GOLD: "#ad9008",
  PLATINUM: "#049d84",
  DIAMOND: "#2d68f8"
};

const FINISH_METRIC_COLORS = {
  pr: "#f3a83b",
  tierDefault: "#60a5fa",
  points: "#34d399",
  rank: "#22d3ee",
  week: "#e2e8f0",
  line: "#34e89e"
};



const DEFAULT_RANKED_FINISHES = [
  // 2027 First Half Power Rankings (10/11/2026 - 4/4/2027)
  { date: "4/4/2027", powerRanking: "", tier: "", points: "", rank: "", week: 26, pts: "", season: "2027 First Half Power Rankings" },
  { date: "3/28/2027", powerRanking: "", tier: "", points: "", rank: "", week: 25, pts: "", season: "2027 First Half Power Rankings" },
  { date: "3/21/2027", powerRanking: "", tier: "", points: "", rank: "", week: 24, pts: "", season: "2027 First Half Power Rankings" },
  { date: "3/14/2027", powerRanking: "", tier: "", points: "", rank: "", week: 23, pts: "", season: "2027 First Half Power Rankings" },
  { date: "3/7/2027", powerRanking: "", tier: "", points: "", rank: "", week: 22, pts: "", season: "2027 First Half Power Rankings" },
  { date: "2/28/2027", powerRanking: "", tier: "", points: "", rank: "", week: 21, pts: "", season: "2027 First Half Power Rankings" },
  { date: "2/21/2027", powerRanking: "", tier: "", points: "", rank: "", week: 20, pts: "", season: "2027 First Half Power Rankings" },
  { date: "2/14/2027", powerRanking: "", tier: "", points: "", rank: "", week: 19, pts: "", season: "2027 First Half Power Rankings" },
  { date: "2/7/2027", powerRanking: "", tier: "", points: "", rank: "", week: 18, pts: "", season: "2027 First Half Power Rankings" },
  { date: "1/31/2027", powerRanking: "", tier: "", points: "", rank: "", week: 17, pts: "", season: "2027 First Half Power Rankings" },
  { date: "1/24/2027", powerRanking: "", tier: "", points: "", rank: "", week: 16, pts: "", season: "2027 First Half Power Rankings" },
  { date: "1/17/2027", powerRanking: "", tier: "", points: "", rank: "", week: 15, pts: "", season: "2027 First Half Power Rankings" },
  { date: "1/10/2027", powerRanking: "", tier: "", points: "", rank: "", week: 14, pts: "", season: "2027 First Half Power Rankings" },
  { date: "1/3/2027", powerRanking: "", tier: "", points: "", rank: "", week: 13, pts: "", season: "2027 First Half Power Rankings" },
  { date: "12/27/2026", powerRanking: "", tier: "", points: "", rank: "", week: 12, pts: "", season: "2027 First Half Power Rankings" },
  { date: "12/20/2026", powerRanking: "", tier: "", points: "", rank: "", week: 11, pts: "", season: "2027 First Half Power Rankings" },
  { date: "12/13/2026", powerRanking: 1284, tier: "(A) DIAMOND II", points: 1597, rank: 1099, week: 10, pts: 25650, season: "2027 First Half Power Rankings" },
  { date: "12/6/2026", powerRanking: 1310, tier: "(A) PLATINUM III", points: 1442, rank: 1530, week: 9, pts: "", season: "2027 First Half Power Rankings" },
  { date: "11/29/2026", powerRanking: 1272, tier: "(A) PLATINUM III", points: 1429, rank: 1571, week: 8, pts: "", season: "2027 First Half Power Rankings" },
  { date: "11/22/2026", powerRanking: 1235, tier: "(A) PLATINUM II", points: 1472, rank: 1339, week: 7, pts: "", season: "2027 First Half Power Rankings" },
  { date: "11/15/2026", powerRanking: 1214, tier: "(A) PLATINUM II", points: 1476, rank: 1338, week: 6, pts: "", season: "2027 First Half Power Rankings" },
  { date: "11/8/2026", powerRanking: 1184, tier: "(A) PLATINUM II", points: 1459, rank: 1382, week: 5, pts: 16825, season: "2027 First Half Power Rankings" },
  { date: "11/1/2026", powerRanking: 1147, tier: "(A) PLATINUM I", points: 1502, rank: 1241, week: 4, pts: "", season: "2027 First Half Power Rankings" },
  { date: "10/25/2026", powerRanking: 1127, tier: "(A) PLATINUM I", points: 1544, rank: 1173, week: 3, pts: "", season: "2027 First Half Power Rankings" },
  { date: "10/18/2026", powerRanking: 1062, tier: "(A) PLATINUM II", points: 1414, rank: 1322, week: 2, pts: 8700, season: "2027 First Half Power Rankings" },
  { date: "10/11/2026", powerRanking: 931, tier: "(E) PLATINUM III", points: 914, rank: 931, week: 1, pts: 6000, season: "2027 First Half Power Rankings" },

  // 2026 Second Half Power Rankings (4/12/2026 - 10/4/2026)
  { date: "10/4/2026", powerRanking: 858, tier: "PLATINUM III", points: 1496, rank: 976, week: 26, pts: 55275, season: "2026 Second Half Power Rankings" },
  { date: "9/27/2026", powerRanking: 871, tier: "PLATINUM III", points: 1537, rank: 707, week: 25, pts: 53575, season: "2026 Second Half Power Rankings" },
  { date: "9/20/2026", powerRanking: 884, tier: "GOLD I", points: 1460, rank: 1206, week: 24, pts: 51900, season: "2026 Second Half Power Rankings" },
  { date: "9/13/2026", powerRanking: 862, tier: "PLATINUM III", points: 1508, rank: 816, week: 23, pts: 50725, season: "2026 Second Half Power Rankings" },
  { date: "9/6/2026", powerRanking: 863, tier: "GOLD I", points: 1469, rank: 1127, week: 22, pts: 49050, season: "2026 Second Half Power Rankings" },
  { date: "8/30/2026", powerRanking: 840, tier: "GOLD I", points: 1468, rank: 1186, week: 21, pts: 47900, season: "2026 Second Half Power Rankings" },
  { date: "8/23/2026", powerRanking: 821, tier: "PLATINUM III", points: 1496, rank: 977, week: 20, pts: 46800, season: "2026 Second Half Power Rankings" },
  { date: "8/16/2026", powerRanking: 829, tier: "PLATINUM I", points: 1581, rank: 487, week: 19, pts: 45225, season: "2026 Second Half Power Rankings" },
  { date: "8/9/2026", powerRanking: 904, tier: "GOLD I", points: 1491, rank: 1034, week: 18, pts: 42575, season: "2026 Second Half Power Rankings" },
  { date: "8/2/2026", powerRanking: 876, tier: "PLATINUM III", points: 1501, rank: 906, week: 17, pts: 41425, season: "2026 Second Half Power Rankings" },
  { date: "7/26/2026", powerRanking: 881, tier: "GOLD I", points: 1475, rank: 1138, week: 16, pts: 39775, season: "2026 Second Half Power Rankings" },
  { date: "7/19/2026", powerRanking: 851, tier: "PLATINUM III", points: 1490, rank: 971, week: 15, pts: 38625, season: "2026 Second Half Power Rankings" },
  { date: "7/12/2026", powerRanking: 859, tier: "GOLD I", points: 1459, rank: 1288, week: 14, pts: 36975, season: "2026 Second Half Power Rankings" },
  { date: "7/5/2026", powerRanking: 835, tier: "PLATINUM II", points: 1532, rank: 682, week: 13, pts: 35825, season: "2026 Second Half Power Rankings" },
  { date: "6/28/2026", powerRanking: 892, tier: "GOLD I", points: 1490, rank: 1039, week: 12, pts: 33625, season: "2026 Second Half Power Rankings" },
  { date: "6/21/2026", powerRanking: 861, tier: "PLATINUM III", points: 1494, rank: 998, week: 11, pts: 32250, season: "2026 Second Half Power Rankings" },
  { date: "6/14/2026", powerRanking: 871, tier: "PLATINUM III", points: 1527, rank: 820, week: 10, pts: 30175, season: "2026 Second Half Power Rankings" },
  { date: "6/7/2026", powerRanking: 894, tier: "PLATINUM II", points: 1545, rank: 700, week: 9, pts: 27900, season: "2026 Second Half Power Rankings" },
  { date: "5/31/2026", powerRanking: 983, tier: "PLATINUM II", points: 1582, rank: 515, week: 8, pts: 24900, season: "2026 Second Half Power Rankings" },
  { date: "5/24/2026", powerRanking: 1106, tier: "GOLD I", points: 1491, rank: 1086, week: 7, pts: 21675, season: "2026 Second Half Power Rankings" },
  { date: "5/17/2026", powerRanking: 1075, tier: "GOLD I", points: 1502, rank: 1054, week: 6, pts: 19275, season: "2026 Second Half Power Rankings" },
  { date: "5/10/2026", powerRanking: 1018, tier: "PLATINUM III", points: 1551, rank: 707, week: 5, pts: 16700, season: "2026 Second Half Power Rankings" },
  { date: "5/3/2026", powerRanking: 1090, tier: "GOLD I", points: 1509, rank: 1017, week: 4, pts: 13425, season: "2026 Second Half Power Rankings" },
  { date: "4/26/2026", powerRanking: 1012, tier: "PLATINUM III", points: 1538, rank: 804, week: 3, pts: 10475, season: "2026 Second Half Power Rankings" },
  { date: "4/19/2026", powerRanking: 1319, tier: "GOLD I", points: 1477, rank: 1312, week: 2, pts: 6825, season: "2026 Second Half Power Rankings" },
  { date: "4/12/2026", powerRanking: 1470, tier: "GOLD I", points: 1461, rank: 1470, week: 1, pts: 3500, season: "2026 Second Half Power Rankings" },

  // 2026 First Half Power Rankings (11/9/2025 - 4/5/2026)
  { date: "4/5/2026", powerRanking: 1107, tier: "GOLD I", points: 1489, rank: 1178, week: 22, pts: 54050, season: "2026 First Half Power Rankings" },
  { date: "3/29/2026", powerRanking: 1096, tier: "PLATINUM III", points: 1524, rank: 848, week: 21, pts: 52025, season: "2026 First Half Power Rankings" },
  { date: "3/22/2026", powerRanking: 1121, tier: "GOLD I", points: 1494, rank: 1080, week: 20, pts: 49475, season: "2026 First Half Power Rankings" },
  { date: "3/15/2026", powerRanking: 1110, tier: "PLATINUM III", points: 1531, rank: 838, week: 19, pts: 47425, season: "2026 First Half Power Rankings" },
  { date: "3/8/2026", powerRanking: 1161, tier: "GOLD I", points: 1508, rank: 1010, week: 18, pts: 44850, season: "2026 First Half Power Rankings" },
  { date: "3/1/2026", powerRanking: 1154, tier: "GOLD I", points: 1467, rank: 1272, week: 17, pts: 42775, season: "2026 First Half Power Rankings" },
  { date: "2/22/2026", powerRanking: 1145, tier: "PLATINUM III", points: 1514, rank: 933, week: 16, pts: 40700, season: "2026 First Half Power Rankings" },
  { date: "2/15/2026", powerRanking: 1205, tier: "GOLD I", points: 1471, rank: 1275, week: 15, pts: 38075, season: "2026 First Half Power Rankings" },
  { date: "2/8/2026", powerRanking: 1211, tier: "GOLD I", points: 1477, rank: 1188, week: 14, pts: 35950, season: "2026 First Half Power Rankings" },
  { date: "2/1/2026", powerRanking: 1217, tier: "GOLD I", points: 1454, rank: 1381, week: 13, pts: 33825, season: "2026 First Half Power Rankings" },
  { date: "1/25/2026", powerRanking: 1224, tier: "GOLD I", points: 1494, rank: 1012, week: 12, pts: 31700, season: "2026 First Half Power Rankings" },
  { date: "1/18/2026", powerRanking: 1231, tier: "GOLD I", points: 1438, rank: 1513, week: 11, pts: 29575, season: "2026 First Half Power Rankings" },
  { date: "1/11/2026", powerRanking: 1226, tier: "GOLD I", points: 1458, rank: 1339, week: 10, pts: 27450, season: "2026 First Half Power Rankings" },
  { date: "1/4/2026", powerRanking: 1223, tier: "GOLD I", points: 1493, rank: 1019, week: 9, pts: 25375, season: "2026 First Half Power Rankings" },
  { date: "12/28/2025", powerRanking: 1208, tier: "GOLD II", points: 1418, rank: 1686, week: 8, pts: 23300, season: "2026 First Half Power Rankings" },
  { date: "12/21/2025", powerRanking: 1125, tier: "GOLD I", points: 1448, rank: 1378, week: 7, pts: 21575, season: "2026 First Half Power Rankings" },
  { date: "12/14/2025", powerRanking: 1104, tier: "GOLD I", points: 1501, rank: 1023, week: 6, pts: 19175, season: "2026 First Half Power Rankings" },
  { date: "12/7/2025", powerRanking: 1073, tier: "GOLD I", points: 1485, rank: 1214, week: 5, pts: 16600, season: "2026 First Half Power Rankings" },
  { date: "11/30/2025", powerRanking: 1047, tier: "GOLD I", points: 1447, rank: 1524, week: 4, pts: 13850, season: "2026 First Half Power Rankings" },
  { date: "11/23/2025", powerRanking: 975, tier: "GOLD I", points: 1470, rank: 1289, week: 3, pts: 10925, season: "2026 First Half Power Rankings" },
  { date: "11/16/2025", powerRanking: 770, tier: "PLATINUM II", points: 1547, rank: 676, week: 2, pts: 7825, season: "2026 First Half Power Rankings" },
  { date: "11/9/2025", powerRanking: 1452, tier: "GOLD I", points: 1443, rank: 1452, week: 1, pts: 3500, season: "2026 First Half Power Rankings" },

  // 2025 Second Half Power Rankings (7/27/2025 - 11/2/2025)
  { date: "11/2/2025", powerRanking: 1176, tier: "GOLD I", points: 1427, rank: 1579, week: 15, pts: 38275, season: "2025 Second Half Power Rankings" },
  { date: "10/26/2025", powerRanking: 1165, tier: "PLATINUM III", points: 1497, rank: 970, week: 14, pts: 36200, season: "2025 Second Half Power Rankings" },
  { date: "10/19/2025", powerRanking: 1243, tier: "GOLD I", points: 1451, rank: 1381, week: 13, pts: 33600, season: "2025 Second Half Power Rankings" },
  { date: "10/12/2025", powerRanking: 1238, tier: "GOLD I", points: 1462, rank: 1280, week: 12, pts: 31500, season: "2025 Second Half Power Rankings" },
  { date: "10/5/2025", powerRanking: 1256, tier: "GOLD I", points: 1493, rank: 1050, week: 11, pts: 29375, season: "2025 Second Half Power Rankings" },
  { date: "9/28/2025", powerRanking: 1258, tier: "GOLD I", points: 1438, rank: 1543, week: 10, pts: 27275, season: "2025 Second Half Power Rankings" },
  { date: "9/21/2025", powerRanking: 1253, tier: "GOLD I", points: 1475, rank: 1183, week: 9, pts: 25175, season: "2025 Second Half Power Rankings" },
  { date: "9/14/2025", powerRanking: 1260, tier: "GOLD I", points: 1429, rank: 1705, week: 8, pts: 23075, season: "2025 Second Half Power Rankings" },
  { date: "9/7/2025", powerRanking: 1261, tier: "GOLD I", points: 1456, rank: 1293, week: 7, pts: 20800, season: "2025 Second Half Power Rankings" },
  { date: "8/31/2025", powerRanking: 1278, tier: "GOLD I", points: 1449, rank: 1350, week: 6, pts: 18350, season: "2025 Second Half Power Rankings" },
  { date: "8/24/2025", powerRanking: 1297, tier: "GOLD I", points: 1441, rank: 1477, week: 5, pts: 15725, season: "2025 Second Half Power Rankings" },
  { date: "8/17/2025", powerRanking: 1327, tier: "GOLD II", points: 1414, rank: 1772, week: 4, pts: 12925, season: "2025 Second Half Power Rankings" },
  { date: "8/10/2025", powerRanking: 1046, tier: "PLATINUM III", points: 1510, rank: 904, week: 3, pts: 10475, season: "2025 Second Half Power Rankings" },
  { date: "8/3/2025", powerRanking: 1245, tier: "GOLD I", points: 1462, rank: 1245, week: 2, pts: 6825, season: "2025 Second Half Power Rankings" },
  { date: "7/27/2025", powerRanking: 1305, tier: "GOLD I", points: 1457, rank: 1305, week: 1, pts: 3500, season: "2025 Second Half Power Rankings" },

  // 2025 First Half Power Rankings (4/13/2025 - 7/20/2025)
  { date: "7/20/2025", powerRanking: 1095, tier: "PLATINUM III", points: 1503, rank: 898, week: 15, pts: 39200, season: "2025 First Half Power Rankings" },
  { date: "7/13/2025", powerRanking: 1143, tier: "GOLD I", points: 1470, rank: 1185, week: 14, pts: 36600, season: "2025 First Half Power Rankings" },
  { date: "7/6/2025", powerRanking: 1141, tier: "GOLD I", points: 1470, rank: 1155, week: 13, pts: 34525, season: "2025 First Half Power Rankings" },
  { date: "6/29/2025", powerRanking: 1134, tier: "GOLD I", points: 1468, rank: 1200, week: 12, pts: 32450, season: "2025 First Half Power Rankings" },
  { date: "6/22/2025", powerRanking: 1113, tier: "GOLD I", points: 1445, rank: 1372, week: 11, pts: 30375, season: "2025 First Half Power Rankings" },
  { date: "6/15/2025", powerRanking: 1097, tier: "GOLD I", points: 1469, rank: 1190, week: 10, pts: 28300, season: "2025 First Half Power Rankings" },
  { date: "6/8/2025", powerRanking: 1083, tier: "GOLD I", points: 1484, rank: 1068, week: 9, pts: 26250, season: "2025 First Half Power Rankings" },
  { date: "6/1/2025", powerRanking: 1065, tier: "GOLD I", points: 1482, rank: 1059, week: 8, pts: 24225, season: "2025 First Half Power Rankings" },
  { date: "5/25/2025", powerRanking: 1039, tier: "GOLD I", points: 1471, rank: 1188, week: 7, pts: 22025, season: "2025 First Half Power Rankings" },
  { date: "5/18/2025", powerRanking: 1010, tier: "PLATINUM III", points: 1523, rank: 836, week: 6, pts: 19650, season: "2025 First Half Power Rankings" },
  { date: "5/11/2025", powerRanking: 1094, tier: "GOLD I", points: 1498, rank: 1024, week: 5, pts: 16575, season: "2025 First Half Power Rankings" },
  { date: "5/4/2025", powerRanking: 1057, tier: "GOLD I", points: 1489, rank: 1094, week: 4, pts: 13825, season: "2025 First Half Power Rankings" },
  { date: "4/27/2025", powerRanking: 1009, tier: "GOLD I", points: 1470, rank: 1251, week: 3, pts: 10900, season: "2025 First Half Power Rankings" },
  { date: "4/20/2025", powerRanking: 835, tier: "PLATINUM III", points: 1533, rank: 849, week: 2, pts: 7800, season: "2025 First Half Power Rankings" },
  { date: "4/13/2025", powerRanking: 915, tier: "PLATINUM III", points: 1529, rank: 915, week: 1, pts: 4000, season: "2025 First Half Power Rankings" },

  // 2025 Preseason Power Rankings (11/10/2024 - 4/6/2025)
  { date: "4/6/2025", powerRanking: 1297, tier: "GOLD I", points: 1488, rank: 1138, week: 22, pts: 51100, season: "2025 Preseason Power Rankings" },
  { date: "3/30/2025", powerRanking: 1298, tier: "GOLD II", points: 1406, rank: 1877, week: 21, pts: 48975, season: "2025 Preseason Power Rankings" },
  { date: "3/23/2025", powerRanking: 1269, tier: "GOLD I", points: 1475, rank: 1079, week: 20, pts: 47375, season: "2025 Preseason Power Rankings" },
  { date: "3/16/2025", powerRanking: 1274, tier: "GOLD I", points: 1456, rank: 1229, week: 19, pts: 45275, season: "2025 Preseason Power Rankings" },
  { date: "3/9/2025", powerRanking: 1280, tier: "GOLD I", points: 1470, rank: 1158, week: 18, pts: 43150, season: "2025 Preseason Power Rankings" },
  { date: "3/2/2025", powerRanking: 1296, tier: "GOLD I", points: 1440, rank: 1385, week: 17, pts: 41025, season: "2025 Preseason Power Rankings" },
  { date: "2/23/2025", powerRanking: 1311, tier: "GOLD II", points: 1410, rank: 1872, week: 16, pts: 38875, season: "2025 Preseason Power Rankings" },
  { date: "2/16/2025", powerRanking: 1274, tier: "PLATINUM III", points: 1507, rank: 934, week: 15, pts: 37225, season: "2025 Preseason Power Rankings" },
  { date: "2/9/2025", powerRanking: 1340, tier: "GOLD I", points: 1448, rank: 1364, week: 14, pts: 34550, season: "2025 Preseason Power Rankings" },
  { date: "2/2/2025", powerRanking: 1360, tier: "GOLD I", points: 1487, rank: 1040, week: 13, pts: 32375, season: "2025 Preseason Power Rankings" },
  { date: "1/26/2025", powerRanking: 1379, tier: "GOLD I", points: 1493, rank: 1041, week: 12, pts: 30200, season: "2025 Preseason Power Rankings" },
  { date: "1/19/2025", powerRanking: 1407, tier: "GOLD II", points: 1405, rank: 1904, week: 11, pts: 28025, season: "2025 Preseason Power Rankings" },
  { date: "1/12/2025", powerRanking: 1364, tier: "GOLD I", points: 1487, rank: 1046, week: 10, pts: 26375, season: "2025 Preseason Power Rankings" },
  { date: "1/5/2025", powerRanking: 1392, tier: "GOLD II", points: 1399, rank: 1905, week: 9, pts: 24225, season: "2025 Preseason Power Rankings" },
  { date: "12/29/2024", powerRanking: 1336, tier: "GOLD II", points: 1410, rank: 1788, week: 8, pts: 22600, season: "2025 Preseason Power Rankings" },
  { date: "12/22/2024", powerRanking: 1231, tier: "GOLD I", points: 1503, rank: 1034, week: 7, pts: 20825, season: "2025 Preseason Power Rankings" },
  { date: "12/15/2024", powerRanking: 1233, tier: "GOLD I", points: 1447, rank: 1248, week: 6, pts: 18375, season: "2025 Preseason Power Rankings" },
  { date: "12/8/2024", powerRanking: 1240, tier: "GOLD I", points: 1458, rank: 1176, week: 5, pts: 15750, season: "2025 Preseason Power Rankings" },
  { date: "12/1/2024", powerRanking: 1236, tier: "GOLD I", points: 1452, rank: 1245, week: 4, pts: 12950, season: "2025 Preseason Power Rankings" },
  { date: "11/24/2024", powerRanking: 1224, tier: "GOLD I", points: 1464, rank: 1185, week: 3, pts: 9975, season: "2025 Preseason Power Rankings" },
  { date: "11/17/2024", powerRanking: 1302, tier: "GOLD I", points: 1447, rank: 1356, week: 2, pts: 6825, season: "2025 Preseason Power Rankings" },
  { date: "11/10/2024", powerRanking: 1621, tier: "GOLD I", points: 1423, rank: 1621, week: 1, pts: 3500, season: "2025 Preseason Power Rankings" },

  // 2024 Second Half Power Rankings (7/21/2024 - 11/3/2024)
  { date: "11/3/2024", powerRanking: 1440, tier: "GOLD I", points: 1451, rank: 1267, week: 16, pts: 37375, season: "2024 Second Half Power Rankings" },
  { date: "10/27/2024", powerRanking: 1470, tier: "GOLD II", points: "", rank: "", week: 15, pts: 35150, season: "2024 Second Half Power Rankings" },
  { date: "10/20/2024", powerRanking: 1442, tier: "GOLD I", points: 1421, rank: 1553, week: 14, pts: 33450, season: "2024 Second Half Power Rankings" },
  { date: "10/13/2024", powerRanking: 1473, tier: "GOLD I", points: 1451, rank: 1221, week: 13, pts: 31225, season: "2024 Second Half Power Rankings" },
  { date: "10/6/2024", powerRanking: 1525, tier: "GOLD II", points: 1400, rank: 1825, week: 12, pts: 29000, season: "2024 Second Half Power Rankings" },
  { date: "9/29/2024", powerRanking: 1498, tier: "GOLD II", points: 1383, rank: 2000, week: 11, pts: 27300, season: "2024 Second Half Power Rankings" },
  { date: "9/22/2024", powerRanking: 1471, tier: "GOLD II", points: 1379, rank: 2170, week: 10, pts: 25600, season: "2024 Second Half Power Rankings" },
  { date: "9/15/2024", powerRanking: 1427, tier: "GOLD II", points: 1405, rank: 1799, week: 9, pts: 23925, season: "2024 Second Half Power Rankings" },
  { date: "9/8/2024", powerRanking: 1374, tier: "GOLD I", points: 1422, rank: 1559, week: 8, pts: 22275, season: "2024 Second Half Power Rankings" },
  { date: "9/1/2024", powerRanking: 1410, tier: "GOLD I", points: 1481, rank: 1018, week: 7, pts: 19950, season: "2024 Second Half Power Rankings" },
  { date: "8/25/2024", powerRanking: 1470, tier: "GOLD II", points: 1419, rank: 1725, week: 6, pts: 17450, season: "2024 Second Half Power Rankings" },
  { date: "8/18/2024", powerRanking: 1367, tier: "GOLD I", points: 1434, rank: 1511, week: 5, pts: 15300, season: "2024 Second Half Power Rankings" },
  { date: "8/11/2024", powerRanking: 1416, tier: "GOLD I", points: 1466, rank: 1196, week: 4, pts: 12475, season: "2024 Second Half Power Rankings" },
  { date: "8/4/2024", powerRanking: 1523, tier: "GOLD II", points: 1412, rank: 1791, week: 3, pts: 9475, season: "2024 Second Half Power Rankings" },
  { date: "7/28/2024", powerRanking: 1400, tier: "GOLD I", points: "", rank: "", week: 2, pts: 6825, season: "2024 Second Half Power Rankings" },
  { date: "7/21/2024", powerRanking: 1005, tier: "GOLD I", points: 1483, rank: 1005, week: 1, pts: 3500, season: "2024 Second Half Power Rankings" },

  // 2024 First Half Power Rankings (4/7/2024 - 7/14/2024)
  { date: "7/14/2024", powerRanking: 1229, tier: "GOLD I", points: 1434, rank: 1419, week: 15, pts: 37500, season: "2024 First Half Power Rankings" },
  { date: "7/7/2024", powerRanking: 1236, tier: "GOLD I", points: 1471, rank: 1125, week: 14, pts: 35400, season: "2024 First Half Power Rankings" },
  { date: "6/30/2024", powerRanking: 1239, tier: "GOLD I", points: 1463, rank: 1194, week: 13, pts: 33300, season: "2024 First Half Power Rankings" },
  { date: "6/23/2024", powerRanking: 1232, tier: "GOLD I", points: 1439, rank: 1440, week: 12, pts: 31200, season: "2024 First Half Power Rankings" },
  { date: "6/16/2024", powerRanking: 1233, tier: "GOLD I", points: 1433, rank: 1556, week: 11, pts: 29125, season: "2024 First Half Power Rankings" },
  { date: "6/9/2024", powerRanking: 1243, tier: "GOLD I", points: 1445, rank: 1340, week: 10, pts: 27025, season: "2024 First Half Power Rankings" },
  { date: "6/2/2024", powerRanking: 1251, tier: "GOLD I", points: 1449, rank: 1261, week: 9, pts: 24925, season: "2024 First Half Power Rankings" },
  { date: "5/26/2024", powerRanking: 1269, tier: "GOLD I", points: "", rank: "", week: 8, pts: 22800, season: "2024 First Half Power Rankings" },
  { date: "5/19/2024", powerRanking: 1282, tier: "GOLD I", points: "", rank: "", week: 7, pts: 20500, season: "2024 First Half Power Rankings" },
  { date: "5/12/2024", powerRanking: 1283, tier: "GOLD I", points: 1424, rank: 1559, week: 6, pts: 18025, season: "2024 First Half Power Rankings" },
  { date: "5/5/2024", powerRanking: 1278, tier: "GOLD I", points: 1438, rank: 1372, week: 5, pts: 15375, season: "2024 First Half Power Rankings" },
  { date: "4/28/2024", powerRanking: 1308, tier: "PLATINUM III", points: 1506, rank: 827, week: 4, pts: 12550, season: "2024 First Half Power Rankings" },
  { date: "4/21/2024", powerRanking: 1642, tier: "GOLD II", points: 1424, rank: 1632, week: 3, pts: 9025, season: "2024 First Half Power Rankings" },
  { date: "4/14/2024", powerRanking: 1451, tier: "GOLD I", points: 1464, rank: 1224, week: 2, pts: 6350, season: "2024 First Half Power Rankings" },
  { date: "4/7/2024", powerRanking: 1891, tier: "GOLD II", points: 1409, rank: 1891, week: 1, pts: 3000, season: "2024 First Half Power Rankings" },

  // 2024 Preseason Power Rankings (11/5/2023 - 3/31/2024)
  { date: "3/31/2024", powerRanking: 1956, tier: "GOLD I", points: 1423, rank: 1563, week: 22, pts: 41475, season: "2024 Preseason Power Rankings" },
  { date: "3/24/2024", powerRanking: 2020, tier: "GOLD I", points: 1437, rank: 1379, week: 21, pts: 39125, season: "2024 Preseason Power Rankings" },
  { date: "3/17/2024", powerRanking: 2123, tier: "GOLD II", points: 1400, rank: 1862, week: 20, pts: "", season: "2024 Preseason Power Rankings" },
  { date: "3/10/2024", powerRanking: 2160, tier: "GOLD II", points: 1427, rank: 1491, week: 19, pts: "", season: "2024 Preseason Power Rankings" },
  { date: "3/3/2024", powerRanking: 2269, tier: "GOLD II", points: 1414, rank: 1707, week: 18, pts: "", season: "2024 Preseason Power Rankings" },
  { date: "2/25/2024", powerRanking: 2337, tier: "GOLD III", points: 1356, rank: 2871, week: 17, pts: "", season: "2024 Preseason Power Rankings" },
  { date: "2/18/2024", powerRanking: 2294, tier: "GOLD III", points: 1352, rank: 2962, week: 16, pts: "", season: "2024 Preseason Power Rankings" },
  { date: "2/11/2024", powerRanking: 2258, tier: "GOLD II", points: 1391, rank: 2137, week: 15, pts: "", season: "2024 Preseason Power Rankings" },
  { date: "2/4/2024", powerRanking: 2328, tier: "SILVER I", points: 1331, rank: 3919, week: 14, pts: "", season: "2024 Preseason Power Rankings" },
  { date: "1/28/2024", powerRanking: 2187, tier: "", points: "", rank: "", week: 13, pts: "", season: "2024 Preseason Power Rankings" },
  { date: "1/21/2024", powerRanking: 2236, tier: "", points: "", rank: "", week: 12, pts: "", season: "2024 Preseason Power Rankings" },
  { date: "1/14/2024", powerRanking: 2203, tier: "GOLD III", points: 1346, rank: 2988, week: 11, pts: "", season: "2024 Preseason Power Rankings" },
  { date: "1/7/2024", powerRanking: 2136, tier: "GOLD II", points: 1412, rank: 1592, week: 10, pts: "", season: "2024 Preseason Power Rankings" },
  { date: "12/31/2023", powerRanking: 2220, tier: "GOLD III", points: 1366, rank: 2250, week: 9, pts: "", season: "2024 Preseason Power Rankings" },
  { date: "12/24/2023", powerRanking: 2212, tier: "GOLD II", points: 1386, rank: 1938, week: 8, pts: "", season: "2024 Preseason Power Rankings" },
  { date: "12/17/2023", powerRanking: 2316, tier: "SILVER I", points: 1333, rank: 3224, week: 7, pts: "", season: "2024 Preseason Power Rankings" },
  { date: "12/10/2023", powerRanking: 2028, tier: "GOLD II", points: 1411, rank: 1668, week: 6, pts: "", season: "2024 Preseason Power Rankings" },
  { date: "12/3/2023", powerRanking: 2115, tier: "", points: "", rank: "", week: 5, pts: "", season: "2024 Preseason Power Rankings" },
  { date: "11/26/2023", powerRanking: 2322, tier: "GOLD III", points: 1361, rank: 2684, week: 4, pts: "", season: "2024 Preseason Power Rankings" },
  { date: "11/19/2023", powerRanking: 1839, tier: "GOLD II", points: 1425, rank: 1730, week: 3, pts: "", season: "2024 Preseason Power Rankings" },
  { date: "11/12/2023", powerRanking: 2282, tier: "GOLD II", points: 1392, rank: 2282, week: 2, pts: "", season: "2024 Preseason Power Rankings" },
  { date: "11/5/2023", powerRanking: 1444, tier: "GOLD I", points: 1433, rank: 1444, week: 1, pts: "", season: "2024 Preseason Power Rankings" },

  // 2023 Second Half Power Rankings (8/6/2023 - 10/29/2023)
  { date: "10/29/2023", powerRanking: 2306, tier: "SILVER II", points: 1344, rank: 2749, week: 13, pts: 20255, season: "2023 Second Half Power Rankings" },
  { date: "10/22/2023", powerRanking: 2244, tier: "SILVER II", points: 1336, rank: 2991, week: 12, pts: "", season: "2023 Second Half Power Rankings" },
  { date: "10/15/2023", powerRanking: 2163, tier: "GOLD II", points: 1452, rank: 1199, week: 11, pts: "", season: "2023 Second Half Power Rankings" },
  { date: "10/8/2023", powerRanking: 2362, tier: "SILVER I", points: 1365, rank: 2502, week: 10, pts: "", season: "2023 Second Half Power Rankings" },
  { date: "10/1/2023", powerRanking: 2346, tier: "", points: "", rank: "", week: 9, pts: "", season: "2023 Second Half Power Rankings" },
  { date: "9/24/2023", powerRanking: 2330, tier: "", points: "", rank: "", week: 8, pts: "", season: "2023 Second Half Power Rankings" },
  { date: "9/17/2023", powerRanking: 2343, tier: "SILVER I", points: 1389, rank: 2086, week: 7, pts: "", season: "2023 Second Half Power Rankings" },
  { date: "9/10/2023", powerRanking: 2341, tier: "GOLD III", points: 1448, rank: 1200, week: 6, pts: "", season: "2023 Second Half Power Rankings" },
  { date: "9/3/2023", powerRanking: 2638, tier: "SILVER I", points: 1388, rank: 2054, week: 5, pts: "", season: "2023 Second Half Power Rankings" },
  { date: "8/27/2023", powerRanking: 2794, tier: "", points: "", rank: "", week: 4, pts: "", season: "2023 Second Half Power Rankings" },
  { date: "8/20/2023", powerRanking: 2723, tier: "SILVER II", points: 1323, rank: 3273, week: 3, pts: "", season: "2023 Second Half Power Rankings" },
  { date: "8/13/2023", powerRanking: 2493, tier: "SILVER I", points: 1367, rank: 2537, week: 2, pts: "", season: "2023 Second Half Power Rankings" },
  { date: "8/6/2023", powerRanking: 2779, tier: "", points: "", rank: "", week: 1, pts: "", season: "2023 Second Half Power Rankings" },

  // 2023 First Half Power Rankings (4/9/2023 - 7/30/2023)
  { date: "7/30/2023", powerRanking: 2742, tier: "SILVER I", points: 1370, rank: 2425, week: 17, pts: "", season: "2023 First Half Power Rankings" },
  { date: "7/23/2023", powerRanking: 2766, tier: "GOLD III", points: 1401, rank: 1958, week: 16, pts: "", season: "2023 First Half Power Rankings" },
  { date: "7/16/2023", powerRanking: 3005, tier: "SILVER I", points: 1397, rank: 2083, week: 15, pts: "", season: "2023 First Half Power Rankings" },
  { date: "7/9/2023", powerRanking: 3063, tier: "GOLD III", points: 1430, rank: 1615, week: 14, pts: "", season: "2023 First Half Power Rankings" },
  { date: "7/2/2023", powerRanking: 3487, tier: "GOLD III", points: 1420, rank: 1929, week: 13, pts: "", season: "2023 First Half Power Rankings" },
  { date: "6/25/2023", powerRanking: 3459, tier: "GOLD III", points: 1406, rank: 1990, week: 12, pts: "", season: "2023 First Half Power Rankings" },
  { date: "6/18/2023", powerRanking: 3460, tier: "SILVER II", points: "", rank: 4313, week: 11, pts: "", season: "2023 First Half Power Rankings" },
  { date: "6/11/2023", powerRanking: 3435, tier: "SILVER III", points: 1281, rank: 4704, week: 10, pts: "", season: "2023 First Half Power Rankings" },
  { date: "6/4/2023", powerRanking: 3442, tier: "GOLD III", points: 1413, rank: 2130, week: 9, pts: 9950, season: "2023 First Half Power Rankings" },
  { date: "5/28/2023", powerRanking: 3402, tier: "", points: "", rank: "", week: 8, pts: 9180, season: "2023 First Half Power Rankings" },
  { date: "5/21/2023", powerRanking: 3404, tier: "SILVER I", points: 1384, rank: 2405, week: 7, pts: "", season: "2023 First Half Power Rankings" },
  { date: "5/14/2023", powerRanking: 3575, tier: "SILVER I", points: 1359, rank: 2780, week: 6, pts: "", season: "2023 First Half Power Rankings" },
  { date: "5/7/2023", powerRanking: 3789, tier: "SILVER I", points: 1353, rank: 2875, week: 5, pts: "", season: "2023 First Half Power Rankings" },
  { date: "4/30/2023", powerRanking: 4118, tier: "", points: "", rank: "", week: 4, pts: "", season: "2023 First Half Power Rankings" },
  { date: "4/23/2023", powerRanking: 4212, tier: "SILVER II", points: 1301, rank: 3560, week: 3, pts: "", season: "2023 First Half Power Rankings" },
  { date: "4/16/2023", powerRanking: 4856, tier: "BRONZE III", points: 1148, rank: 7400, week: 2, pts: "", season: "2023 First Half Power Rankings" },
  { date: "4/9/2023", powerRanking: 3598, tier: "SILVER II", points: 1305, rank: 3598, week: 1, pts: "", season: "2023 First Half Power Rankings" },

  // 2023 Preseason Power Rankings (11/6/2022 - 4/2/2023)
  { date: "4/2/2023", powerRanking: 4250, tier: "", points: "", rank: "", week: 22, pts: "", season: "2023 Preseason Power Rankings" },
  { date: "3/26/2023", powerRanking: 4396, tier: "", points: "", rank: "", week: 21, pts: "", season: "2023 Preseason Power Rankings" },
  { date: "3/19/2023", powerRanking: 4411, tier: "", points: "", rank: "", week: 20, pts: "", season: "2023 Preseason Power Rankings" },
  { date: "3/12/2023", powerRanking: 4425, tier: "", points: "", rank: "", week: 19, pts: "", season: "2023 Preseason Power Rankings" },
  { date: "3/5/2023", powerRanking: 4525, tier: "SILVER II", points: 1349, rank: 3067, week: 18, pts: "", season: "2023 Preseason Power Rankings" },
  { date: "2/26/2023", powerRanking: 4600, tier: "", points: "", rank: "", week: 17, pts: "", season: "2023 Preseason Power Rankings" },
  { date: "2/19/2023", powerRanking: 4619, tier: "", points: "", rank: "", week: 16, pts: "", season: "2023 Preseason Power Rankings" },
  { date: "2/12/2023", powerRanking: 4721, tier: "SILVER I", points: 1373, rank: 2809, week: 15, pts: "", season: "2023 Preseason Power Rankings" },
  { date: "2/5/2023", powerRanking: 5002, tier: "SILVER II", points: "", rank: 3275, week: 14, pts: "", season: "2023 Preseason Power Rankings" },
  { date: "1/29/2023", powerRanking: 5179, tier: "SILVER III", points: 1296, rank: 3734, week: 13, pts: "", season: "2023 Preseason Power Rankings" },
  { date: "1/22/2023", powerRanking: 5492, tier: "SILVER III", points: 1280, rank: 3924, week: 12, pts: "", season: "2023 Preseason Power Rankings" },
  { date: "1/15/2023", powerRanking: 5800, tier: "", points: "", rank: "", week: 11, pts: "", season: "2023 Preseason Power Rankings" },
  { date: "1/8/2023", powerRanking: 5925, tier: "", points: "", rank: "", week: 10, pts: "", season: "2023 Preseason Power Rankings" },
  { date: "1/1/2023", powerRanking: 6119, tier: "", points: "", rank: "", week: 9, pts: "", season: "2023 Preseason Power Rankings" },
  { date: "12/25/2022", powerRanking: 6454, tier: "", points: "", rank: "", week: 8, pts: "", season: "2023 Preseason Power Rankings" },
  { date: "12/18/2022", powerRanking: 6811, tier: "", points: "", rank: "", week: 7, pts: "", season: "2023 Preseason Power Rankings" },
  { date: "12/11/2022", powerRanking: 6929, tier: "", points: "", rank: "", week: 6, pts: "", season: "2023 Preseason Power Rankings" },
  { date: "12/4/2022", powerRanking: "", tier: "", points: "", rank: "", week: 5, pts: "", season: "2023 Preseason Power Rankings" },
  { date: "11/27/2022", powerRanking: 7349, tier: "", points: "", rank: 7349, week: 4, pts: "", season: "2023 Preseason Power Rankings" },
  { date: "11/20/2022", powerRanking: 7825, tier: "", points: "", rank: 7825, week: 3, pts: "", season: "2023 Preseason Power Rankings" },
  { date: "11/13/2022", powerRanking: 8055, tier: "", points: "", rank: 8055, week: 2, pts: "", season: "2023 Preseason Power Rankings" },
  { date: "11/6/2022", powerRanking: 9260, tier: "", points: "", rank: 9260, week: 1, pts: "", season: "2023 Preseason Power Rankings" },

  // 2022 Second Half Power Rankings (7/31/2022 - 10/30/2022)
  { date: "10/30/2022", powerRanking: "", tier: "", points: "", rank: "", week: 14, pts: "", season: "2022 Second Half Power Rankings" },
  { date: "10/23/2022", powerRanking: "", tier: "BRONZE I", points: 1221, rank: 4777, week: 13, pts: "", season: "2022 Second Half Power Rankings" },
  { date: "10/16/2022", powerRanking: "", tier: "BRONZE III", points: 1120, rank: 8392, week: 12, pts: "", season: "2022 Second Half Power Rankings" },
  { date: "10/9/2022", powerRanking: 6736, tier: "", points: "", rank: 6736, week: 11, pts: "", season: "2022 Second Half Power Rankings" },
  { date: "10/2/2022", powerRanking: "", tier: "", points: "", rank: "", week: 10, pts: "", season: "2022 Second Half Power Rankings" },
  { date: "9/25/2022", powerRanking: 6349, tier: "BRONZE I", points: 1206, rank: 4477, week: 9, pts: "", season: "2022 Second Half Power Rankings" },
  { date: "9/18/2022", powerRanking: 7024, tier: "", points: "", rank: 7024, week: 8, pts: "", season: "2022 Second Half Power Rankings" },
  { date: "9/11/2022", powerRanking: "", tier: "", points: "", rank: "", week: 7, pts: "", season: "2022 Second Half Power Rankings" },
  { date: "9/4/2022", powerRanking: "", tier: "", points: "", rank: "", week: 6, pts: "", season: "2022 Second Half Power Rankings" },
  { date: "8/28/2022", powerRanking: "", tier: "", points: "", rank: "", week: 5, pts: "", season: "2022 Second Half Power Rankings" },
  { date: "8/21/2022", powerRanking: "", tier: "", points: "", rank: "", week: 4, pts: "", season: "2022 Second Half Power Rankings" },
  { date: "8/14/2022", powerRanking: "", tier: "", points: "", rank: "", week: 3, pts: "", season: "2022 Second Half Power Rankings" },
  { date: "8/7/2022", powerRanking: 8815, tier: "", points: "", rank: 8815, week: 2, pts: "", season: "2022 Second Half Power Rankings" },
  { date: "7/31/2022", powerRanking: "", tier: "", points: "", rank: "", week: 1, pts: "", season: "2022 Second Half Power Rankings" }
];

function loadRankedFinishes() {
  try {
    const saved = localStorage.getItem("diamondVaultRankedFinishes");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch (_) {}
  return DEFAULT_RANKED_FINISHES.map((item, idx) => ({ ...item, _id: idx }));
}

let rankedFinishes = loadRankedFinishes().map((item, idx) => ({
  _id: item._id ?? idx,
  date: String(item.date ?? ""),
  powerRanking: item.powerRanking === "" || item.powerRanking == null ? "" : Number(item.powerRanking),
  tier: String(item.tier ?? ""),
  points: item.points === "" || item.points == null ? "" : Number(item.points),
  rank: item.rank === "" || item.rank == null ? "" : Number(item.rank),
  week: item.week === "" || item.week == null ? "" : Number(item.week),
  pts: item.pts === "" || item.pts == null ? "" : Number(item.pts),
  season: String(item.season ?? "")
}));

function saveRankedFinishes() {
  localStorage.setItem("diamondVaultRankedFinishes", JSON.stringify(rankedFinishes));
}

// Numbers formatted without commas (e.g., 1099 instead of 1,099)
const fmt = n => {
  if (n === "" || n === "N/A" || n == null) return String(n ?? "—");
  const cleaned = String(n).replace(/,/g, "").trim();
  if (cleaned === "" || isNaN(Number(cleaned))) return String(n);
  return String(Number(cleaned));
};

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function getTierColor(tier) {
  const upper = String(tier || "").toUpperCase();
  for (const [name, hex] of Object.entries(TIER_COLORS)) {
    if (upper.includes(name)) return hex;
  }
  return "";
}

function formatCompactSeasonLabel(seasonName) {
  return String(seasonName || "")
    .replace(/\s*Power Rankings\s*$/i, "")
    .trim();
}

function renderTierCellHtml(tier, extraClass = "") {
  const text = String(tier || "");
  const color = getTierColor(text);
  const textStyle = color ? `color:${color};font-weight:800;` : "";
  return `<td class="sheet-tier-cell${extraClass}" style="${textStyle}">${esc(text)}</td>`;
}

const FINISH_COLS = [
  ["dateNum", "Date"],
  ["powerRanking", "Power Ranking"],
  ["tier", "TIER"],
  ["points", "POINTS"],
  ["rank", "RANK"],
  ["weekNum", "WEEK"],
  ["pts", "PTS"],
  ["season", "Season"]
];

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

function parseSlashDate(str) {
  const m = String(str || "").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return 0;
  return new Date(Number(m[3]), Number(m[1]) - 1, Number(m[2])).getTime();
}

function formatIsoDate(str) {
  const m = String(str || "").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return str || "";
  return `${m[3]}-${String(m[1]).padStart(2, "0")}-${String(m[2]).padStart(2, "0")}`;
}

function hideGraphTooltip() {
  const tip = $("graphTooltip");
  if (!tip) return;
  tip.classList.add("hidden");
  document.querySelectorAll(".graph-dot.active").forEach(el => el.classList.remove("active"));
}

function positionGraphTooltip(clientX, clientY) {
  const tip = $("graphTooltip");
  if (!tip || tip.classList.contains("hidden")) return;
  const offset = 14;
  const rect = tip.getBoundingClientRect();
  let left = clientX + offset;
  let top = clientY + offset;

  if (left + rect.width > window.innerWidth - 12) {
    left = Math.max(12, clientX - rect.width - offset);
  }
  if (top + rect.height > window.innerHeight - 12) {
    top = Math.max(12, clientY - rect.height - offset);
  }

  tip.style.left = `${left}px`;
  tip.style.top = `${top}px`;
}

function buildFinishTooltipHtml(dotEl) {
  const dateText = dotEl.dataset.date || "";
  const weekText = dotEl.dataset.week || "";
  const seasonText = dotEl.dataset.season || "";
  const prVal = dotEl.dataset.pr || "";
  const pointsVal = dotEl.dataset.points || "";
  const rankVal = dotEl.dataset.rank || "";
  const tierVal = dotEl.dataset.tier || "";
  const tierColor = dotEl.dataset.tierColor || FINISH_METRIC_COLORS.tierDefault;
  const lineColor = dotEl.dataset.color || FINISH_METRIC_COLORS.line;

  const items = [];
  if (prVal !== "") {
    items.push(`<div class="gt-row"><span class="gt-lbl">FINISH (PR)</span><strong style="color:${esc(FINISH_METRIC_COLORS.pr)}">${esc(prVal)}</strong></div>`);
  }
  if (pointsVal !== "") {
    items.push(`<div class="gt-row"><span class="gt-lbl">POINTS</span><strong style="color:${esc(FINISH_METRIC_COLORS.points)}">${esc(pointsVal)}</strong></div>`);
  }
  if (rankVal !== "") {
    items.push(`<div class="gt-row"><span class="gt-lbl">RANK</span><strong style="color:${esc(FINISH_METRIC_COLORS.rank)}">#${esc(rankVal)}</strong></div>`);
  }
  if (tierVal !== "") {
    items.push(`<div class="gt-row"><span class="gt-lbl">TIER</span><strong style="color:${esc(tierColor)}">${esc(tierVal)}</strong></div>`);
  }

  return `
    <div class="gt-top">
      <span class="gt-swatch" style="background:${esc(lineColor)}"></span>
      <strong>${esc(weekText ? `WK ${weekText}` : "WEEKLY FINISH")}</strong>
      <span class="gt-top-date">${esc(dateText)}</span>
    </div>
    ${seasonText ? `<div class="gt-date gt-season">${esc(seasonText)}</div>` : ""}
    <div class="gt-rows">
      ${items.join("") || `<span class="gt-empty">No finish metrics recorded</span>`}
    </div>
  `;
}

function showGraphTooltip(dotEl, clientX, clientY) {
  const tip = $("graphTooltip");
  if (!tip || !dotEl) return;
  document.querySelectorAll(".graph-dot.active").forEach(el => el.classList.remove("active"));
  dotEl.classList.add("active");

  if (dotEl.dataset.tooltipType === "finish") {
    tip.innerHTML = buildFinishTooltipHtml(dotEl);
  } else {
    const playerName = dotEl.dataset.player || "";
    const statText = dotEl.dataset.statText || "";
    const dateText = dotEl.dataset.date || "";
    const color = dotEl.dataset.color || "#e2d45b";

    tip.innerHTML = `
      <div class="gt-top">
        <span class="gt-swatch" style="background:${esc(color)}"></span>
        <strong>${playerName ? `${esc(playerName)} ` : ""}${esc(statText)}</strong>
      </div>
      <div class="gt-date">${esc(dateText)}</div>
    `;
  }

  tip.classList.remove("hidden");
  positionGraphTooltip(clientX, clientY);
}

document.addEventListener("pointermove", e => {
  const tip = $("graphTooltip");
  if (!tip || tip.classList.contains("hidden")) return;
  if (!e.target.closest(".graph-dot")) {
    hideGraphTooltip();
    return;
  }
  positionGraphTooltip(e.clientX, e.clientY);
});

document.addEventListener("scroll", hideGraphTooltip, { passive: true });

function closeExpandedGraph() {
  expandedGraphStat = null;
  hideGraphTooltip();
  if ($("graphModal")) $("graphModal").classList.add("hidden");
  if ($("graphModalBox")) $("graphModalBox").innerHTML = "";
  document.body.classList.remove("modal-open");
}

if ($("graphModalBackdrop")) {
  $("graphModalBackdrop").addEventListener("click", closeExpandedGraph);
}
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && expandedGraphStat) {
    closeExpandedGraph();
  }
});

function showPage(id) {
  closeExpandedGraph();
  pages.forEach(p => $(p).classList.toggle("hidden", p !== id));
  document.querySelectorAll(".nav-tab").forEach(b =>
    b.classList.toggle("active", b.dataset.page === (id === "registryPage" ? "registry" : "dashboard"))
  );
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".nav-tab").forEach(b =>
  b.addEventListener("click", () => showPage(b.dataset.page === "registry" ? "registryPage" : "dashboardPage"))
);
if ($("homeLink")) {
  $("homeLink").addEventListener("click", e => { e.preventDefault(); showPage("dashboardPage"); });
}

function getSeasonSnapshots(seasonId) {
  if (seasonId === "ALL") return archive.snapshots;
  return archive.snapshots.filter(s => s.seasonId === seasonId);
}

function parseRankingDate(dateStr) {
  const m = String(dateStr || "").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const d = new Date(Number(m[3]), Number(m[1]) - 1, Number(m[2]));
  return Number.isNaN(d.getTime()) ? null : d.getTime();
}

function getPowerRankingSeasonByDate(dateStr) {
  const ts = parseRankingDate(dateStr);
  if (ts == null) return null;
  for (const season of POWER_RANKING_SEASONS) {
    const startTs = parseRankingDate(season.start);
    const endTs = parseRankingDate(season.end);
    if (startTs != null && endTs != null && ts >= startTs && ts <= endTs) {
      return season;
    }
  }
  return null;
}

function getFinishSeasonOptions() {
  const list = POWER_RANKING_SEASONS.map(s => s.label);
  for (const row of rankedFinishes) {
    const matched = getPowerRankingSeasonByDate(row.date);
    const label = matched ? matched.label : row.season;
    if (label && !list.includes(label)) {
      list.push(label);
    }
  }
  return list;
}

function applyDefaultSortForRole(role) {
  if (role === "RankedFinishes") {
    sortKey = "dateNum";
    sortDir = -1;
  } else {
    sortKey = "rank";
    sortDir = 1;
  }
}

function renderDashboardControls() {
  const isFinishes = activeRole === "RankedFinishes";

  document.querySelectorAll("#roleToggle .pill-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.role === activeRole);
    btn.onclick = () => {
      activeRole = btn.dataset.role;
      editingFinishIndex = null;
      if ($("finishEditorPanel")) $("finishEditorPanel").classList.add("hidden");
      applyDefaultSortForRole(activeRole);
      closeExpandedGraph();
      renderDashboardControls();
      renderDashboard();
    };
  });

  if ($("weekPickerWrap")) $("weekPickerWrap").classList.toggle("hidden", isFinishes);
  if ($("addFinishRowBtn")) $("addFinishRowBtn").classList.toggle("hidden", !isFinishes);
  if ($("dashboardSearch")) {
    $("dashboardSearch").placeholder = isFinishes
      ? "Search date, tier, rank, or season..."
      : "Search players...";
  }

  const seasonSel = $("dashboardSeasonSelect");
  if (!seasonSel) return;

  if (isFinishes) {
    const fSeasons = getFinishSeasonOptions();
    const opts = [{ value: "ALL", label: "All Seasons" }, ...fSeasons.map(s => ({ value: s, label: s }))];
    if (!opts.some(o => o.value === activeSeason)) {
      activeSeason = "ALL";
    }
    seasonSel.innerHTML = opts.map(o =>
      `<option value="${esc(o.value)}" ${activeSeason === o.value ? "selected" : ""}>${esc(o.label)}</option>`
    ).join("");
    seasonSel.onchange = e => {
      activeSeason = e.target.value;
      renderDashboard();
    };
    return;
  }

  const seasonOpts = [{ id: "ALL", label: "All Seasons" }, ...archive.seasons];
  if (!seasonOpts.some(s => s.id === activeSeason)) {
    activeSeason = seasonOpts[0]?.id || "ALL";
  }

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
  if (dateSel) {
    dateSel.innerHTML = snaps.map(s =>
      `<option value="${esc(s.date)}" ${s.date === activeDate ? "selected" : ""}>${esc(s.date)}</option>`
    ).join("");
    dateSel.onchange = e => {
      activeDate = e.target.value;
      renderDashboard();
    };
  }
}

function getFinishSortVal(row, key) {
  if (key === "dateNum") return parseSlashDate(row.date);
  if (key === "weekNum") {
    if (row.week === "" || row.week == null) return sortDir === 1 ? Infinity : -Infinity;
    return Number(row.week);
  }
  if (key === "tier" || key === "season") return String(row[key] || "");
  const raw = row[key];
  if (raw === "" || raw == null) return sortDir === 1 ? Infinity : -Infinity;
  return Number(raw);
}

function renderFinishEditor() {
  const panel = $("finishEditorPanel");
  if (!panel) return;
  if (editingFinishIndex === null || activeRole !== "RankedFinishes") {
    panel.classList.add("hidden");
    panel.innerHTML = "";
    return;
  }

  const existing = editingFinishIndex === "new"
    ? { date: "", powerRanking: "", tier: "", points: "", rank: "", week: "", pts: "", season: activeSeason !== "ALL" ? activeSeason : "2027 First Half Power Rankings" }
    : rankedFinishes[editingFinishIndex];

  if (!existing) {
    panel.classList.add("hidden");
    return;
  }

  const seasonsList = getFinishSeasonOptions();

  panel.classList.remove("hidden");
  panel.innerHTML = `
    <div class="finish-editor-head">
      <h3>${editingFinishIndex === "new" ? "ADD RANKED FINISH ENTRY" : `EDIT FINISH • ${esc(existing.date || "ROW")}`}</h3>
      <button type="button" class="graph-mini-btn" id="cancelFinishEditBtn">CANCEL</button>
    </div>
    <div class="finish-form-grid">
      <label>Date (M/D/YYYY)<input id="feDate" value="${esc(existing.date)}" placeholder="12/13/2026"></label>
      <label>Power Ranking (PR)<input id="fePR" type="number" value="${esc(existing.powerRanking)}" placeholder="1284"></label>
      <label>Tier<input id="feTier" value="${esc(existing.tier)}" placeholder="(A) DIAMOND II"></label>
      <label>Points<input id="fePoints" type="number" value="${esc(existing.points)}" placeholder="1597"></label>
      <label>Rank<input id="feRank" type="number" value="${esc(existing.rank)}" placeholder="1099"></label>
      <label>Week<input id="feWeek" type="number" value="${esc(existing.week)}" placeholder="10"></label>
      <label>Season PTS<input id="fePts" type="number" value="${esc(existing.pts)}" placeholder="25650"></label>
      <label>Season
        <input id="feSeason" list="finishSeasonDatalist" value="${esc(existing.season)}" placeholder="2027 First Half Power Rankings">
        <datalist id="finishSeasonDatalist">
          ${seasonsList.map(s => `<option value="${esc(s)}"></option>`).join("")}
        </datalist>
      </label>
    </div>
    <div class="finish-editor-actions">
      <button type="button" class="compare-button" id="saveFinishEntryBtn">SAVE ENTRY</button>
      ${editingFinishIndex !== "new" ? `<button type="button" class="graph-mini-btn danger-btn" id="deleteFinishEntryBtn">DELETE ROW</button>` : ""}
    </div>
  `;

  $("cancelFinishEditBtn").onclick = () => {
    editingFinishIndex = null;
    renderFinishEditor();
  };

  $("saveFinishEntryBtn").onclick = () => {
    const numOrEmpty = idVal => {
      const v = $(idVal).value.trim();
      return v === "" ? "" : Number(v);
    };
    const record = {
      _id: editingFinishIndex === "new" ? Date.now() : existing._id,
      date: $("feDate").value.trim(),
      powerRanking: numOrEmpty("fePR"),
      tier: $("feTier").value.trim(),
      points: numOrEmpty("fePoints"),
      rank: numOrEmpty("feRank"),
      week: numOrEmpty("feWeek"),
      pts: numOrEmpty("fePts"),
      season: $("feSeason").value.trim()
    };

    if (editingFinishIndex === "new") {
      rankedFinishes.unshift(record);
    } else {
      rankedFinishes[editingFinishIndex] = record;
    }
    saveRankedFinishes();
    editingFinishIndex = null;
    renderDashboardControls();
    renderDashboard();
  };

  const delBtn = $("deleteFinishEntryBtn");
  if (delBtn) {
    delBtn.onclick = () => {
      rankedFinishes.splice(editingFinishIndex, 1);
      saveRankedFinishes();
      editingFinishIndex = null;
      renderDashboardControls();
      renderDashboard();
    };
  }
}

if ($("addFinishRowBtn")) {
  $("addFinishRowBtn").addEventListener("click", () => {
    editingFinishIndex = "new";
    renderFinishEditor();
  });
}

function buildRankedStatusGraphSvg(scope = "ALL") {
  const mint = FINISH_METRIC_COLORS.line;
  const gridLine = "#384e6d";
  const axisLabel = "#cbd5e1";

  const isAllMode = scope === "ALL";
  const rows = rankedFinishes
    .map(r => ({
      ...r,
      seasonLabel: getEffectiveFinishSeason(r),
      prNum: Number(r.powerRanking),
      wkNum: Number(r.week),
      dateMs: parseSlashDate(r.date)
    }))
    .filter(r => (isAllMode ? true : r.seasonLabel === scope) && r.powerRanking !== "" && r.powerRanking != null && !isNaN(r.powerRanking))
    .sort((a, b) => (a.dateMs - b.dateMs) || ((a.wkNum || 0) - (b.wkNum || 0)));

  const titleText = isAllMode
    ? "ALL Seasons Power Ranking Over Time"
    : `${scope} Status`;

  const dated = rows.filter(r => r.dateMs > 0);
  const startStr = dated.length ? formatIsoDate(dated[0].date) : "";
  const endStr = dated.length ? formatIsoDate(dated[dated.length - 1].date) : "";
  const rangeText = startStr && endStr
    ? (startStr === endStr ? startStr : `${startStr} - ${endStr}`)
    : "";

  const w = 1060;
  const h = 580;
  const padL = 108;
  const padR = 44;
  const padT = 132;
  const padB = 72;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  if (!rows.length) {
    return `
      <div class="graph-modal-card finishes-graph-modal-card">
        <div class="finishes-modal-top">
          <button type="button" class="graph-expand-btn" id="closeExpandedGraphBtn">CLOSE ✕</button>
        </div>
        <div class="finishes-modal-title">${esc(titleText)}</div>
        <div class="graph-empty-inner">No Power Ranking entries available for this view yet.</div>
      </div>
    `;
  }

  const yTop = 1;
  const maxPr = Math.max(...rows.map(r => r.prNum));
  const yBottom = Math.max(20, Math.ceil(maxPr / 10) * 10);
  const yTicksCount = 5;

  const yTicks = Array.from({ length: yTicksCount + 1 }, (_, i) => {
    const frac = i / yTicksCount;
    const val = i === 0 ? yTop : (i === yTicksCount ? yBottom : Math.round(yTop + frac * (yBottom - yTop)));
    const y = padT + frac * plotH;
    return `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="${gridLine}" stroke-width="1.35" stroke-dasharray="${i === 0 || i === yTicksCount ? "none" : "5,5"}" />
      <text x="${padL - 18}" y="${(y + 6).toFixed(1)}" text-anchor="end" fill="${axisLabel}" font-family="'Barlow Condensed',Inter,sans-serif" font-size="22" font-weight="800">${fmt(val)}</text>
    `;
  }).join("");

  let xAxisItems = [];
  if (isAllMode) {
    const maxLabels = Math.min(rows.length, 10);
    const step = rows.length > 1 ? Math.max(1, Math.floor((rows.length - 1) / (maxLabels - 1))) : 1;
    const idxSet = new Set();
    for (let i = 0; i < rows.length; i += step) idxSet.add(i);
    if (rows.length > 0) idxSet.add(rows.length - 1);

    xAxisItems = rows
      .map((r, idx) => idxSet.has(idx) ? {
        x: padL + (rows.length === 1 ? plotW / 2 : (idx / (rows.length - 1)) * plotW),
        label: r.date.replace(/\/\d{4}$/, "")
      } : null)
      .filter(Boolean);
  } else {
    const validWeeks = rows.map(r => r.wkNum).filter(n => !Number.isNaN(n) && n > 0);
    const maxWeek = Math.max(15, ...(validWeeks.length ? validWeeks : [15]));
    xAxisItems = Array.from({ length: maxWeek }, (_, idx) => {
      const wk = idx + 1;
      const x = padL + (maxWeek === 1 ? plotW / 2 : (idx / (maxWeek - 1)) * plotW);
      return { x, label: String(wk) };
    });
  }

  const xLabelsSvg = xAxisItems.map(item =>
    `<text x="${item.x.toFixed(1)}" y="${h - 20}" text-anchor="middle" fill="${axisLabel}" font-family="'Barlow Condensed',Inter,sans-serif" font-size="21" font-weight="800">${esc(item.label)}</text>`
  ).join("");

  const maxWeekForSeason = isAllMode
    ? Math.max(1, rows.length - 1)
    : Math.max(15, ...rows.map(r => (!Number.isNaN(r.wkNum) && r.wkNum > 0 ? r.wkNum : 15)));

  const points = rows.map((r, idx) => {
    const xPosVal = isAllMode
      ? idx
      : (!Number.isNaN(r.wkNum) && r.wkNum > 0 ? r.wkNum - 1 : idx);
    const xDenom = isAllMode ? Math.max(1, rows.length - 1) : Math.max(1, maxWeekForSeason - 1);
    const x = padL + (xPosVal / xDenom) * plotW;
    const yRatio = (r.prNum - yTop) / Math.max(1, yBottom - yTop);
    const y = padT + Math.min(1, Math.max(0, yRatio)) * plotH;
    return { ...r, x, y };
  });

  const polylinePts = points.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const dotsSvg = points.map(p => {
    const tColor = getTierColor(p.tier) || FINISH_METRIC_COLORS.tierDefault;
    return `<circle class="graph-dot" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="6.2" fill="#e6fff4" stroke="${mint}" stroke-width="2.4" tabindex="0" data-tooltip-type="finish" data-date="${esc(p.date || "")}" data-week="${esc(p.wkNum > 0 ? p.wkNum : "")}" data-season="${esc(p.seasonLabel || "")}" data-pr="${esc(p.powerRanking !== "" ? fmt(p.powerRanking) : "")}" data-points="${esc(p.points !== "" ? fmt(p.points) : "")}" data-rank="${esc(p.rank !== "" ? fmt(p.rank) : "")}" data-tier="${esc(p.tier || "")}" data-tier-color="${esc(tColor)}" data-color="${mint}" />`;
  }).join("");

  return `
    <div class="graph-modal-card finishes-graph-modal-card">
      <div class="finishes-modal-top">
        <button type="button" class="graph-expand-btn" id="closeExpandedGraphBtn">CLOSE ✕</button>
      </div>
      <svg viewBox="0 0 ${w} ${h}" class="graph-svg graph-svg-expanded finishes-graph-svg" role="img" aria-label="${esc(titleText)}">
        <text x="${(w / 2).toFixed(1)}" y="46" text-anchor="middle" fill="#ffffff" font-family="'Barlow Condensed',Inter,sans-serif" font-size="34" font-weight="800" letter-spacing="0.6">${esc(titleText)}</text>
        ${rangeText ? `<text x="${(w - padR).toFixed(1)}" y="92" text-anchor="end" fill="${mint}" font-family="'Barlow Condensed',Inter,sans-serif" font-size="24" font-weight="800" letter-spacing="0.6">${esc(rangeText)}</text>` : ""}
        ${yTicks}
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#526c8e" stroke-width="1.4" />
        ${xLabelsSvg}
        ${points.length > 1 ? `<polyline fill="none" stroke="${mint}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" points="${polylinePts}" />` : ""}
        ${dotsSvg}
      </svg>
    </div>
  `;
}

function openFinishesGraph(scope = "ALL") {
  expandedGraphStat = `FINISHES_${scope}`;
  if ($("graphModal")) {
    $("graphModal").classList.remove("hidden");
    document.body.classList.add("modal-open");
  }
  if ($("graphModalBox")) {
    $("graphModalBox").innerHTML = buildRankedStatusGraphSvg(scope);
    const closeBtn = $("closeExpandedGraphBtn");
    if (closeBtn) closeBtn.onclick = closeExpandedGraph;
    bindGraphDotEvents();
  }
}

function getLatestCompletedFinish() {
  return [...rankedFinishes]
    .filter(r => r.points !== "" || r.rank !== "" || r.tier !== "" || r.powerRanking !== "")
    .sort((a, b) => parseSlashDate(b.date) - parseSlashDate(a.date))[0] || null;
}

function renderLatestFinishBoxHtml(latest) {
  if (!latest) return "";
  const tierColor = getTierColor(latest.tier) || FINISH_METRIC_COLORS.tierDefault;
  const prVal = latest.powerRanking !== "" && latest.powerRanking != null
    ? `PR ${fmt(latest.powerRanking)}`
    : "PR —";

  return `
    <div class="latest-finish-box">
      <div class="lf-header" style="color:#ffffff">LATEST FINISH (${esc(latest.date || "—")}): ${latest.week !== "" ? `WK ${esc(latest.week)}` : "—"}</div>
      <div class="lf-line lf-season-pts" style="color:${esc(FINISH_METRIC_COLORS.pr)}">${latest.pts !== "" ? `${fmt(latest.pts)} SEASON PTS` : "— SEASON PTS"}</div>
      <div class="lf-stack">
        <div class="lf-line" style="color:${esc(tierColor)}">${esc(latest.tier || "—")} TIER</div>
        <div class="lf-line" style="color:${esc(FINISH_METRIC_COLORS.points)}">${latest.points !== "" ? `${fmt(latest.points)} POINTS` : "— POINTS"}</div>
        <div class="lf-line" style="color:${esc(FINISH_METRIC_COLORS.rank)}">${latest.rank !== "" ? `RANK #${fmt(latest.rank)}` : "RANK —"}</div>
        <div class="lf-line" style="color:${esc(FINISH_METRIC_COLORS.pr)}">${esc(prVal)}</div>
      </div>
    </div>
  `;
}

function syncFinishesAboveTable(isFinishes, tableEl) {
  const tableWrap = tableEl?.closest(".table-wrap");
  if (!tableWrap) return;

  let bar = $("finishesAboveTableBar");
  if (!isFinishes) {
    if (bar) bar.remove();
    return;
  }

  if (!bar) {
    bar = document.createElement("div");
    bar.id = "finishesAboveTableBar";
    bar.className = "finishes-above-bar";
    tableWrap.parentNode.insertBefore(bar, tableWrap);
  }

  const latest = getLatestCompletedFinish();
  const seasons = getFinishSeasonOptions();

  const allSeasonsBtnHtml = `<button type="button" class="graph-expand-btn finishes-graph-btn" data-finish-graph-scope="ALL" title="Open ALL SEASONS graph">ALL SEASONS ⤢</button>`;
  const seasonButtonsHtml = seasons.map(seasonName => {
    const compactLabel = formatCompactSeasonLabel(seasonName);
    return `<button type="button" class="graph-expand-btn finishes-graph-btn" data-finish-graph-scope="${esc(seasonName)}" title="Open ${esc(compactLabel)} graph">${esc(compactLabel)} ⤢</button>`;
  }).join("");

  bar.innerHTML = `
    ${renderLatestFinishBoxHtml(latest)}
    <div class="finishes-graph-box">
      <div class="finishes-graph-box-title">RANKED GRAPHS</div>
      <div class="finishes-graph-btns">
        ${allSeasonsBtnHtml}
        ${seasonButtonsHtml}
      </div>
    </div>
  `;

  bar.querySelectorAll("[data-finish-graph-scope]").forEach(btn => {
    btn.onclick = () => openFinishesGraph(btn.dataset.finishGraphScope);
  });
}

function getEffectiveFinishSeason(row) {
  const matched = typeof getPowerRankingSeasonByDate === "function"
    ? getPowerRankingSeasonByDate(row?.date)
    : null;
  return matched ? matched.label : String(row?.season || "");
}

function renderRankedFinishesDashboard() {
  const filter = $("dashboardSearch").value.trim().toLowerCase();

  const filtered = rankedFinishes
    .map((row, idx) => ({ row, idx, seasonLabel: getEffectiveFinishSeason(row) }))
    .filter(({ row, seasonLabel }) => {
      if (activeSeason !== "ALL" && seasonLabel !== activeSeason) return false;
      if (!filter) return true;
      return [row.date, row.powerRanking, row.tier, row.points, row.rank, row.week, row.pts, seasonLabel]
        .some(v => String(v ?? "").toLowerCase().includes(filter));
    })
    .sort((a, b) => {
      const x = getFinishSortVal(a.row, sortKey);
      const y = getFinishSortVal(b.row, sortKey);
      if (typeof x === "string") return x.localeCompare(y) * sortDir;
      if (x === y) return a.idx - b.idx;
      return (x - y) * sortDir;
    });

  $("dashboardTitleRole").textContent = "FINISHES";
  $("dashboardSubtitle").textContent = "Weekly Ranked finishes, tiers, power rankings, and season point totals. Sorted most recent date first by default; click any header to re-sort.";
  $("rosterCount").textContent = fmt(filtered.length);
  $("rosterLabel").textContent = "WEEKS";

  const latestCompleted = getLatestCompletedFinish();
  const latestSeason = latestCompleted ? getEffectiveFinishSeason(latestCompleted) : "";

  $("snapshotDateLabel").textContent = latestCompleted
    ? `LATEST: • ${latestCompleted.tier || "—"} • ${latestSeason.toUpperCase()}`
    : "RANKED FINISHES LOG";

  if ($("teamRecordBar")) {
    $("teamRecordBar").innerHTML = "";
    $("teamRecordBar").classList.add("hidden");
  }

  $("dashboardHead").innerHTML = `
    <tr class="sheet-head-row">
      ${FINISH_COLS.map(([k, label]) =>
        `<th class="sortable sheet-th ${sortKey === k ? "sorted" : ""}" data-sort="${k}">${esc(label)} <span class="sort-mark">${sortKey === k ? (sortDir === 1 ? "▲" : "▼") : "↕"}</span></th>`
      ).join("")}
      <th class="sheet-th"></th>
    </tr>
  `;

  document.querySelectorAll("#dashboardHead th.sortable").forEach(th => {
    th.onclick = () => {
      const k = th.dataset.sort;
      sortDir = sortKey === k ? -sortDir : 1;
      sortKey = k;
      renderRankedFinishesDashboard();
    };
  });

  const groups = [];
  for (const item of filtered) {
    const sLabel = item.seasonLabel || "";
    const prev = groups[groups.length - 1];
    if (prev && prev.season === sLabel) {
      prev.items.push(item);
    } else {
      groups.push({ season: sLabel, items: [item] });
    }
  }

  let html = "";
  groups.forEach((group, gIdx) => {
    const rowCount = group.items.length;
    const isSeasonBoundary = gIdx < groups.length - 1;
    group.items.forEach(({ row, idx }, rIdx) => {
      const isLastInGroup = rIdx === rowCount - 1;
      const rowBoundary = isLastInGroup && isSeasonBoundary;
      const rowClasses = [
        "finish-sheet-row",
        rowBoundary ? "season-divider-row" : ""
      ].filter(Boolean).join(" ");

      const prDividerClass = rowBoundary ? " season-divider-cell" : "";
      const seasonCell = rIdx === 0
        ? `<td rowspan="${rowCount}" class="sheet-season-cell${isSeasonBoundary ? " season-divider-cell" : ""}">${esc(group.season)}</td>`
        : "";

      html += `
        <tr class="${rowClasses}">
          <td class="sheet-date-cell">${esc(row.date)}</td>
          <td class="sheet-pr-cell${prDividerClass}">${row.powerRanking === "" ? "" : fmt(row.powerRanking)}</td>
          ${renderTierCellHtml(row.tier)}
          <td class="sheet-points-cell">${row.points === "" ? "" : fmt(row.points)}</td>
          <td class="sheet-rank-cell">${row.rank === "" ? "" : fmt(row.rank)}</td>
          <td class="sheet-week-cell">${row.week === "" ? "" : esc(fmt(row.week))}</td>
          <td class="sheet-pts-cell">${row.pts === "" ? "" : fmt(row.pts)}</td>
          ${seasonCell}
          <td class="sheet-action-cell">
            <button type="button" class="open-card" data-edit-finish="${idx}">EDIT</button>
          </td>
        </tr>
      `;
    });
  });

  $("playerRows").innerHTML = html || `<tr><td colspan="9" class="sheet-empty-td">No ranked finishes match your filter.</td></tr>`;

  document.querySelectorAll("[data-edit-finish]").forEach(btn => {
    btn.onclick = () => {
      editingFinishIndex = Number(btn.dataset.editFinish);
      renderFinishEditor();
    };
  });

  renderFinishEditor();
}

function getStatSortVal(row, key) {
  if (key === "name") return row.name;
  if (key === "rank") return row.rank ?? 999;
  const raw = row[key];
  if (raw === "N/A" || raw == null) return sortDir === 1 ? Infinity : -Infinity;
  return parseFloat(String(raw).replace(/,/g, ""));
}

function getChronologicalSnapshots() {
  const base = getSeasonSnapshots(activeSeason);
  return [...base].sort((a, b) => parseYMD(a.date) - parseYMD(b.date));
}

function formatGraphValue(statKey, rawVal) {
  if (rawVal == null || rawVal === "N/A" || String(rawVal).trim() === "") return "N/A";
  if (statKey === "HR") return String(rawVal).endsWith("%") ? String(rawVal) : `${rawVal}%`;
  return String(rawVal);
}

function getPlayerSeriesList(statKey, isBat) {
  const snaps = getChronologicalSnapshots();
  const filter = $("dashboardSearch").value.trim().toLowerCase();
  const playerOrder = [];
  const playerMap = new Map();

  for (const snap of snaps) {
    const rows = (isBat ? snap.batters : snap.pitchers).filter(r =>
      r.name.toLowerCase().includes(filter)
    );
    for (const r of rows) {
      if (!playerMap.has(r.name)) {
        const color = GRAPH_PALETTE[playerOrder.length % GRAPH_PALETTE.length];
        const entry = {
          name: r.name,
          color,
          pointsByDate: new Map()
        };
        playerMap.set(r.name, entry);
        playerOrder.push(entry);
      }
      const raw = r[statKey];
      const num = raw == null || raw === "N/A" ? NaN : parseFloat(String(raw).replace(/,/g, ""));
      playerMap.get(r.name).pointsByDate.set(snap.date, {
        date: snap.date,
        value: Number.isNaN(num) ? null : num,
        display: formatGraphValue(statKey, raw)
      });
    }
  }

  return { snaps, allSeries: playerOrder };
}

function buildMultiPlayerSvg(label, statKey, snaps, allSeries, disabledSet, options = {}) {
  const isModal = Boolean(options.isModal);
  const visibleSeries = allSeries.filter(p => !disabledSet.has(p.name));

  const allValues = [];
  for (const s of visibleSeries) {
    for (const snap of snaps) {
      const pt = s.pointsByDate.get(snap.date);
      if (pt && pt.value != null) allValues.push(pt.value);
    }
  }

  const legendButtons = allSeries.map(player => {
    const isOff = disabledSet.has(player.name);
    return `
      <button type="button" class="graph-player-toggle ${isOff ? "off" : ""}" data-toggle-player="${esc(player.name)}">
        <i style="background:${esc(player.color)}"></i>
        <span>${esc(player.name)}</span>
      </button>
    `;
  }).join("");

  const legendBlock = `
    <div class="graph-legend-bar">
      <div class="graph-legend-actions">
        <button type="button" class="graph-mini-btn" data-graph-action="all">ALL ON</button>
        <button type="button" class="graph-mini-btn" data-graph-action="none">ALL OFF</button>
      </div>
      <div class="graph-legend">${legendButtons}</div>
    </div>
  `;

  const actionBtn = isModal
    ? `<button type="button" class="graph-expand-btn" id="closeExpandedGraphBtn" title="Close expanded graph">CLOSE ✕</button>`
    : `<button type="button" class="graph-expand-btn" data-expand-stat="${esc(statKey)}" title="Pop out larger graph">EXPAND ⤢</button>`;

  const headHtml = `
    <div class="graph-head">
      <div>
        <h4 ${isModal ? 'id="graphModalTitle"' : ""}>${esc(label)} <small>(BY PLAYER • HOVER DOTS)</small></h4>
        <span class="graph-sub">${esc(snaps[0]?.date || "")} → ${esc(snaps[snaps.length - 1]?.date || "")}</span>
      </div>
      ${actionBtn}
    </div>
  `;

  if (!visibleSeries.length || allValues.length < 2) {
    return `
      <div class="${isModal ? "graph-modal-card" : "graph-card"}" data-stat-key="${esc(statKey)}">
        ${headHtml}
        <div class="graph-empty-inner">Select at least two data points across active players to plot ${esc(label)}.</div>
        ${legendBlock}
      </div>
    `;
  }

  const w = isModal ? 1320 : 1160;
  const h = isModal ? 500 : 340;
  const padL = isModal ? 70 : 62;
  const padR = isModal ? 32 : 26;
  const padT = isModal ? 26 : 22;
  const padB = isModal ? 48 : 42;
  const fontSize = isModal ? 13 : 12;
  const dotR = isModal ? 5.6 : 4.8;
  const strokeW = isModal ? 3 : 2.5;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  let minV = Math.min(...allValues);
  let maxV = Math.max(...allValues);
  if (minV === maxV) {
    minV -= 1;
    maxV += 1;
  }

  const getX = idx => padL + (snaps.length === 1 ? plotW / 2 : (idx / (snaps.length - 1)) * plotW);
  const getY = val => {
    const ratio = (val - minV) / (maxV - minV);
    return padT + (1 - ratio) * plotH;
  };

  const yTickCount = isModal ? 6 : 4;
  const yTicks = Array.from({ length: yTickCount + 1 }, (_, i) => {
    const frac = 1 - i / yTickCount;
    const val = minV + frac * (maxV - minV);
    const y = padT + (1 - frac) * plotH;
    return `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="#1f344e" stroke-width="1" stroke-dasharray="${frac === 0 ? "none" : "4,4"}" />
      <text x="${padL - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#9aabc1" font-size="${fontSize}">${esc(val.toFixed(2))}</text>
    `;
  }).join("");

  const maxXLabels = Math.min(snaps.length, isModal ? 16 : 10);
  const step = snaps.length > 1 ? Math.max(1, Math.floor((snaps.length - 1) / (maxXLabels - 1))) : 1;
  const xLabelIndices = new Set();
  for (let i = 0; i < snaps.length; i += step) xLabelIndices.add(i);
  if (snaps.length > 0) xLabelIndices.add(snaps.length - 1);

  const xTicks = snaps.map((snap, idx) => {
    if (!xLabelIndices.has(idx)) return "";
    const x = getX(idx);
    return `<text x="${x.toFixed(1)}" y="${h - 14}" text-anchor="middle" fill="#9aabc1" font-size="${fontSize}">${esc(snap.date)}</text>`;
  }).join("");

  const linesAndDots = visibleSeries.map(player => {
    const coords = snaps.map((snap, idx) => {
      const pt = player.pointsByDate.get(snap.date);
      if (!pt || pt.value == null) return { date: snap.date, x: getX(idx), y: null, display: "N/A" };
      return {
        date: snap.date,
        x: getX(idx),
        y: getY(pt.value),
        display: pt.display
      };
    });

    const segments = [];
    let cur = [];
    for (const c of coords) {
      if (c.y != null) {
        cur.push(`${c.x.toFixed(1)},${c.y.toFixed(1)}`);
      } else if (cur.length) {
        segments.push(cur.join(" "));
        cur = [];
      }
    }
    if (cur.length) segments.push(cur.join(" "));

    const polylines = segments
      .map(pts => `<polyline fill="none" stroke="${esc(player.color)}" stroke-width="${strokeW}" stroke-linejoin="round" stroke-linecap="round" points="${pts}" />`)
      .join("");

    const dots = coords
      .filter(c => c.y != null)
      .map(c => {
        const statText = `${c.display} ${label}`;
        return `<circle class="graph-dot" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${dotR}" fill="${esc(player.color)}" stroke="#071122" stroke-width="1.5" tabindex="0" data-player="${esc(player.name)}" data-stat-text="${esc(statText)}" data-date="${esc(c.date)}" data-color="${esc(player.color)}" />`;
      })
      .join("");

    return `<g class="player-series-group">${polylines}${dots}</g>`;
  }).join("");

  return `
    <div class="${isModal ? "graph-modal-card" : "graph-card"}" data-stat-key="${esc(statKey)}">
      ${headHtml}
      <svg viewBox="0 0 ${w} ${h}" class="graph-svg ${isModal ? "graph-svg-expanded" : ""}" role="img" aria-label="${esc(label)} multi-player trend graph">
        ${yTicks}
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#344963" stroke-width="1.2" />
        ${xTicks}
        ${linesAndDots}
      </svg>
      ${legendBlock}
    </div>
  `;
}

function bindGraphDotEvents() {
  document.querySelectorAll(".graph-dot").forEach(dot => {
    dot.addEventListener("pointerenter", e => showGraphTooltip(dot, e.clientX, e.clientY));
    dot.addEventListener("pointermove", e => positionGraphTooltip(e.clientX, e.clientY));
    dot.addEventListener("pointerleave", hideGraphTooltip);
    dot.addEventListener("focus", () => {
      const rect = dot.getBoundingClientRect();
      showGraphTooltip(dot, rect.left + rect.width / 2, rect.top);
    });
    dot.addEventListener("blur", hideGraphTooltip);
  });
}

function bindGraphPlayerToggles(containerEl, allSeries) {
  const disabledSet = disabledGraphPlayers[activeRole];
  if (!disabledSet) return;

  containerEl.querySelectorAll("[data-toggle-player]").forEach(btn => {
    btn.onclick = () => {
      const name = btn.dataset.togglePlayer;
      if (disabledSet.has(name)) disabledSet.delete(name);
      else disabledSet.add(name);
      renderStatGraphs();
    };
  });

  containerEl.querySelectorAll('[data-graph-action="all"]').forEach(btn => {
    btn.onclick = () => {
      allSeries.forEach(p => disabledSet.delete(p.name));
      renderStatGraphs();
    };
  });

  containerEl.querySelectorAll('[data-graph-action="none"]').forEach(btn => {
    btn.onclick = () => {
      allSeries.forEach(p => disabledSet.add(p.name));
      renderStatGraphs();
    };
  });
}

function openExpandedGraph(statKey) {
  expandedGraphStat = statKey;
  if ($("graphModal")) {
    $("graphModal").classList.remove("hidden");
    document.body.classList.add("modal-open");
  }
  renderStatGraphs();
}

function renderStatGraphs() {
  hideGraphTooltip();
  if (activeRole === "RankedFinishes") {
    if ($("graphControls")) $("graphControls").innerHTML = "";
    if ($("statGraphsArea")) $("statGraphsArea").innerHTML = "";
    return;
  }

  const isBat = activeRole === "Batter";
  const statCols = (isBat ? BATTER_COLS : PITCHER_COLS).filter(([k]) => k !== "rank" && k !== "name");
  const activeSet = selectedGraphStats[activeRole];
  const disabledSet = disabledGraphPlayers[activeRole];

  if ($("graphControls")) {
    $("graphControls").innerHTML = `
      <span class="graph-title">STAT GRAPHS:</span>
      <div class="graph-checks">
        ${statCols.map(([key, label]) => `
          <label class="graph-check ${activeSet.has(key) ? "checked" : ""}">
            <input type="checkbox" data-graph-stat="${esc(key)}" ${activeSet.has(key) ? "checked" : ""}>
            <span>${esc(label)}</span>
          </label>
        `).join("")}
      </div>
    `;
  }

  document.querySelectorAll("[data-graph-stat]").forEach(cb => {
    cb.onchange = () => {
      const k = cb.dataset.graphStat;
      if (cb.checked) activeSet.add(k);
      else activeSet.delete(k);
      renderStatGraphs();
    };
  });

  if ($("statGraphsArea")) {
    if (!activeSet.size) {
      $("statGraphsArea").innerHTML = "";
    } else {
      const cards = statCols
        .filter(([key]) => activeSet.has(key))
        .map(([key, label]) => {
          const { snaps, allSeries } = getPlayerSeriesList(key, isBat);
          return {
            key,
            allSeries,
            html: buildMultiPlayerSvg(label, key, snaps, allSeries, disabledSet, { isModal: false })
          };
        });

      $("statGraphsArea").innerHTML = cards.map(c => c.html).join("");

      cards.forEach(c => {
        const cardEl = $("statGraphsArea").querySelector(`.graph-card[data-stat-key="${CSS.escape(c.key)}"]`);
        if (cardEl) bindGraphPlayerToggles(cardEl, c.allSeries);
      });

      document.querySelectorAll("[data-expand-stat]").forEach(btn => {
        btn.onclick = () => openExpandedGraph(btn.dataset.expandStat);
      });
    }
  }

  if (expandedGraphStat && !expandedGraphStat.startsWith("FINISHES_")) {
    const colEntry = statCols.find(([k]) => k === expandedGraphStat);
    if (!colEntry) {
      closeExpandedGraph();
    } else {
      const [key, label] = colEntry;
      const { snaps, allSeries } = getPlayerSeriesList(key, isBat);
      if ($("graphModalBox")) {
        $("graphModalBox").innerHTML = buildMultiPlayerSvg(label, key, snaps, allSeries, disabledSet, { isModal: true });
        bindGraphPlayerToggles($("graphModalBox"), allSeries);
        const closeBtn = $("closeExpandedGraphBtn");
        if (closeBtn) closeBtn.onclick = closeExpandedGraph;
      }
    }
  }

  bindGraphDotEvents();
}

function renderDashboard() {
  const isFinishes = activeRole === "RankedFinishes";
  const tableEl = $("dashboardTable");
  if ($("playerGraphsSection")) $("playerGraphsSection").classList.toggle("hidden", isFinishes);
  if (tableEl) tableEl.classList.toggle("sheet-mode", isFinishes);

  syncFinishesAboveTable(isFinishes, tableEl);

  if (isFinishes) {
    renderRankedFinishesDashboard();
    return;
  }

  if ($("teamRecordBar")) $("teamRecordBar").classList.remove("hidden");
  if ($("finishEditorPanel")) $("finishEditorPanel").classList.add("hidden");
  $("dashboardSubtitle").textContent = "Click column headings to sort. Select a player name for weekly & season stats, or View Card for card details.";

  const snap = archive.snapshots.find(s => s.date === activeDate) || archive.snapshots[0];
  if (!snap) return;

  const isBat = activeRole === "Batter";
  const cols = isBat ? BATTER_COLS : PITCHER_COLS;
  const rawRows = isBat ? snap.batters : snap.pitchers;
  const filter = $("dashboardSearch").value.trim().toLowerCase();

  $("dashboardTitleRole").textContent = isBat ? "LINEUP" : "PITCHING";
  $("rosterCount").textContent = fmt(rawRows.length);
  $("rosterLabel").textContent = isBat ? "BATTERS" : "PITCHERS";
  $("snapshotDateLabel").textContent = `${snap.date} • ${snap.seasonLabel.toUpperCase()}`;

  const tr = isBat ? snap.batterTeam : snap.pitcherTeam;
  if (tr) {
    $("teamRecordBar").innerHTML = isBat
      ? `<span>TEAM RECORD (${snap.date})</span><b>${tr.AVG} AVG</b><b>${tr.OBP} OBP</b><b>${tr.SLG} SLG</b><b>${tr.OPS} OPS</b><b>${fmt(tr.SO)} SO</b><b>${fmt(tr.BB)} BB</b><b>${tr.HR === "N/A" ? "N/A" : tr.HR + "%"} HR%</b>`
      : `<span>TEAM RECORD (${snap.date})</span><b>${tr.IP} IP</b><b>${fmt(tr.G)} G</b><b>${fmt(tr.W)}-${fmt(tr.L)} W-L</b><b>${tr.ERA} ERA</b><b>${tr.WHIP} WHIP</b><b>${fmt(tr.SV)} SV</b><b>${fmt(tr.HLD)} HLD</b>`;
  } else {
    $("teamRecordBar").innerHTML = "";
  }

  $("dashboardHead").innerHTML = `<tr>${cols.map(([k, label]) =>
    `<th class="sortable ${sortKey === k ? "sorted" : ""}" data-sort="${k}">${label} <span class="sort-mark">${sortKey === k ? (sortDir === 1 ? "▲" : "▼") : "↕"}</span></th>`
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
      ? `<td>${r.AVG}</td><td>${r.OBP}</td><td>${r.SLG}</td><td>${r.OPS}</td><td>${fmt(r.SO)}</td><td>${fmt(r.BB)}</td><td>${r.BBK}</td><td>${r.HR === "N/A" ? "N/A" : r.HR + "%"}</td>`
      : `<td>${r.IP}</td><td>${fmt(r.G)}</td><td>${fmt(r.W)}</td><td>${fmt(r.L)}</td><td>${r.ERA}</td><td>${r.WHIP}</td><td>${fmt(r.SV)}</td><td>${fmt(r.HLD)}</td>`;
    return `<tr>
      <td class="rank">${r.rank ?? "—"}</td>
      <td><button class="player-name" data-open-stats="${esc(playerId)}">${esc(r.name)}</button></td>
      ${cells}
      <td><button class="open-card" data-open-card="${esc(playerId)}">VIEW CARD ↗</button></td>
    </tr>`;
  }).join("");

  document.querySelectorAll("[data-open-stats]").forEach(b => b.onclick = () => openStats(b.dataset.openStats));
  document.querySelectorAll("[data-open-card]").forEach(b => b.onclick = () => openCard(b.dataset.openCard));

  renderStatGraphs();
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
  if (!p) return;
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
        <div class="detail-meta">${esc(currentSeasonTitle)} • RANK #${activeRow?.rank ?? "—"} • ${fmt(filteredWeeks.length)} WEEKS</div>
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
          <h3>WEEK-BY-WEEK LOG (${fmt(filteredWeeks.length)} WEEKS)</h3>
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
                  ? `<td>${w.AVG}</td><td>${w.OBP}</td><td>${w.SLG}</td><td>${w.OPS}</td><td>${fmt(w.SO)}</td><td>${fmt(w.BB)}</td><td>${w.BBK}</td><td>${w.HR === "N/A" ? "N/A" : w.HR + "%"}</td>`
                  : `<td>${w.IP}</td><td>${fmt(w.G)}</td><td>${fmt(w.W)}</td><td>${fmt(w.L)}</td><td>${w.ERA}</td><td>${w.WHIP}</td><td>${fmt(w.SV)}</td><td>${fmt(w.HLD)}</td>`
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

if ($("registrySearch")) $("registrySearch").addEventListener("input", e => renderRegistry(e.target.value));
if ($("positionFilter")) $("positionFilter").onchange = () => renderRegistry($("registrySearch").value);
if ($("cardFilter")) $("cardFilter").onchange = () => renderRegistry($("registrySearch").value);
if ($("statsBack")) $("statsBack").onclick = () => showPage("dashboardPage");
if ($("cardBack")) $("cardBack").onclick = () => showPage("dashboardPage");

function parseDelimitedFinishes(text) {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if (!lines.length) return [];
  const delim = lines[0].includes("\t") ? "\t" : ",";
  const headers = lines[0].split(delim).map(h => h.trim().toLowerCase().replace(/\s+/g, " "));
  const hasFinishCols = headers.some(h => h.includes("power ranking") || h.includes("tier") || h === "pts");
  if (!hasFinishCols) return [];

  const idxOf = (...names) => headers.findIndex(h => names.includes(h));
  const iDate = idxOf("date");
  const iPR = idxOf("power ranking", "powerranking", "pr");
  const iTier = idxOf("tier");
  const iPoints = idxOf("points");
  const iRank = idxOf("rank");
  const iWeek = idxOf("week");
  const iPts = idxOf("pts");
  const iSeason = idxOf("season");

  const numOrEmpty = v => (v == null || v === "" || isNaN(Number(v)) ? "" : Number(v));

  return lines.slice(1).map((line, i) => {
    const cols = line.split(delim).map(c => c.trim().replace(/^"|"$/g, ""));
    return {
      _id: Date.now() + i,
      date: iDate >= 0 ? cols[iDate] || "" : "",
      powerRanking: iPR >= 0 ? numOrEmpty(cols[iPR].replace(/,/g, "")) : "",
      tier: iTier >= 0 ? cols[iTier] || "" : "",
      points: iPoints >= 0 ? numOrEmpty(cols[iPoints].replace(/,/g, "")) : "",
      rank: iRank >= 0 ? numOrEmpty(cols[iRank].replace(/,/g, "")) : "",
      week: iWeek >= 0 ? numOrEmpty(cols[iWeek]) : "",
      pts: iPts >= 0 ? numOrEmpty(cols[iPts].replace(/,/g, "")) : "",
      season: iSeason >= 0 ? cols[iSeason] || "" : ""
    };
  }).filter(r => r.date || r.tier || r.week !== "");
}

function syncAfterArchiveUpdate() {
  archive = window.playerArchive;
  if (activeRole !== "RankedFinishes") {
    activeSeason = archive.seasons[0]?.id || "ALL";
    activeDate = archive.snapshots[0]?.date || "";
  }
  if (activePlayer) {
    activePlayer = archive.players.find(p => p.id === activePlayer.id) || null;
  }
  renderDashboardControls();
  renderDashboard();
  renderRegistry($("registrySearch")?.value || "");
}

if ($("statsFileInput")) {
  $("statsFileInput").addEventListener("change", async e => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    let batText = "", pitText = "", importedFinishes = [];
    for (const f of files) {
      const txt = await f.text();
      const finishRows = parseDelimitedFinishes(txt);
      if (finishRows.length) {
        importedFinishes.push(...finishRows);
        continue;
      }
      if (/pitcher/i.test(f.name) || /\bIP\b.*\bERA\b/i.test(txt)) pitText += "\n" + txt;
      else batText += "\n" + txt;
    }

    if (importedFinishes.length) {
      rankedFinishes = importedFinishes;
      saveRankedFinishes();
      activeRole = "RankedFinishes";
      activeSeason = "ALL";
      applyDefaultSortForRole("RankedFinishes");
      renderDashboardControls();
      renderDashboard();
    }

    if (batText.trim() || pitText.trim()) {
      const parsed = parseStatsArchive({ battersText: batText, pitchersText: pitText });
      if (parsed.snapshots.length) {
        window.playerArchive = parsed;
        syncAfterArchiveUpdate();
      }
    }
  });
}

renderDashboardControls();
renderDashboard();
renderRegistry();

if (typeof window.loadAllStatsFiles === "function") {
  window.loadAllStatsFiles().then(loaded => {
    if (loaded) {
      syncAfterArchiveUpdate();
    }
  });
}