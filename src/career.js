import {
  getLegendById, getRealRoster, hasRealRoster, ROSTER_SEASON, ROSTER_SNAPSHOT
} from './playerData.js';

export const CAREER_SCHEMA_VERSION = 3;

export const FORMATION_PRESETS = {
  '4-3-3': { DEF: 4, MID: 3, FWD: 3 },
  '4-4-2': { DEF: 4, MID: 4, FWD: 2 },
  '3-5-2': { DEF: 3, MID: 5, FWD: 2 },
  '5-3-2': { DEF: 5, MID: 3, FWD: 2 }
};

export const TRAINING_INTENSITIES = {
  recovery: { label: 'Recuperación', fitness: 3, development: -0.08, injury: -0.035 },
  balanced: { label: 'Equilibrada', fitness: 0, development: 0, injury: 0 },
  intense: { label: 'Intensa', fitness: -3, development: 0.12, injury: 0.045 }
};

export const TRAINING_FOCUSES = {
  balanced: { label: 'Equilibrado', atk: 0, def: 0 },
  attack: { label: 'Ataque', atk: 1.5, def: -0.5 },
  defense: { label: 'Defensa', atk: -0.5, def: 1.5 },
  fitness: { label: 'Físico', atk: 0.4, def: 0.4 }
};

const FIRST_NAMES = [
  'Luis', 'Mateo', 'Santiago', 'Diego', 'Gael', 'Emiliano', 'Sebastian', 'Leonardo',
  'Thiago', 'Nicolas', 'Javier', 'Rafael', 'Bruno', 'Adrian', 'Hector', 'Dario',
  'Marco', 'Alexis', 'Cristian', 'Fernando', 'Ivan', 'Julian', 'Martin', 'Tomas'
];

const LAST_NAMES = [
  'Garcia', 'Martinez', 'Rodriguez', 'Lopez', 'Hernandez', 'Gonzalez', 'Perez', 'Sanchez',
  'Ramirez', 'Torres', 'Flores', 'Rivera', 'Vargas', 'Silva', 'Romero', 'Navarro',
  'Mendoza', 'Castro', 'Rojas', 'Ortega', 'Medina', 'Cruz', 'Reyes', 'Morales'
];

const SQUAD_ROLES = [
  ['POR', 'GK'], ['POR', 'GK'],
  ['LD', 'DEF'], ['DFC', 'DEF'], ['DFC', 'DEF'], ['LI', 'DEF'], ['DFC', 'DEF'], ['CAD', 'DEF'], ['CAI', 'DEF'],
  ['MCD', 'MID'], ['MC', 'MID'], ['MC', 'MID'], ['MCO', 'MID'], ['MD', 'MID'], ['MI', 'MID'], ['MCD', 'MID'],
  ['ED', 'FWD'], ['EI', 'FWD'], ['DC', 'FWD'], ['DC', 'FWD'], ['SD', 'FWD'], ['DC', 'FWD']
];

const DIVISION_FINANCES = {
  Premier: { transfer: 42_000_000, balance: 74_000_000, wage: 4_800_000 },
  America: { transfer: 12_000_000, balance: 24_000_000, wage: 620_000 },
  Ascenso: { transfer: 2_400_000, balance: 5_500_000, wage: 90_000 }
};

export const FACILITY_INFO = {
  training: { label: 'Centro de entrenamiento', baseCost: 6_000_000, benefit: 'Acelera el desarrollo y la recuperación.' },
  youth: { label: 'Cantera', baseCost: 5_000_000, benefit: 'Produce juveniles con mayor potencial.' },
  scouting: { label: 'Red de ojeadores', baseCost: 4_000_000, benefit: 'Descubre más opciones en el mercado.' },
  stadium: { label: 'Estadio', baseCost: 8_000_000, benefit: 'Aumenta los ingresos por cada partido.' }
};

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const roundMoney = (value) => Math.round(value / 10_000) * 10_000;
const roundWage = (value) => Math.round(value / 1_000) * 1_000;
const teamRating = (team) => ((team?.atk || 65) + (team?.def || 65)) / 2;

function hashString(value) {
  let hash = 2166136261;
  for (let index = 0; index < String(value).length; index += 1) {
    hash ^= String(value).charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function randomFromSeed(seed) {
  let value = seed >>> 0;
  return () => {
    value += 0x6D2B79F5;
    let next = value;
    next = Math.imul(next ^ (next >>> 15), next | 1);
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61);
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(items, random) {
  return items[Math.floor(random() * items.length)];
}

function playerValue(overall, age, potential) {
  const quality = Math.pow(Math.max(1, overall - 48), 2.25) * 5_100;
  const ageFactor = age <= 22 ? 1.28 : age <= 27 ? 1.12 : age <= 30 ? 0.9 : age <= 33 ? 0.62 : 0.38;
  const potentialFactor = 1 + Math.max(0, potential - overall) * 0.055;
  return roundMoney(clamp(quality * ageFactor * potentialFactor, 80_000, 180_000_000));
}

function playerWage(overall, division) {
  const base = division === 'Premier' ? 700 : division === 'America' ? 140 : 55;
  const exponent = division === 'Premier' ? 1.52 : division === 'America' ? 1.5 : 1.4;
  const maximum = division === 'Premier' ? 520_000 : division === 'America' ? 140_000 : 32_000;
  return roundWage(clamp(base * Math.pow(Math.max(1, overall - 45), exponent), 2_000, maximum));
}

function makePlayer(team, division, role, line, index, salt = '') {
  const random = randomFromSeed(hashString(`${team.code}-${role}-${index}-${salt}`));
  const base = teamRating(team);
  const ageRoll = random();
  const age = ageRoll < 0.16
    ? 17 + Math.floor(random() * 4)
    : ageRoll > 0.84
      ? 30 + Math.floor(random() * 6)
      : 21 + Math.floor(random() * 9);
  const depthPenalty = index > 15 ? 2 + Math.floor(random() * 4) : 0;
  const overall = clamp(Math.round(base + (random() - 0.46) * 10 - depthPenalty), 52, 96);
  const potentialRoom = age <= 20 ? 7 + Math.floor(random() * 9) : age <= 24 ? 3 + Math.floor(random() * 7) : Math.floor(random() * 3);
  const potential = clamp(overall + potentialRoom, overall, 97);
  const name = `${pick(FIRST_NAMES, random)} ${pick(LAST_NAMES, random)}`;
  return {
    id: `${team.code}-${hashString(`${name}-${role}-${index}-${salt}`).toString(36)}`,
    name,
    number: index + 1,
    role,
    line,
    age,
    overall,
    potential,
    value: playerValue(overall, age, potential),
    wage: playerWage(overall, division),
    contractYears: 1 + Math.floor(random() * 5),
    morale: 68 + Math.floor(random() * 24),
    fitness: 90 + Math.floor(random() * 11),
    form: 0,
    appearances: 0,
    goals: 0,
    assists: 0,
    cleanSheets: 0,
    injuryWeeks: 0,
    trainingFocus: line === 'GK' || line === 'DEF' ? 'defense' : line === 'FWD' ? 'attack' : 'balanced',
    joinedSeason: 1,
    clubName: team.name,
    clubCode: team.code,
    listed: false
  };
}

function makeRosterPlayer(team, division, rosterPlayer, index, salt = '') {
  const player = makePlayer(team, division, rosterPlayer.role, rosterPlayer.line, index, salt);
  const identitySeed = hashString(`${team.code}-${rosterPlayer.name}`);
  const depthBonus = [3, 1, 0, -1, -2, -3, -4, -5][rosterPlayer.depthIndex] ?? -5;
  const lineBonus = rosterPlayer.line === 'FWD' ? 1 : rosterPlayer.line === 'GK' ? 0 : 0.5;
  player.id = `${team.code}-real-${identitySeed.toString(36)}`;
  player.name = rosterPlayer.name;
  player.age = rosterPlayer.age ?? 18 + (identitySeed % 18);
  player.overall = rosterPlayer.overall ?? clamp(
    Math.round(teamRating(team) + depthBonus + lineBonus + (identitySeed % 3) - 1),
    division === 'Premier' ? 68 : 60,
    94
  );
  const potentialRoom = player.age <= 20 ? 7 : player.age <= 23 ? 4 : player.age <= 25 ? 2 : 0;
  player.potential = clamp(player.overall + potentialRoom + (identitySeed % 2), player.overall, 96);
  player.value = playerValue(player.overall, player.age, player.potential);
  player.wage = playerWage(player.overall, division);
  player.contractYears = 2 + (identitySeed % 4);
  player.realPlayer = true;
  player.rosterSeason = ROSTER_SEASON;
  player.rosterSnapshot = ROSTER_SNAPSHOT;
  return player;
}

export function generateSquad(team, division, salt = 'season-1') {
  const realRoster = getRealRoster(team.code);
  if (realRoster?.length) {
    return realRoster.map((player, index) => makeRosterPlayer(team, division, player, index, salt));
  }
  return SQUAD_ROLES.map(([role, line], index) => makePlayer(team, division, role, line, index, salt));
}

function calculateClubReputation(team, division) {
  const divisionBase = division === 'Premier' ? 62 : division === 'America' ? 46 : 27;
  return clamp(Math.round(divisionBase + (teamRating(team) - 65) * 0.9), 20, 96);
}

function getFinanceBase(division) {
  return DIVISION_FINANCES[division] || DIVISION_FINANCES.Ascenso;
}

function calculateWageBudget(division, reputation) {
  const base = getFinanceBase(division);
  return roundMoney(base.wage * (0.9 + reputation / 120));
}

function createFinances(team, division, reputation) {
  const base = getFinanceBase(division);
  const strengthFactor = clamp((teamRating(team) - 62) / 30, 0, 1);
  return {
    balance: roundMoney(base.balance * (0.72 + strengthFactor * 0.75)),
    transferBudget: roundMoney(base.transfer * (0.7 + strengthFactor * 0.9)),
    wageBudget: calculateWageBudget(division, reputation),
    seasonIncome: 0,
    seasonExpenses: 0,
    transactions: []
  };
}

function objectiveFor(team, division, reputation, season) {
  const ratingValue = teamRating(team);
  const targetPosition = division === 'Premier'
    ? ratingValue >= 89 ? 3 : ratingValue >= 84 ? 6 : 10
    : division === 'America'
      ? ratingValue >= 83 ? 2 : ratingValue >= 78 ? 6 : 10
      : ratingValue >= 69 ? 2 : ratingValue >= 66 ? 6 : 10;
  return [
    {
      id: `league-${season}`,
      type: 'position',
      label: `Terminar entre los primeros ${targetPosition}`,
      target: targetPosition,
      progress: null,
      reward: roundMoney(450_000 + reputation * 38_000),
      status: 'active'
    },
    {
      id: `finance-${season}`,
      type: 'finance',
      label: 'Cerrar la temporada sin números rojos',
      target: 0,
      progress: null,
      reward: roundMoney(260_000 + reputation * 22_000),
      status: 'active'
    },
    {
      id: `youth-${season}`,
      type: 'youth',
      label: 'Dar minutos a un futbolista Sub-21',
      target: 5,
      progress: 0,
      reward: roundMoney(180_000 + reputation * 18_000),
      status: 'active'
    }
  ];
}

function marketCandidate(team, division, season, index) {
  const roles = SQUAD_ROLES[index % SQUAD_ROLES.length];
  const player = makePlayer(team, division, roles[0], roles[1], index, `market-${season}`);
  const random = randomFromSeed(hashString(`${player.id}-${season}-price`));
  return {
    ...player,
    listed: true,
    askingPrice: roundMoney(player.value * (0.94 + random() * 0.32))
  };
}

function realMarketCandidate(team, season, scoutingLevel) {
  const rosterData = getRealRoster(team.code);
  if (!rosterData?.length) return null;
  const random = randomFromSeed(hashString(`${team.code}-${season}-${scoutingLevel}-real-market`));
  const playerIndex = Math.floor(random() * rosterData.length);
  const player = makeRosterPlayer(team, team.division, rosterData[playerIndex], playerIndex, `market-${season}`);
  return {
    ...player,
    listed: true,
    askingPrice: roundMoney(player.value * (0.97 + random() * 0.28))
  };
}

export function generateTransferMarket(allTeams, currentTeamName, season, scoutingLevel = 1) {
  const candidates = allTeams
    .filter((team) => team.name !== currentTeamName)
    .map((team, index) => (
      hasRealRoster(team.code)
        ? realMarketCandidate(team, season, scoutingLevel)
        : marketCandidate(team, team.division, season, index + scoutingLevel * 17)
    ))
    .filter(Boolean);
  const size = 18 + scoutingLevel * 6;
  return candidates
    .sort((a, b) => {
      const scoreA = a.overall + (hashString(`${a.id}-${season}`) % 18);
      const scoreB = b.overall + (hashString(`${b.id}-${season}`) % 18);
      return scoreB - scoreA || a.askingPrice - b.askingPrice;
    })
    .slice(0, size);
}

function makeAcademyProspect(team, division, season, youthLevel, index) {
  const [role, line] = SQUAD_ROLES[(index * 5 + season) % SQUAD_ROLES.length];
  const player = makePlayer(team, division, role, line, 40 + index, `academy-${season}-${youthLevel}`);
  const random = randomFromSeed(hashString(`${team.code}-academy-${season}-${index}`));
  player.id = `academy-${team.code}-${season}-${index}`;
  player.age = 15 + Math.floor(random() * 4);
  player.overall = clamp(Math.round(teamRating(team) - 19 + youthLevel * 2 + random() * 8), 45, 78);
  player.potential = clamp(player.overall + 9 + youthLevel * 2 + Math.floor(random() * 8), player.overall + 4, 97);
  player.value = playerValue(player.overall, player.age, player.potential);
  player.wage = playerWage(player.overall, division);
  player.contractYears = 0;
  player.joinedSeason = season;
  player.academySeasons = 0;
  player.clubName = `${team.name} Sub-20`;
  return player;
}

export function generateAcademy(team, division, season, youthLevel = 1, existing = []) {
  const arrivals = 3 + Math.floor(youthLevel / 2);
  const prospects = Array.from({ length: arrivals }, (_, index) => (
    makeAcademyProspect(team, division, season, youthLevel, index)
  ));
  return [...existing, ...prospects]
    .sort((a, b) => b.potential - a.potential || b.overall - a.overall)
    .slice(0, 10);
}

export function generateFreeAgents(allTeams, currentTeamName, season, scoutingLevel = 1) {
  const size = 6 + scoutingLevel * 2;
  return allTeams
    .filter((team) => team.name !== currentTeamName)
    .map((team, index) => {
      const player = marketCandidate(team, team.division, season, index + 71);
      const random = randomFromSeed(hashString(`${player.id}-free-agent`));
      return {
        ...player,
        id: `free-${season}-${player.id}`,
        clubName: 'Agente libre',
        askingPrice: 0,
        signingBonus: roundMoney(player.wage * (10 + random() * 12)),
        contractYears: 2 + Math.floor(random() * 3)
      };
    })
    .sort((a, b) => b.overall - a.overall)
    .slice(0, size);
}

function effectivePlayerRating(player) {
  return player.overall
    + player.form * 0.45
    + (player.fitness - 90) / 16
    + (player.morale - 75) / 28;
}

export function getSquadSummary(squad = [], tactics = {}) {
  const available = squad.filter((player) => player.injuryWeeks <= 0);
  const formation = FORMATION_PRESETS[tactics.formation] || FORMATION_PRESETS['4-3-3'];
  const byLine = (line, count) => available
    .filter((player) => player.line === line)
    .sort((a, b) => effectivePlayerRating(b) - effectivePlayerRating(a))
    .slice(0, count);
  const manualIds = Array.isArray(tactics.startingIds) ? tactics.startingIds.slice(0, 11) : [];
  const eleven = manualIds
    .map((id) => available.find((player) => player.id === id))
    .filter(Boolean);
  [['GK', 1], ['DEF', formation.DEF], ['MID', formation.MID], ['FWD', formation.FWD]].forEach(([line, count]) => {
    const missing = Math.min(
      Math.max(0, count - eleven.filter((player) => player.line === line).length),
      Math.max(0, 11 - eleven.length)
    );
    byLine(line, count)
      .filter((player) => !eleven.some((starter) => starter.id === player.id))
      .slice(0, missing)
      .forEach((player) => eleven.push(player));
  });
  if (eleven.length < 11) {
    available
      .filter((player) => !eleven.some((starter) => starter.id === player.id))
      .sort((a, b) => b.overall - a.overall)
      .slice(0, 11 - eleven.length)
      .forEach((player) => eleven.push(player));
  }
  const average = (items, fallback = 60) => items.length
    ? items.reduce((sum, player) => sum + effectivePlayerRating(player), 0) / items.length
    : fallback;
  const attackPlayers = eleven.filter((player) => ['MID', 'FWD'].includes(player.line));
  const defensePlayers = eleven.filter((player) => ['GK', 'DEF', 'MID'].includes(player.line));
  return {
    squadSize: squad.length,
    wageTotal: squad.reduce((sum, player) => sum + player.wage, 0),
    overall: Math.round(average(eleven)),
    attack: Math.round(average(attackPlayers)),
    defense: Math.round(average(defensePlayers)),
    averageAge: squad.length ? Number((squad.reduce((sum, player) => sum + player.age, 0) / squad.length).toFixed(1)) : 0,
    injured: squad.filter((player) => player.injuryWeeks > 0).length,
    startingIds: eleven.map((player) => player.id),
    manualStarters: manualIds.length,
    unavailableStarters: manualIds.filter((id) => !available.some((player) => player.id === id)).length
  };
}

export function createCareerState({ team, division, season = 1, allTeams = [] }) {
  const reputation = calculateClubReputation(team, division);
  const squad = generateSquad(team, division, `season-${season}`);
  return {
    schemaVersion: CAREER_SCHEMA_VERSION,
    club: {
      teamName: team.name,
      teamCode: team.code,
      division,
      reputation,
      facilities: { training: 1, youth: 1, scouting: 1, stadium: 1 }
    },
    tactics: {
      formation: '4-3-3',
      mentality: 'balanced',
      pressing: 'medium',
      trainingIntensity: 'balanced',
      trainingFocus: 'balanced',
      startingIds: []
    },
    manager: {
      reputation: 25,
      boardConfidence: 72,
      contractYears: 2,
      seasons: 0,
      titles: 0,
      promotions: 0,
      matches: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      jobOffers: [],
      achievements: []
    },
    legends: {
      points: 50,
      unlockedIds: [],
      activeIds: []
    },
    rosterInfo: {
      season: hasRealRoster(team.code) ? ROSTER_SEASON : 'Generada',
      snapshot: hasRealRoster(team.code) ? ROSTER_SNAPSHOT : null,
      source: hasRealRoster(team.code) ? 'real' : 'generated'
    },
    squad,
    finances: createFinances(team, division, reputation),
    objectives: objectiveFor(team, division, reputation, season),
    transferMarket: generateTransferMarket(allTeams, team.name, season, 1),
    freeAgents: generateFreeAgents(allTeams, team.name, season, 1),
    academy: generateAcademy(team, division, season, 1),
    seasonHistory: [],
    season,
    completedSeason: null,
    pendingClubChange: null,
    news: [{ id: `welcome-${season}`, season, text: `La directiva de ${team.name} te da la bienvenida. Comienza una nueva era.` }]
  };
}

export function ensureCareerState(career, context) {
  if (!career || !career.schemaVersion) return createCareerState(context);
  const shouldRefreshUnplayedRoster = career.schemaVersion < 3
    && (career.manager?.matches || 0) === 0
    && !(career.seasonHistory || []).length
    && context.team
    && hasRealRoster(context.team.code);
  const migratedSquad = shouldRefreshUnplayedRoster
    ? generateSquad(context.team, career.club?.division || context.division, `season-${career.season || context.season || 1}`)
    : (Array.isArray(career.squad) ? career.squad : []);
  return {
    ...career,
    schemaVersion: CAREER_SCHEMA_VERSION,
    club: {
      ...career.club,
      facilities: { training: 1, youth: 1, scouting: 1, stadium: 1, ...(career.club?.facilities || {}) }
    },
    tactics: {
      formation: '4-3-3', mentality: 'balanced', pressing: 'medium',
      trainingIntensity: 'balanced', trainingFocus: 'balanced', startingIds: [],
      ...(career.tactics || {})
    },
    manager: {
      matches: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0,
      jobOffers: [], achievements: [], ...career.manager
    },
    legends: {
      points: 50,
      unlockedIds: [],
      activeIds: [],
      ...(career.legends || {})
    },
    rosterInfo: career.rosterInfo || {
      season: shouldRefreshUnplayedRoster ? ROSTER_SEASON : 'Carrera existente',
      snapshot: shouldRefreshUnplayedRoster ? ROSTER_SNAPSHOT : null,
      source: shouldRefreshUnplayedRoster ? 'real' : 'career'
    },
    squad: migratedSquad.map((player) => ({
      trainingFocus: 'balanced', joinedSeason: career.season || context.season || 1, ...player
    })),
    objectives: Array.isArray(career.objectives) ? career.objectives : [],
    transferMarket: Array.isArray(career.transferMarket) ? career.transferMarket : [],
    freeAgents: Array.isArray(career.freeAgents) ? career.freeAgents : generateFreeAgents(
      context.allTeams || [], career.club?.teamName || context.team?.name, career.season || context.season || 1,
      career.club?.facilities?.scouting || 1
    ),
    academy: Array.isArray(career.academy) ? career.academy : generateAcademy(
      context.team, career.club?.division || context.division, career.season || context.season || 1,
      career.club?.facilities?.youth || 1
    ),
    seasonHistory: Array.isArray(career.seasonHistory) ? career.seasonHistory : [],
    news: Array.isArray(career.news) ? career.news : []
  };
}

export function getCareerMatchBoost(career, baseTeam) {
  if (!career?.squad?.length || !baseTeam) return { atk: 0, def: 0 };
  const summary = getSquadSummary(career.squad, career.tactics);
  const trainingBoost = Math.max(0, (career.club.facilities.training || 1) - 1) * 0.6;
  const mentalityAttack = career.tactics?.mentality === 'attacking' ? 2 : career.tactics?.mentality === 'defensive' ? -2 : 0;
  const mentalityDefense = career.tactics?.mentality === 'defensive' ? 2 : career.tactics?.mentality === 'attacking' ? -2 : 0;
  const pressingAttack = career.tactics?.pressing === 'high' ? 1 : career.tactics?.pressing === 'low' ? -1 : 0;
  const pressingDefense = career.tactics?.pressing === 'high' ? -1 : career.tactics?.pressing === 'low' ? 1 : 0;
  const trainingFocus = TRAINING_FOCUSES[career.tactics?.trainingFocus] || TRAINING_FOCUSES.balanced;
  return {
    atk: Math.round((summary.attack - baseTeam.atk) * 0.65 + trainingBoost + mentalityAttack + pressingAttack + trainingFocus.atk),
    def: Math.round((summary.defense - baseTeam.def) * 0.65 + trainingBoost + mentalityDefense + pressingDefense + trainingFocus.def)
  };
}

export function updateCareerTactics(career, changes) {
  if (!career) return { career, error: 'No hay una carrera activa.' };
  const next = structuredClone(career);
  const tactics = { ...next.tactics, ...changes };
  if (!FORMATION_PRESETS[tactics.formation]) return { career, error: 'La formación seleccionada no es válida.' };
  if (!['defensive', 'balanced', 'attacking'].includes(tactics.mentality)) return { career, error: 'La mentalidad seleccionada no es válida.' };
  if (!['low', 'medium', 'high'].includes(tactics.pressing)) return { career, error: 'El nivel de presión no es válido.' };
  if (!TRAINING_INTENSITIES[tactics.trainingIntensity]) return { career, error: 'La intensidad de entrenamiento no es válida.' };
  if (!TRAINING_FOCUSES[tactics.trainingFocus]) return { career, error: 'El enfoque de entrenamiento no es válido.' };
  if (changes.formation) {
    const limits = { GK: 1, ...FORMATION_PRESETS[tactics.formation] };
    const counts = { GK: 0, DEF: 0, MID: 0, FWD: 0 };
    tactics.startingIds = (tactics.startingIds || []).filter((id) => {
      const player = next.squad.find((candidate) => candidate.id === id);
      if (!player || counts[player.line] >= limits[player.line]) return false;
      counts[player.line] += 1;
      return true;
    });
  }
  next.tactics = tactics;
  return { career: next, error: '' };
}

export function toggleCareerStarter(career, playerId) {
  if (!career) return { career, error: 'No hay una carrera activa.' };
  const next = structuredClone(career);
  const player = next.squad.find((candidate) => candidate.id === playerId);
  if (!player) return { career, error: 'No se encontró al jugador.' };
  if (player.injuryWeeks > 0) return { career, error: 'Un jugador lesionado no puede entrar al XI.' };
  const selected = new Set(next.tactics.startingIds || []);
  if (selected.has(playerId)) selected.delete(playerId);
  else {
    if (selected.size >= 11) return { career, error: 'El XI titular ya tiene 11 jugadores. Retira uno primero.' };
    const formation = FORMATION_PRESETS[next.tactics.formation] || FORMATION_PRESETS['4-3-3'];
    const limit = player.line === 'GK' ? 1 : formation[player.line];
    const sameLine = [...selected]
      .map((id) => next.squad.find((candidate) => candidate.id === id))
      .filter((candidate) => candidate?.line === player.line).length;
    if (sameLine >= limit) return { career, error: `La formación ${next.tactics.formation} ya cubrió las plazas de ${player.line}.` };
    selected.add(playerId);
  }
  next.tactics.startingIds = [...selected];
  return { career: next, error: '' };
}

export function setPlayerTrainingFocus(career, playerId, focus) {
  if (!career) return { career, error: 'No hay una carrera activa.' };
  if (!TRAINING_FOCUSES[focus]) return { career, error: 'El enfoque individual no es válido.' };
  const next = structuredClone(career);
  const player = next.squad.find((candidate) => candidate.id === playerId);
  if (!player) return { career, error: 'No se encontró al jugador.' };
  player.trainingFocus = focus;
  return { career: next, error: '' };
}

function addTransaction(finances, transaction) {
  return {
    ...finances,
    transactions: [transaction, ...(finances.transactions || [])].slice(0, 40)
  };
}

export function processCareerMatch(career, result, season, round) {
  if (!career) return career;
  const next = structuredClone(career);
  const summary = getSquadSummary(next.squad, next.tactics);
  const starters = next.squad.filter((player) => summary.startingIds.includes(player.id));
  const random = randomFromSeed(hashString(`${next.club.teamCode}-${season}-${round}-${result.scoreA}-${result.scoreB}`));
  const pressingCost = next.tactics?.pressing === 'high' ? 4 : next.tactics?.pressing === 'low' ? -2 : 0;
  const training = TRAINING_INTENSITIES[next.tactics?.trainingIntensity] || TRAINING_INTENSITIES.balanced;
  starters.forEach((player) => {
    player.appearances += 1;
    player.fitness = clamp(player.fitness - 5 - pressingCost + training.fitness - Math.floor(random() * 8), 45, 100);
    player.morale = clamp(player.morale + (result.winner === 'p' ? 3 : result.winner === 'draw' ? 0 : -3), 35, 100);
    player.form = clamp(player.form + (result.winner === 'p' ? 1 : result.winner === 'draw' ? 0 : -1), -5, 5);
  });
  const scorers = starters.filter((player) => player.line === 'FWD').concat(starters.filter((player) => player.line === 'MID'));
  for (let goal = 0; goal < result.scoreA; goal += 1) {
    const scorer = scorers[Math.floor(random() * scorers.length)] || starters[0];
    if (scorer) scorer.goals += 1;
    const assister = starters[Math.floor(random() * starters.length)];
    if (assister && assister.id !== scorer?.id && random() > 0.22) assister.assists += 1;
  }
  if (result.scoreB === 0) starters.filter((player) => player.line === 'GK').forEach((player) => { player.cleanSheets += 1; });
  next.squad.forEach((player) => {
    if (!summary.startingIds.includes(player.id)) {
      player.fitness = clamp(player.fitness + 4 + training.fitness, 45, 100);
      if (player.overall >= summary.overall + 2) player.morale = clamp(player.morale - 1, 35, 100);
    }
    if (player.injuryWeeks > 0) player.injuryWeeks -= 1;
  });
  const injuryRisk = clamp(0.075 + training.injury + (next.tactics?.pressing === 'high' ? 0.018 : 0), 0.025, 0.18);
  if (starters.length && random() < injuryRisk) {
    const injured = starters[Math.floor(random() * starters.length)];
    injured.injuryWeeks = 1 + Math.floor(random() * 5);
    next.news.unshift({ id: `injury-${season}-${round}-${injured.id}`, season, text: `${injured.name} estará fuera ${injured.injuryWeeks} jornada(s) por lesión.` });
  }
  const stadiumLevel = next.club.facilities.stadium || 1;
  const gate = roundMoney(80_000 + next.club.reputation * 12_500 + stadiumLevel * 95_000);
  const mediaRights = next.club.division === 'Premier' ? 4_000_000 : next.club.division === 'America' ? 650_000 : 120_000;
  const resultBonus = result.winner === 'p' ? roundMoney(55_000 + next.club.reputation * 3_000) : result.winner === 'draw' ? 28_000 : 12_000;
  const payroll = roundMoney(summary.wageTotal);
  next.finances.balance += gate + mediaRights + resultBonus - payroll;
  next.finances.seasonIncome += gate + mediaRights + resultBonus;
  next.finances.seasonExpenses += payroll;
  next.finances = addTransaction(next.finances, {
    id: `match-${season}-${round}`,
    type: 'match',
    label: `Jornada ${round}: taquilla, TV, primas y nómina`,
    amount: gate + mediaRights + resultBonus - payroll
  });
  const youthObjective = next.objectives.find((objective) => objective.type === 'youth');
  if (youthObjective && starters.some((player) => player.age <= 21)) {
    youthObjective.progress = clamp((youthObjective.progress || 0) + 1, 0, youthObjective.target);
  }
  next.manager.matches = (next.manager.matches || 0) + 1;
  next.manager.wins = (next.manager.wins || 0) + (result.winner === 'p' ? 1 : 0);
  next.manager.draws = (next.manager.draws || 0) + (result.winner === 'draw' ? 1 : 0);
  next.manager.losses = (next.manager.losses || 0) + (result.winner === 'o' ? 1 : 0);
  next.manager.goalsFor = (next.manager.goalsFor || 0) + result.scoreA;
  next.manager.goalsAgainst = (next.manager.goalsAgainst || 0) + result.scoreB;
  next.legends.points = (next.legends.points || 0) + (result.winner === 'p' ? 3 : result.winner === 'draw' ? 1 : 0);
  next.news = next.news.slice(0, 16);
  return next;
}

export function buyPlayer(career, playerId) {
  const next = structuredClone(career);
  const player = next.transferMarket.find((candidate) => candidate.id === playerId);
  if (!player) return { career, error: 'El jugador ya no está disponible.' };
  const summary = getSquadSummary(next.squad);
  if (next.squad.length >= 30) return { career, error: 'La plantilla ya tiene el máximo de 30 jugadores.' };
  if (next.finances.transferBudget < player.askingPrice || next.finances.balance < player.askingPrice) {
    return { career, error: 'El presupuesto de transferencias no alcanza.' };
  }
  if (summary.wageTotal + player.wage > next.finances.wageBudget) {
    return { career, error: 'La masa salarial superaría el límite de la directiva.' };
  }
  next.finances.transferBudget -= player.askingPrice;
  next.finances.balance -= player.askingPrice;
  next.finances.seasonExpenses += player.askingPrice;
  next.finances = addTransaction(next.finances, { id: `buy-${player.id}`, type: 'transfer', label: `Fichaje de ${player.name}`, amount: -player.askingPrice });
  next.squad.push({ ...player, clubName: next.club.teamName, clubCode: next.club.teamCode, listed: false, askingPrice: undefined });
  next.transferMarket = next.transferMarket.filter((candidate) => candidate.id !== playerId);
  next.news.unshift({ id: `news-buy-${player.id}`, season: next.season, text: `${player.name} firma por ${next.club.teamName}.` });
  return { career: next, error: '' };
}

export function signFreeAgent(career, playerId) {
  const next = structuredClone(career);
  const player = next.freeAgents.find((candidate) => candidate.id === playerId);
  if (!player) return { career, error: 'El agente libre ya no está disponible.' };
  const summary = getSquadSummary(next.squad, next.tactics);
  if (next.squad.length >= 30) return { career, error: 'La plantilla ya tiene el máximo de 30 jugadores.' };
  if (next.finances.balance < player.signingBonus) return { career, error: 'No hay saldo suficiente para la prima de fichaje.' };
  if (summary.wageTotal + player.wage > next.finances.wageBudget) return { career, error: 'La masa salarial superaría el límite.' };
  next.finances.balance -= player.signingBonus;
  next.finances.seasonExpenses += player.signingBonus;
  next.finances = addTransaction(next.finances, {
    id: `free-signing-${player.id}`,
    type: 'contract',
    label: `Prima por agente libre: ${player.name}`,
    amount: -player.signingBonus
  });
  next.squad.push({
    ...player,
    id: player.id.replace(/^free-\d+-/, ''),
    clubName: next.club.teamName,
    clubCode: next.club.teamCode,
    listed: false,
    signingBonus: undefined,
    askingPrice: undefined,
    joinedSeason: next.season
  });
  next.freeAgents = next.freeAgents.filter((candidate) => candidate.id !== playerId);
  next.news.unshift({ id: `news-free-${player.id}`, season: next.season, text: `${player.name} llega como agente libre.` });
  return { career: next, error: '' };
}

export function promoteAcademyPlayer(career, playerId) {
  const next = structuredClone(career);
  const player = next.academy.find((candidate) => candidate.id === playerId);
  if (!player) return { career, error: 'No se encontró al juvenil.' };
  const summary = getSquadSummary(next.squad, next.tactics);
  const signingBonus = roundMoney(player.wage * 4);
  if (next.squad.length >= 30) return { career, error: 'La plantilla profesional ya tiene 30 jugadores.' };
  if (summary.wageTotal + player.wage > next.finances.wageBudget) return { career, error: 'No hay espacio en la masa salarial.' };
  if (next.finances.balance < signingBonus) return { career, error: 'No hay saldo para registrar el contrato profesional.' };
  next.finances.balance -= signingBonus;
  next.finances.seasonExpenses += signingBonus;
  next.finances = addTransaction(next.finances, {
    id: `academy-promotion-${player.id}`,
    type: 'academy',
    label: `Contrato profesional de ${player.name}`,
    amount: -signingBonus
  });
  next.squad.push({
    ...player,
    contractYears: 3,
    clubName: next.club.teamName,
    clubCode: next.club.teamCode,
    joinedSeason: next.season
  });
  next.academy = next.academy.filter((candidate) => candidate.id !== playerId);
  next.news.unshift({ id: `news-academy-${player.id}`, season: next.season, text: `${player.name} asciende de la cantera al primer equipo.` });
  return { career: next, error: '' };
}

export function releaseAcademyPlayer(career, playerId) {
  const next = structuredClone(career);
  const player = next.academy.find((candidate) => candidate.id === playerId);
  if (!player) return { career, error: 'No se encontró al juvenil.' };
  next.academy = next.academy.filter((candidate) => candidate.id !== playerId);
  next.news.unshift({ id: `news-academy-release-${player.id}`, season: next.season, text: `${player.name} deja la cantera.` });
  return { career: next, error: '' };
}

export function sellPlayer(career, playerId) {
  const next = structuredClone(career);
  const player = next.squad.find((candidate) => candidate.id === playerId);
  if (!player) return { career, error: 'No se encontró al jugador.' };
  if (player.isLegend) return { career, error: 'Las leyendas históricas no son transferibles.' };
  if (next.squad.length <= 18) return { career, error: 'La directiva exige conservar al menos 18 jugadores.' };
  if (player.line === 'GK' && next.squad.filter((candidate) => candidate.line === 'GK').length <= 2) {
    return { career, error: 'Debes conservar al menos dos porteros.' };
  }
  const salePrice = roundMoney(player.value * 0.9);
  next.squad = next.squad.filter((candidate) => candidate.id !== playerId);
  next.finances.balance += salePrice;
  next.finances.transferBudget += salePrice;
  next.finances.seasonIncome += salePrice;
  next.finances = addTransaction(next.finances, { id: `sale-${player.id}`, type: 'transfer', label: `Venta de ${player.name}`, amount: salePrice });
  next.news.unshift({ id: `news-sale-${player.id}`, season: next.season, text: `${player.name} deja el club por una transferencia de ${salePrice}.` });
  return { career: next, error: '' };
}

export function renewPlayer(career, playerId) {
  const next = structuredClone(career);
  const player = next.squad.find((candidate) => candidate.id === playerId);
  if (!player) return { career, error: 'No se encontró al jugador.' };
  if (player.isLegend) return { career, error: 'Las leyendas tienen un contrato histórico permanente.' };
  const signingBonus = roundMoney(player.wage * (7 + player.overall / 18));
  const wageIncrease = roundMoney(player.wage * 0.1);
  const summary = getSquadSummary(next.squad);
  if (next.finances.balance < signingBonus) return { career, error: 'No hay saldo suficiente para la prima de renovación.' };
  if (summary.wageTotal + wageIncrease > next.finances.wageBudget) return { career, error: 'La renovación supera el límite salarial.' };
  next.finances.balance -= signingBonus;
  next.finances.seasonExpenses += signingBonus;
  player.contractYears = 3;
  player.wage += wageIncrease;
  next.finances = addTransaction(next.finances, { id: `renew-${player.id}-${next.season}`, type: 'contract', label: `Renovación de ${player.name}`, amount: -signingBonus });
  return { career: next, error: '' };
}

function makeLegendPlayer(career, legendData) {
  const division = career.club.division;
  return {
    id: legendData.id,
    name: legendData.name,
    number: 90 + legendData.tier,
    role: legendData.role,
    line: legendData.line,
    age: 27,
    overall: legendData.overall,
    potential: legendData.overall,
    value: 0,
    wage: roundWage(playerWage(legendData.overall, division) * 0.55),
    contractYears: 99,
    morale: 92,
    fitness: 100,
    form: 0,
    appearances: 0,
    goals: 0,
    assists: 0,
    cleanSheets: 0,
    injuryWeeks: 0,
    trainingFocus: legendData.line === 'GK' || legendData.line === 'DEF' ? 'defense' : legendData.line === 'FWD' ? 'attack' : 'balanced',
    joinedSeason: career.season,
    clubName: career.club.teamName,
    clubCode: career.club.teamCode,
    listed: false,
    isLegend: true,
    legendTier: legendData.tier
  };
}

export function unlockLegend(career, legendId) {
  if (!career) return { career, error: 'No hay una carrera activa.' };
  const legendData = getLegendById(legendId);
  if (!legendData || legendData.teamCode !== career.club.teamCode) {
    return { career, error: 'Esta leyenda no pertenece a tu club actual.' };
  }
  const next = structuredClone(career);
  next.legends = { points: 0, unlockedIds: [], activeIds: [], ...(next.legends || {}) };
  if (next.squad.some((player) => player.id === legendId)) return { career, error: 'La leyenda ya forma parte de la plantilla.' };
  if (next.squad.some((player) => player.name === legendData.name)) {
    return { career, error: `${legendData.name} ya juega en la plantilla actual; su versión histórica se habilitará cuando deje el club.` };
  }
  if (next.squad.length >= 30) return { career, error: 'La plantilla ya tiene el máximo de 30 jugadores.' };
  if ((next.legends.activeIds || []).length >= 2) return { career, error: 'Solo puedes tener dos leyendas activas al mismo tiempo.' };
  const alreadyUnlocked = next.legends.unlockedIds.includes(legendId);
  if (!alreadyUnlocked && next.manager.reputation < legendData.reputation) {
    return { career, error: `Necesitas reputación ${legendData.reputation} para desbloquear esta leyenda.` };
  }
  if (!alreadyUnlocked && next.legends.points < legendData.cost) {
    return { career, error: `Necesitas ${legendData.cost} puntos de legado.` };
  }
  const player = makeLegendPlayer(next, legendData);
  const summary = getSquadSummary(next.squad, next.tactics);
  if (summary.wageTotal + player.wage > next.finances.wageBudget) {
    return { career, error: 'El contrato de la leyenda superaría el límite salarial.' };
  }
  if (!alreadyUnlocked) {
    next.legends.points -= legendData.cost;
    next.legends.unlockedIds.push(legendId);
  }
  next.legends.activeIds = [...next.legends.activeIds, legendId];
  next.squad.push(player);
  next.news.unshift({
    id: `legend-unlocked-${legendId}-${next.season}`,
    season: next.season,
    text: `${legendData.name} vuelve en su versión histórica y se incorpora al primer equipo.`
  });
  return { career: next, error: '' };
}

export function facilityUpgradeCost(key, currentLevel) {
  const info = FACILITY_INFO[key];
  return info ? roundMoney(info.baseCost * Math.pow(currentLevel, 1.62)) : Infinity;
}

export function upgradeFacility(career, key) {
  const next = structuredClone(career);
  const level = next.club.facilities[key] || 1;
  if (!FACILITY_INFO[key]) return { career, error: 'Instalación desconocida.' };
  if (level >= 5) return { career, error: 'La instalación ya está al máximo.' };
  const cost = facilityUpgradeCost(key, level);
  if (next.finances.balance < cost) return { career, error: 'El saldo del club no alcanza para esta obra.' };
  next.finances.balance -= cost;
  next.finances.seasonExpenses += cost;
  next.club.facilities[key] = level + 1;
  next.finances = addTransaction(next.finances, { id: `facility-${key}-${level + 1}`, type: 'facility', label: `${FACILITY_INFO[key].label} a nivel ${level + 1}`, amount: -cost });
  next.news.unshift({ id: `news-facility-${key}-${level + 1}`, season: next.season, text: `${FACILITY_INFO[key].label} alcanza el nivel ${level + 1}.` });
  return { career: next, error: '' };
}

function generateJobOffers(career, allTeams, finalPosition) {
  const managerPower = career.manager.reputation + Math.max(0, 12 - finalPosition) * 1.8;
  return allTeams
    .filter((team) => team.name !== career.club.teamName)
    .map((team) => ({
      id: `offer-${career.season}-${team.code}`,
      teamName: team.name,
      teamCode: team.code,
      division: team.division,
      rating: Math.round(teamRating(team)),
      reputation: calculateClubReputation(team, team.division),
      team
    }))
    .filter((offer) => offer.reputation <= managerPower + 24 && offer.reputation >= managerPower - 16)
    .sort((a, b) => b.reputation - a.reputation)
    .slice(0, 3);
}

export function completeCareerSeason(career, context) {
  if (!career || career.completedSeason === context.season) return career;
  const next = structuredClone(career);
  const { season, finalPosition, balance = next.finances.balance, champion = false, promoted = false, relegated = false, allTeams = [] } = context;
  let completed = 0;
  next.objectives.forEach((objective) => {
    if (objective.type === 'position') objective.progress = finalPosition;
    if (objective.type === 'finance') objective.progress = balance;
    const success = objective.type === 'position'
      ? finalPosition <= objective.target
      : objective.type === 'finance'
        ? balance >= objective.target
        : (objective.progress || 0) >= objective.target;
    objective.status = success ? 'completed' : 'failed';
    if (success) {
      completed += 1;
      next.finances.balance += objective.reward;
    }
  });
  next.legends.points = (next.legends.points || 0) + completed * 12 + (champion ? 45 : 0) + (promoted ? 28 : 0);
  const performance = completed * 6 + (champion ? 12 : 0) + (promoted ? 10 : 0) - (relegated ? 18 : 0) + (finalPosition <= 8 ? 4 : -3);
  next.manager.boardConfidence = clamp(next.manager.boardConfidence + performance - 8, 0, 100);
  next.manager.reputation = clamp(next.manager.reputation + Math.round(performance / 3), 1, 100);
  next.manager.titles += champion ? 1 : 0;
  next.manager.promotions += promoted ? 1 : 0;
  next.club.reputation = clamp(next.club.reputation + (champion ? 4 : 0) + (promoted ? 5 : 0) - (relegated ? 5 : 0), 10, 100);
  next.manager.jobOffers = generateJobOffers(next, allTeams, finalPosition);
  next.completedSeason = season;
  const topScorer = [...next.squad].sort((a, b) => b.goals - a.goals || b.assists - a.assists)[0];
  const playerOfSeason = [...next.squad].sort((a, b) => (
    (b.appearances * 0.4 + b.goals * 3 + b.assists * 2 + b.overall * 0.3)
    - (a.appearances * 0.4 + a.goals * 3 + a.assists * 2 + a.overall * 0.3)
  ))[0];
  next.seasonHistory = [{
    season,
    clubName: next.club.teamName,
    division: next.club.division,
    finalPosition,
    champion,
    promoted,
    relegated,
    objectivesCompleted: completed,
    objectivesTotal: next.objectives.length,
    balance: next.finances.balance,
    topScorer: topScorer ? { name: topScorer.name, goals: topScorer.goals } : null,
    playerOfSeason: playerOfSeason ? { name: playerOfSeason.name, overall: playerOfSeason.overall } : null
  }, ...(next.seasonHistory || []).filter((record) => record.season !== season)].slice(0, 20);
  next.news.unshift({
    id: `review-${season}`,
    season,
    text: `Evaluación de la directiva: ${completed}/${next.objectives.length} objetivos cumplidos. Confianza en ${next.manager.boardConfidence}%.`
  });
  return next;
}

export function acceptJobOffer(career, offerId) {
  const next = structuredClone(career);
  const offer = next.manager.jobOffers.find((item) => item.id === offerId);
  if (!offer) return { career, error: 'La oferta ya no está disponible.' };
  next.pendingClubChange = offer;
  next.news.unshift({ id: `accepted-${offer.id}`, season: next.season, text: `Acuerdo alcanzado: dirigirás a ${offer.teamName} la próxima temporada.` });
  return { career: next, error: '' };
}

export function recordCareerCompetition(career, { id, title, season, champion, runnerUp = false }) {
  if (!career || !id) return career;
  const next = structuredClone(career);
  if ((next.manager.achievements || []).some((item) => item.id === id && item.season === season)) return career;
  const achievement = { id, title, season, result: champion ? 'champion' : runnerUp ? 'runner-up' : 'participant' };
  next.manager.achievements = [achievement, ...(next.manager.achievements || [])].slice(0, 30);
  if (champion) {
    next.manager.titles += 1;
    next.manager.reputation = clamp(next.manager.reputation + 5, 1, 100);
    next.manager.boardConfidence = clamp(next.manager.boardConfidence + 7, 0, 100);
    next.club.reputation = clamp(next.club.reputation + 3, 10, 100);
    next.legends.points = (next.legends.points || 0) + 35;
    next.news.unshift({ id: `title-${season}-${id}`, season, text: `${next.club.teamName} conquista ${title}. Tu reputación como DT sigue creciendo.` });
  } else if (runnerUp) {
    next.manager.reputation = clamp(next.manager.reputation + 2, 1, 100);
    next.manager.boardConfidence = clamp(next.manager.boardConfidence + 3, 0, 100);
    next.legends.points = (next.legends.points || 0) + 12;
  }
  return next;
}

function developPlayer(player, trainingLevel, random, trainingIntensity = 'balanced') {
  if (player.isLegend) {
    return {
      ...player,
      age: 27,
      contractYears: 99,
      fitness: 100,
      morale: 92,
      form: 0,
      appearances: 0,
      goals: 0,
      assists: 0,
      cleanSheets: 0,
      injuryWeeks: 0
    };
  }
  const next = { ...player, age: player.age + 1, contractYears: player.contractYears - 1 };
  const room = next.potential - next.overall;
  const intensity = TRAINING_INTENSITIES[trainingIntensity] || TRAINING_INTENSITIES.balanced;
  const individualBonus = player.trainingFocus && player.trainingFocus !== 'balanced' ? 0.04 : 0;
  const growthChance = (next.age <= 23 ? 0.58 + trainingLevel * 0.06 : next.age <= 27 ? 0.24 + trainingLevel * 0.03 : 0.06) + intensity.development + individualBonus;
  if (room > 0 && random() < growthChance) next.overall = clamp(next.overall + 1 + (random() < trainingLevel * 0.08 ? 1 : 0), 45, next.potential);
  const declineProtection = player.trainingFocus === 'fitness' ? 0.1 : 0;
  if (next.age >= 31 && random() < 0.3 + (next.age - 31) * 0.09 - declineProtection) next.overall = clamp(next.overall - 1, 45, 97);
  next.value = playerValue(next.overall, next.age, next.potential);
  next.fitness = clamp(90 + trainingLevel * 2 + (player.trainingFocus === 'fitness' ? 4 : 0), 80, 100);
  next.morale = clamp(next.morale + 2, 45, 95);
  next.form = 0;
  next.appearances = 0;
  next.goals = 0;
  next.assists = 0;
  next.cleanSheets = 0;
  next.injuryWeeks = 0;
  return next;
}

function developAcademyPlayer(player, youthLevel, random) {
  const next = { ...player, age: player.age + 1, academySeasons: (player.academySeasons || 0) + 1 };
  const room = next.potential - next.overall;
  if (room > 0 && random() < 0.68 + youthLevel * 0.05) {
    next.overall = clamp(next.overall + 1 + (random() < youthLevel * 0.12 ? 1 : 0), 45, next.potential);
  }
  next.value = playerValue(next.overall, next.age, next.potential);
  next.wage = playerWage(next.overall, 'Ascenso');
  return next;
}

export function startNextCareerSeason(career, { season, allTeams = [], team }) {
  const next = structuredClone(career);
  const offer = next.pendingClubChange;
  const destination = team || offer?.team;
  const division = team?.division || offer?.division || next.club.division;
  let releasedPlayers = [];
  if (offer && destination) {
    const reputation = calculateClubReputation(destination, division);
    next.club = {
      teamName: destination.name,
      teamCode: destination.code,
      division,
      reputation,
      facilities: { training: 1, youth: 1, scouting: 1, stadium: 1 }
    };
    next.squad = generateSquad(destination, division, `season-${season}`);
    next.legends.activeIds = [];
    next.rosterInfo = {
      season: hasRealRoster(destination.code) ? ROSTER_SEASON : 'Generada',
      snapshot: hasRealRoster(destination.code) ? ROSTER_SNAPSHOT : null,
      source: hasRealRoster(destination.code) ? 'real' : 'generated'
    };
    next.finances = createFinances(destination, division, reputation);
    next.academy = generateAcademy(destination, division, season, 1);
    next.tactics.startingIds = [];
  } else {
    next.club.division = division;
    const random = randomFromSeed(hashString(`${next.club.teamCode}-development-${season}`));
    const developed = next.squad.map((player) => developPlayer(
      player,
      next.club.facilities.training || 1,
      random,
      next.tactics.trainingIntensity
    ));
    releasedPlayers = developed.filter((player) => player.contractYears <= 0 && player.age <= 38);
    const retiredPlayers = developed.filter((player) => player.age > 38);
    next.squad = developed.filter((player) => player.contractYears > 0 && player.age <= 38);
    if (releasedPlayers.length) {
      next.news.unshift({
        id: `contracts-${season}`,
        season,
        text: `${releasedPlayers.length} jugador(es) terminaron contrato y pasan a agentes libres.`
      });
    }
    retiredPlayers.forEach((player) => next.news.unshift({
      id: `retirement-${season}-${player.id}`,
      season,
      text: `${player.name} anunció su retiro a los ${player.age} años.`
    }));
    while (next.squad.length < 18) {
      const index = next.squad.length;
      const youthTeam = destination || { name: next.club.teamName, code: next.club.teamCode, atk: 64 + next.club.facilities.youth * 2, def: 64 + next.club.facilities.youth * 2 };
      const [role, line] = SQUAD_ROLES[index % SQUAD_ROLES.length];
      const youth = makePlayer(youthTeam, division, role, line, index, `academy-${season}`);
      youth.age = 17 + (index % 3);
      youth.overall = clamp(youth.overall - 4 + next.club.facilities.youth, 50, 86);
      youth.potential = clamp(youth.overall + 8 + next.club.facilities.youth * 2, youth.overall, 96);
      youth.value = playerValue(youth.overall, youth.age, youth.potential);
      youth.wage = playerWage(youth.overall, division);
      youth.contractYears = 2;
      youth.joinedSeason = season;
      next.squad.push(youth);
    }
    const academyRandom = randomFromSeed(hashString(`${next.club.teamCode}-academy-development-${season}`));
    const existingProspects = (next.academy || [])
      .map((player) => developAcademyPlayer(player, next.club.facilities.youth || 1, academyRandom))
      .filter((player) => player.age <= 20);
    next.academy = generateAcademy(
      destination || team,
      division,
      season,
      next.club.facilities.youth || 1,
      existingProspects
    );
    const financeBase = getFinanceBase(division);
    const seasonalGrant = roundMoney(financeBase.transfer * (0.35 + next.club.reputation / 180));
    next.finances.balance += seasonalGrant;
    next.finances.transferBudget = roundMoney(Math.max(next.finances.transferBudget, seasonalGrant));
    const currentWages = getSquadSummary(next.squad, next.tactics).wageTotal;
    next.finances.wageBudget = Math.max(
      calculateWageBudget(division, next.club.reputation),
      roundMoney(currentWages * 1.08)
    );
    next.finances.seasonIncome = 0;
    next.finances.seasonExpenses = 0;
    next.tactics.startingIds = (next.tactics.startingIds || []).filter((id) => next.squad.some((player) => player.id === id));
  }
  next.manager.seasons += 1;
  next.manager.contractYears = (next.manager.contractYears || 1) - 1;
  if (next.manager.contractYears <= 0) {
    next.manager.contractYears = next.manager.boardConfidence >= 55 ? 2 : 1;
    next.news.unshift({
      id: `manager-contract-${season}`,
      season,
      text: next.manager.boardConfidence >= 55
        ? `La directiva renovó tu contrato por ${next.manager.contractYears} temporadas.`
        : 'La directiva solo extiende tu contrato por una temporada: los resultados serán decisivos.'
    });
  }
  next.manager.jobOffers = [];
  next.pendingClubChange = null;
  next.season = season;
  next.completedSeason = null;
  next.objectives = objectiveFor(destination || team, division, next.club.reputation, season);
  next.transferMarket = generateTransferMarket(allTeams, next.club.teamName, season, next.club.facilities.scouting || 1);
  const generatedFreeAgents = generateFreeAgents(allTeams, next.club.teamName, season, next.club.facilities.scouting || 1);
  next.freeAgents = [...releasedPlayers.map((player) => ({
    ...player,
    id: `free-${season}-${player.id}`,
    clubName: 'Agente libre',
    contractYears: 2,
    signingBonus: roundMoney(player.wage * 12),
    askingPrice: 0
  })), ...generatedFreeAgents]
    .filter((player, index, items) => items.findIndex((item) => item.id === player.id) === index)
    .slice(0, 18);
  next.news.unshift({ id: `season-${season}`, season, text: `Comienza la temporada ${season}. La directiva presentó nuevos objetivos.` });
  next.news = next.news.slice(0, 16);
  return next;
}

export function formatMoney(value) {
  const amount = Number(value) || 0;
  const absolute = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (absolute >= 1_000_000) return `${sign}$${(absolute / 1_000_000).toFixed(absolute >= 10_000_000 ? 0 : 1)} M`;
  if (absolute >= 1_000) return `${sign}$${Math.round(absolute / 1_000)} mil`;
  return `${sign}$${Math.round(absolute)}`;
}
