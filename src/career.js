export const CAREER_SCHEMA_VERSION = 1;

export const FORMATION_PRESETS = {
  '4-3-3': { DEF: 4, MID: 3, FWD: 3 },
  '4-4-2': { DEF: 4, MID: 4, FWD: 2 },
  '3-5-2': { DEF: 3, MID: 5, FWD: 2 },
  '5-3-2': { DEF: 5, MID: 3, FWD: 2 }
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
    clubName: team.name,
    clubCode: team.code,
    listed: false
  };
}

export function generateSquad(team, division, salt = 'season-1') {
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

export function generateTransferMarket(allTeams, currentTeamName, season, scoutingLevel = 1) {
  const candidates = allTeams
    .filter((team) => team.name !== currentTeamName)
    .map((team, index) => marketCandidate(team, team.division, season, index + scoutingLevel * 17));
  const size = 18 + scoutingLevel * 6;
  return candidates
    .sort((a, b) => b.overall - a.overall || a.askingPrice - b.askingPrice)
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
  const eleven = [
    ...byLine('GK', 1),
    ...byLine('DEF', formation.DEF),
    ...byLine('MID', formation.MID),
    ...byLine('FWD', formation.FWD)
  ];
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
    startingIds: eleven.map((player) => player.id)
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
    tactics: { formation: '4-3-3', mentality: 'balanced', pressing: 'medium' },
    manager: {
      reputation: 25,
      boardConfidence: 72,
      contractYears: 2,
      seasons: 0,
      titles: 0,
      promotions: 0,
      jobOffers: [],
      achievements: []
    },
    squad,
    finances: createFinances(team, division, reputation),
    objectives: objectiveFor(team, division, reputation, season),
    transferMarket: generateTransferMarket(allTeams, team.name, season, 1),
    season,
    completedSeason: null,
    pendingClubChange: null,
    news: [{ id: `welcome-${season}`, season, text: `La directiva de ${team.name} te da la bienvenida. Comienza una nueva era.` }]
  };
}

export function ensureCareerState(career, context) {
  if (!career || !career.schemaVersion) return createCareerState(context);
  return {
    ...career,
    schemaVersion: CAREER_SCHEMA_VERSION,
    club: {
      ...career.club,
      facilities: { training: 1, youth: 1, scouting: 1, stadium: 1, ...(career.club?.facilities || {}) }
    },
    tactics: { formation: '4-3-3', mentality: 'balanced', pressing: 'medium', ...(career.tactics || {}) },
    manager: { jobOffers: [], achievements: [], ...career.manager },
    squad: Array.isArray(career.squad) ? career.squad : [],
    objectives: Array.isArray(career.objectives) ? career.objectives : [],
    transferMarket: Array.isArray(career.transferMarket) ? career.transferMarket : [],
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
  return {
    atk: Math.round((summary.attack - baseTeam.atk) * 0.65 + trainingBoost + mentalityAttack + pressingAttack),
    def: Math.round((summary.defense - baseTeam.def) * 0.65 + trainingBoost + mentalityDefense + pressingDefense)
  };
}

export function updateCareerTactics(career, changes) {
  if (!career) return { career, error: 'No hay una carrera activa.' };
  const next = structuredClone(career);
  const tactics = { ...next.tactics, ...changes };
  if (!FORMATION_PRESETS[tactics.formation]) return { career, error: 'La formación seleccionada no es válida.' };
  if (!['defensive', 'balanced', 'attacking'].includes(tactics.mentality)) return { career, error: 'La mentalidad seleccionada no es válida.' };
  if (!['low', 'medium', 'high'].includes(tactics.pressing)) return { career, error: 'El nivel de presión no es válido.' };
  next.tactics = tactics;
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
  starters.forEach((player) => {
    player.appearances += 1;
    player.fitness = clamp(player.fitness - 5 - pressingCost - Math.floor(random() * 8), 45, 100);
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
    if (!summary.startingIds.includes(player.id)) player.fitness = clamp(player.fitness + 4, 45, 100);
    if (player.injuryWeeks > 0) player.injuryWeeks -= 1;
  });
  if (starters.length && random() < 0.075) {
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

export function sellPlayer(career, playerId) {
  const next = structuredClone(career);
  const player = next.squad.find((candidate) => candidate.id === playerId);
  if (!player) return { career, error: 'No se encontró al jugador.' };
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
  const performance = completed * 6 + (champion ? 12 : 0) + (promoted ? 10 : 0) - (relegated ? 18 : 0) + (finalPosition <= 8 ? 4 : -3);
  next.manager.boardConfidence = clamp(next.manager.boardConfidence + performance - 8, 0, 100);
  next.manager.reputation = clamp(next.manager.reputation + Math.round(performance / 3), 1, 100);
  next.manager.titles += champion ? 1 : 0;
  next.manager.promotions += promoted ? 1 : 0;
  next.club.reputation = clamp(next.club.reputation + (champion ? 4 : 0) + (promoted ? 5 : 0) - (relegated ? 5 : 0), 10, 100);
  next.manager.jobOffers = generateJobOffers(next, allTeams, finalPosition);
  next.completedSeason = season;
  next.news.unshift({
    id: `review-${season}`,
    season,
    text: `Evaluación de la directiva: ${completed}/3 objetivos cumplidos. Confianza en ${next.manager.boardConfidence}%.`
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
    next.news.unshift({ id: `title-${season}-${id}`, season, text: `${next.club.teamName} conquista ${title}. Tu reputación como DT sigue creciendo.` });
  } else if (runnerUp) {
    next.manager.reputation = clamp(next.manager.reputation + 2, 1, 100);
    next.manager.boardConfidence = clamp(next.manager.boardConfidence + 3, 0, 100);
  }
  return next;
}

function developPlayer(player, trainingLevel, random) {
  const next = { ...player, age: player.age + 1, contractYears: player.contractYears - 1 };
  const room = next.potential - next.overall;
  const growthChance = next.age <= 23 ? 0.58 + trainingLevel * 0.06 : next.age <= 27 ? 0.24 + trainingLevel * 0.03 : 0.06;
  if (room > 0 && random() < growthChance) next.overall = clamp(next.overall + 1 + (random() < trainingLevel * 0.08 ? 1 : 0), 45, next.potential);
  if (next.age >= 31 && random() < 0.3 + (next.age - 31) * 0.09) next.overall = clamp(next.overall - 1, 45, 97);
  next.value = playerValue(next.overall, next.age, next.potential);
  next.fitness = clamp(90 + trainingLevel * 2, 80, 100);
  next.morale = clamp(next.morale + 2, 45, 95);
  next.form = 0;
  next.appearances = 0;
  next.goals = 0;
  next.assists = 0;
  next.cleanSheets = 0;
  next.injuryWeeks = 0;
  return next;
}

export function startNextCareerSeason(career, { season, allTeams = [], team }) {
  const next = structuredClone(career);
  const offer = next.pendingClubChange;
  const destination = team || offer?.team;
  const division = team?.division || offer?.division || next.club.division;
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
    next.finances = createFinances(destination, division, reputation);
  } else {
    next.club.division = division;
    const random = randomFromSeed(hashString(`${next.club.teamCode}-development-${season}`));
    next.squad = next.squad
      .map((player) => developPlayer(player, next.club.facilities.training || 1, random))
      .filter((player) => player.contractYears > 0 && player.age <= 38);
    while (next.squad.length < 22) {
      const index = next.squad.length;
      const youthTeam = destination || { name: next.club.teamName, code: next.club.teamCode, atk: 64 + next.club.facilities.youth * 2, def: 64 + next.club.facilities.youth * 2 };
      const [role, line] = SQUAD_ROLES[index % SQUAD_ROLES.length];
      const youth = makePlayer(youthTeam, division, role, line, index, `academy-${season}`);
      youth.age = 17 + (index % 3);
      youth.overall = clamp(youth.overall - 4 + next.club.facilities.youth, 50, 86);
      youth.potential = clamp(youth.overall + 8 + next.club.facilities.youth * 2, youth.overall, 96);
      youth.value = playerValue(youth.overall, youth.age, youth.potential);
      youth.wage = playerWage(youth.overall, division);
      next.squad.push(youth);
    }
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
  }
  next.manager.seasons += 1;
  next.manager.contractYears = Math.max(1, next.manager.contractYears - 1);
  next.manager.jobOffers = [];
  next.pendingClubChange = null;
  next.season = season;
  next.completedSeason = null;
  next.objectives = objectiveFor(destination || team, division, next.club.reputation, season);
  next.transferMarket = generateTransferMarket(allTeams, next.club.teamName, season, next.club.facilities.scouting || 1);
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
