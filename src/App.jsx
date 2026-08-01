import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Trophy, Users, Coins, Shield, Zap, Play, TrendingUp, RotateCcw,
  BarChart3, Calendar, Timer, CheckCircle2, ChevronRight, List,
  Medal, Crown, Gauge, FastForward, Home, Activity, BookOpen,
  Wallet, BriefcaseBusiness, Star, UserRound,
  Download, Upload, Trash2
} from 'lucide-react';
import CareerCenter from './CareerCenter.jsx';
import {
  acceptJobOffer, buyPlayer, completeCareerSeason,
  createCareerState, ensureCareerState, formatMoney,
  getCareerMatchBoost, getSquadSummary, processCareerMatch, promoteAcademyPlayer,
  recordCareerCompetition, releaseAcademyPlayer, renewPlayer, sellPlayer, setPlayerTrainingFocus,
  signFreeAgent, startNextCareerSeason, toggleCareerStarter, unlockLegend, updateCareerTactics, upgradeFacility
} from './career.js';

const GROUPS_DATA = {
  Premier: [
    { name: 'Real Madrid', code: 'RMA', atk: 94, def: 91 }, { name: 'Barcelona', code: 'BAR', atk: 91, def: 88 },
    { name: 'Manchester City', code: 'MCI', atk: 94, def: 90 }, { name: 'Liverpool', code: 'LIV', atk: 91, def: 89 },
    { name: 'Arsenal', code: 'ARS', atk: 89, def: 88 }, { name: 'Chelsea', code: 'CHE', atk: 84, def: 82 },
    { name: 'Manchester United', code: 'MUN', atk: 84, def: 81 }, { name: 'Bayern Munich', code: 'BAY', atk: 92, def: 87 },
    { name: 'Borussia Dortmund', code: 'BVB', atk: 86, def: 82 }, { name: 'Paris Saint-Germain', code: 'PSG', atk: 90, def: 85 },
    { name: 'Inter Milan', code: 'INT', atk: 88, def: 89 }, { name: 'AC Milan', code: 'MIL', atk: 86, def: 84 },
    { name: 'Juventus', code: 'JUV', atk: 85, def: 86 }, { name: 'Napoli', code: 'NAP', atk: 86, def: 84 },
    { name: 'Atletico de Madrid', code: 'ATM', atk: 86, def: 88 }, { name: 'Tottenham Hotspur', code: 'TOT', atk: 85, def: 82 },
    { name: 'Newcastle United', code: 'NEW', atk: 83, def: 82 }, { name: 'Benfica', code: 'BEN', atk: 84, def: 82 },
    { name: 'FC Porto', code: 'POR', atk: 83, def: 83 }, { name: 'Ajax', code: 'AJA', atk: 81, def: 78 }
  ],
  America: [
    { name: 'Club America', code: 'AME', atk: 84, def: 82 }, { name: 'Cruz Azul', code: 'CAZ', atk: 81, def: 80 },
    { name: 'Tigres UANL', code: 'TIG', atk: 83, def: 82 }, { name: 'Monterrey', code: 'MTY', atk: 83, def: 81 },
    { name: 'Guadalajara', code: 'GDL', atk: 79, def: 78 }, { name: 'Pumas UNAM', code: 'PUM', atk: 78, def: 77 },
    { name: 'River Plate', code: 'RIV', atk: 85, def: 83 }, { name: 'Boca Juniors', code: 'BOC', atk: 84, def: 84 },
    { name: 'Racing Club', code: 'RAC', atk: 80, def: 79 }, { name: 'Independiente', code: 'IND', atk: 78, def: 78 },
    { name: 'Flamengo', code: 'FLA', atk: 86, def: 82 }, { name: 'Palmeiras', code: 'PAL', atk: 85, def: 84 },
    { name: 'Sao Paulo', code: 'SAO', atk: 81, def: 80 }, { name: 'Corinthians', code: 'COR', atk: 80, def: 79 },
    { name: 'Santos', code: 'SAN', atk: 79, def: 76 }, { name: 'Atletico Mineiro', code: 'CAM', atk: 82, def: 80 },
    { name: 'Penarol', code: 'PEN', atk: 78, def: 78 }, { name: 'Nacional', code: 'NAC', atk: 78, def: 79 },
    { name: 'Colo-Colo', code: 'COL', atk: 79, def: 78 }, { name: 'Inter Miami', code: 'MIA', atk: 82, def: 75 }
  ],
  Ascenso: [
    { name: 'DEP 58', code: 'D58', atk: 70, def: 68 }, { name: 'MORELOS SOCCER', code: 'MOR', atk: 69, def: 68 },
    { name: 'TOYS FC', code: 'TOY', atk: 68, def: 67 }, { name: 'PROXIMITY', code: 'PRO', atk: 70, def: 66 },
    { name: 'JOIVAZ', code: 'JOI', atk: 67, def: 68 }, { name: 'PORTO FC', code: 'PFC', atk: 69, def: 69 },
    { name: 'TIBURONES', code: 'TIB', atk: 68, def: 70 }, { name: 'TRIPLE G', code: 'GGG', atk: 70, def: 67 },
    { name: 'SUITE 290', code: '290', atk: 66, def: 67 }, { name: 'GUERREROS', code: 'GUE', atk: 69, def: 70 },
    { name: 'LA RAZA', code: 'RAZ', atk: 68, def: 68 }, { name: 'DESTERRADOS', code: 'DES', atk: 65, def: 66 },
    { name: 'BARRANCAS', code: 'BRR', atk: 66, def: 65 }, { name: 'AMIGOS DE CHOFAS', code: 'CHO', atk: 67, def: 66 },
    { name: 'AMIGOS DE CHAPU', code: 'CHA', atk: 67, def: 67 }, { name: 'ZARAGOZA', code: 'ZAR', atk: 68, def: 68 },
    { name: 'KAWAS', code: 'KAW', atk: 66, def: 66 }, { name: 'DEP', code: 'DEP', atk: 67, def: 65 },
    { name: 'VALERIA', code: 'VAL', atk: 65, def: 67 }, { name: 'CHANGOS DEL MAL', code: 'CDM', atk: 68, def: 64 }
  ]
};

const getAllTeams = (tables = GROUPS_DATA) => Object.entries(tables).flatMap(([division, teams]) => (
  teams.map((team) => ({ ...team, division }))
));

const GROUP_FIXTURE = createLeagueFixture(20, 19);
const DIVISION_ORDER = ['Premier', 'America', 'Ascenso'];
const ROUND_NAMES = ['Temporada regular', 'Cuartos de final', 'Semifinal', 'Final'];
const ROUND_LABELS = { 32: 'Dieciseisavos', 16: 'Octavos', 8: 'Cuartos de final', 4: 'Semifinal', 2: 'Final' };
const CUP_ROUND_DATES = {
  'division-cup': [4, 8, 12, 16],
  'super-cup': [3, 7, 11, 15, 18]
};
const PROFILE_STORAGE_KEY = 'superliga_dt_profiles_v1';
const LEGENDS = {
  'Real Madrid': { player: 'El Bernabeu', role: 'Presion de club gigante', skill: 'remate final y jerarquia europea' },
  Barcelona: { player: 'La Masia', role: 'Cantera que cambia partidos', skill: 'posesion, pase interior y gol tardio' },
  'Manchester City': { player: 'La maquina azul', role: 'Dominio tactico total', skill: 'presion alta y ataque posicional' },
  Liverpool: { player: 'Anfield', role: 'Ritmo que empuja al equipo', skill: 'contragolpe vertical y centros venenosos' },
  'Club America': { player: 'El gigante de Coapa', role: 'Obligacion de ganar siempre', skill: 'pegada y caracter en finales' },
  'River Plate': { player: 'El Monumental', role: 'Historia de noches grandes', skill: 'mediocampo intenso y gol de copa' },
  'Boca Juniors': { player: 'La Bombonera', role: 'Mistica copera', skill: 'defensa feroz y golpe emocional' },
  Flamengo: { player: 'Maracana', role: 'Ataque con fuego', skill: 'desborde, pared y definicion' },
  DESTERRADOS: { player: 'La banda del exilio', role: 'El club que quiere volver', skill: 'garra, pelota parada y fe' },
  'CHANGOS DEL MAL': { player: 'La hinchada oscura', role: 'Equipo incomodo del Ascenso', skill: 'presion caotica y gol inesperado' }
};

const clone = (value) => JSON.parse(JSON.stringify(value));
const rating = (team) => ((team.atk || 0) + (team.def || 0)) / 2;
const goalDifference = (team) => team.gf - team.gc;
const OFFICIAL_LOGO_DOMAINS = {
  RMA: 'realmadrid.com',
  BAR: 'fcbarcelona.com',
  MCI: 'mancity.com',
  LIV: 'liverpoolfc.com',
  ARS: 'arsenal.com',
  CHE: 'chelseafc.com',
  MUN: 'manutd.com',
  BAY: 'fcbayern.com',
  BVB: 'bvb.de',
  PSG: 'psg.fr',
  INT: 'inter.it',
  MIL: 'acmilan.com',
  JUV: 'juventus.com',
  NAP: 'sscnapoli.it',
  ATM: 'atleticodemadrid.com',
  TOT: 'tottenhamhotspur.com',
  NEW: 'newcastleunited.com',
  BEN: 'slbenfica.pt',
  POR: 'fcporto.pt',
  AJA: 'ajax.nl',
  AME: 'clubamerica.com.mx',
  CAZ: 'cruzazulfc.com.mx',
  TIG: 'tigres.com.mx',
  MTY: 'rayados.com',
  GDL: 'chivasdecorazon.com.mx',
  PUM: 'pumas.mx',
  RIV: 'cariverplate.com.ar',
  BOC: 'bocajuniors.com.ar',
  RAC: 'racingclub.com.ar',
  IND: 'clubaindependiente.com.ar',
  FLA: 'flamengo.com.br',
  PAL: 'palmeiras.com.br',
  SAO: 'saopaulofc.net',
  COR: 'corinthians.com.br',
  SAN: 'santosfc.com.br',
  CAM: 'atletico.com.br',
  PEN: 'penarol.org',
  NAC: 'nacional.uy',
  COL: 'colocolo.cl',
  MIA: 'intermiamicf.com'
};
const getFallbackLogo = (code) => {
  const label = String(code || 'FC').slice(0, 3).toUpperCase();
  const hue = [...label].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="64" viewBox="0 0 96 64"><rect width="96" height="64" rx="10" fill="hsl(${hue},70%,28%)"/><path d="M0 48 96 16v48H0z" fill="hsl(${(hue + 42) % 360},75%,42%)" opacity=".9"/><text x="48" y="39" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="22" font-weight="800" fill="white">${label}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};
const getFlag = (code) => {
  const domain = OFFICIAL_LOGO_DOMAINS[code];
  if (domain) return `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
  return getFallbackLogo(code);
};
const getLegend = (team) => LEGENDS[team?.name];

function createLeagueFixture(size, rounds) {
  const teams = Array.from({ length: size }, (_, index) => index);
  const schedule = [];
  for (let round = 0; round < rounds; round += 1) {
    const pairs = [];
    for (let i = 0; i < size / 2; i += 1) {
      pairs.push([teams[i], teams[size - 1 - i]]);
    }
    schedule.push(pairs);
    teams.splice(1, 0, teams.pop());
  }
  return schedule;
}

function resetTeamStats(team, group) {
  return {
    ...team,
    group,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    pts: 0,
    gf: 0,
    gc: 0
  };
}

function createStandings(source = GROUPS_DATA) {
  return Object.fromEntries(
    Object.entries(GROUPS_DATA).map(([group, teams]) => [
      group,
      (source[group] || teams).map((team) => resetTeamStats(team, group))
    ])
  );
}

function buildNextSeasonStandings(finalTables) {
  const sorted = Object.fromEntries(
    DIVISION_ORDER.map((division) => [division, [...(finalTables[division] || [])].sort(compareTeams)])
  );

  const premierDown = sorted.Premier.slice(-2);
  const americaUp = sorted.America.slice(0, 2);
  const americaDown = sorted.America.slice(-2);
  const ascensoUp = sorted.Ascenso.slice(0, 2);

  const promotedNames = new Set([...americaUp, ...ascensoUp].map((team) => team.name));
  const relegatedNames = new Set([...premierDown, ...americaDown].map((team) => team.name));

  return createStandings({
    Premier: [
      ...sorted.Premier.filter((team) => !relegatedNames.has(team.name)),
      ...americaUp
    ],
    America: [
      ...sorted.America.filter((team) => !promotedNames.has(team.name) && !relegatedNames.has(team.name)),
      ...premierDown,
      ...ascensoUp
    ],
    Ascenso: [
      ...sorted.Ascenso.filter((team) => !promotedNames.has(team.name)),
      ...americaDown
    ]
  });
}

function findTeamDivision(tables, teamName) {
  return Object.entries(tables).find(([, table]) => table.some((team) => team.name === teamName))?.[0] || '';
}

function compareTeams(a, b) {
  return b.pts - a.pts
    || goalDifference(b) - goalDifference(a)
    || b.gf - a.gf
    || rating(b) - rating(a)
    || a.name.localeCompare(b.name);
}

function recordMatch(table, teamA, teamB, goalsA, goalsB) {
  const a = table.find((team) => team.name === teamA.name);
  const b = table.find((team) => team.name === teamB.name);
  if (!a || !b) return;

  a.played += 1; b.played += 1;
  a.gf += goalsA; a.gc += goalsB;
  b.gf += goalsB; b.gc += goalsA;

  if (goalsA > goalsB) {
    a.won += 1; b.lost += 1; a.pts += 3;
  } else if (goalsB > goalsA) {
    b.won += 1; a.lost += 1; b.pts += 3;
  } else {
    a.drawn += 1; b.drawn += 1; a.pts += 1; b.pts += 1;
  }
}

function weightedGoals(attacker, defender, boost = 0) {
  const power = attacker.atk + boost - defender.def;
  const base = 0.95 + power / 34;
  const swings = [Math.random(), Math.random(), Math.random()].reduce((sum, n) => sum + n, 0) / 3;
  return Math.max(0, Math.min(6, Math.round(base + swings * 2.4 - 0.85)));
}

function simulateScore(teamA, teamB, knockout = false, boostA = { atk: 0, def: 0 }) {
  const legendA = getLegend(teamA);
  const legendB = getLegend(teamB);
  const legacyBoostA = legendA ? (knockout ? 3 : 1.5) : 0;
  const legacyBoostB = legendB ? (knockout ? 3 : 1.5) : 0;
  const adjustedA = { ...teamA, atk: teamA.atk + boostA.atk + legacyBoostA, def: teamA.def + boostA.def };
  const adjustedB = { ...teamB, atk: teamB.atk + legacyBoostB, def: teamB.def };
  let goalsA = weightedGoals(adjustedA, adjustedB);
  let goalsB = weightedGoals(adjustedB, adjustedA);
  let extraA = 0;
  let extraB = 0;
  let pensA = null;
  let pensB = null;

  if (knockout && goalsA === goalsB) {
    extraA = Math.random() < Math.max(0.08, 0.18 + (rating(adjustedA) - rating(teamB)) / 140) ? 1 : 0;
    extraB = Math.random() < Math.max(0.08, 0.18 + (rating(teamB) - rating(adjustedA)) / 140) ? 1 : 0;
    if (extraA === extraB) {
      pensA = 0;
      pensB = 0;
      let shots = 5;
      while ((shots <= 5 && pensA === pensB) || (shots > 5 && pensA === pensB)) {
        const pressure = Math.min(0.1, Math.abs(rating(adjustedA) - rating(teamB)) / 900);
        if (Math.random() < 0.74 + pressure) pensA += 1;
        if (Math.random() < 0.74 - pressure) pensB += 1;
        shots += 1;
        if (shots > 10 && pensA === pensB) pensA += rating(adjustedA) >= rating(teamB) ? 1 : 0;
        if (shots > 10 && pensA === pensB) pensB += 1;
      }
    }
  }

  const totalA = goalsA + extraA;
  const totalB = goalsB + extraB;
  const winner = totalA > totalB || (totalA === totalB && pensA > pensB) ? 'A' : totalB > totalA || (pensB > pensA) ? 'B' : 'draw';
  return { goalsA: totalA, goalsB: totalB, regularA: goalsA, regularB: goalsB, pensA, pensB, winner };
}

function makeEvents(teamA, teamB, result) {
  const minutes = new Set();
  const nextMinute = (start, end) => {
    let minute = Math.floor(start + Math.random() * (end - start));
    while (minutes.has(minute)) minute += 1;
    minutes.add(minute);
    return minute;
  };
  const pick = (items) => items[Math.floor(Math.random() * items.length)];
  const sideName = (side) => side === 'A' ? teamA.name : teamB.name;
  const pressureTeam = rating(teamA) >= rating(teamB) ? teamA.name : teamB.name;
  const underdog = rating(teamA) < rating(teamB) ? teamA.name : teamB.name;
  const legendA = getLegend(teamA);
  const legendB = getLegend(teamB);

  const events = [
    { minute: 1, kind: 'kickoff', text: `Rueda el balón: ${teamA.name} vs ${teamB.name}. El estadio está encendido.` },
    { minute: 6, kind: 'atmosphere', text: `La hinchada de ${teamA.name} canta sin parar. Esto ya huele a partido grande.` },
    { minute: 14, kind: 'attack', text: `${pressureTeam} empieza a mandar con posesiones largas y presión alta.` },
    { minute: 25, kind: 'foul', text: `Falta fuerte en la mitad de la cancha. El árbitro calma los ánimos.` },
    { minute: 34, kind: 'save', text: `¡Atajadón! El portero sostiene a ${underdog} cuando el partido se abría.` },
    { minute: 45, kind: 'break', text: 'Descanso. Hay charla intensa en los vestidores y mucha tensión en las gradas.' },
    { minute: 53, kind: 'attack', text: `Centro peligroso al área de ${teamB.name}. La defensa despeja como puede.` },
    { minute: 62, kind: 'foul', text: 'Otra falta táctica corta un contragolpe prometedor. El partido se calienta.' },
    { minute: 72, kind: 'attack', text: pick([
      `Remate desde fuera del área de ${teamA.name}. Pasa cerca del poste.`,
      `${teamB.name} encuentra espacio por la banda y mete miedo en el área.`,
      `El mediocampo se rompe: ida y vuelta, nadie quiere conformarse.`
    ]) },
    { minute: 82, kind: 'drama', text: 'Últimos minutos: cada balón dividido se juega como si fuera una final.' }
  ];
  if (legendA || legendB) {
    const legendTeam = legendA ? teamA : teamB;
    const legend = legendA || legendB;
    events.push({
      minute: 3,
      kind: 'legend',
      text: `${legend.player} mira alrededor antes del arranque. ${legend.role}. Cada toque suyo pesa distinto.`
    });
    events.push({
      minute: nextMinute(57, 84),
      kind: 'legend',
      text: `Momento de leyenda: ${legend.player} aparece para ${legendTeam.name} con ${legend.skill}. El estadio se pone de pie.`
    });
  }

  for (let i = 0; i < result.goalsA; i += 1) {
    const minute = nextMinute(i < result.regularA ? 8 : 92, i < result.regularA ? 88 : 118);
    events.push({
      minute,
      kind: 'goal',
      team: 'A',
      text: pick([
        legendA ? `¡GOOOOOOL de ${teamA.name}! ${legendA.player} vuelve a tocar la historia de la Superliga.` : `¡GOOOOOOL de ${teamA.name}! Definición fría y el estadio explota.`,
        `¡GOOOOOOL de ${teamA.name}! Definición fría y el estadio explota.`,
        `¡Golazo de ${teamA.name}! Jugada de elite y abrazo colectivo.`,
        `¡Gol de ${teamA.name}! Apareció en el momento justo dentro del área.`
      ])
    });
  }
  for (let i = 0; i < result.goalsB; i += 1) {
    const minute = nextMinute(i < result.regularB ? 8 : 92, i < result.regularB ? 88 : 118);
    events.push({
      minute,
      kind: 'goal',
      team: 'B',
      text: pick([
        legendB ? `¡GOOOOOOL de ${teamB.name}! ${legendB.player} se niega a despedirse en silencio.` : `¡GOOOOOOL de ${teamB.name}! Nadie lo puede creer en la tribuna.`,
        `¡GOOOOOOL de ${teamB.name}! Nadie lo puede creer en la tribuna.`,
        `¡Gol de ${teamB.name}! Castiga una desatención y cambia el partido.`,
        `¡Golazo de ${teamB.name}! La puso lejos del portero.`
      ])
    });
  }
  if (Math.random() > 0.35) {
    events.push({
      minute: nextMinute(38, 86),
      kind: 'card',
      text: `Tarjeta amarilla para ${pick([teamA.name, teamB.name])}. La entrada llegó tarde.`
    });
  }
  if (Math.random() > 0.5) {
    const team = pick(['A', 'B']);
    events.push({
      minute: nextMinute(55, 89),
      kind: 'save',
      text: `¡Milagro del arquero! ${sideName(team)} ya celebraba, pero la mano salvadora evita el gol.`
    });
  }
  if (result.goalsA !== result.regularA || result.goalsB !== result.regularB) {
    events.push({ minute: 91, kind: 'extra', text: 'Empate tras 90 minutos. Hay prórroga y las piernas pesan.' });
  }
  if (result.pensA !== null) {
    events.push({ minute: 119, kind: 'drama', text: 'Última jugada de la prórroga. Nadie quiere mirar los penales, pero se acercan.' });
    events.push({ minute: 120, kind: 'penalty', text: `Penaltis: ${teamA.name} ${result.pensA} - ${result.pensB} ${teamB.name}.` });
  }
  return events.sort((a, b) => a.minute - b.minute);
}

function buildBracket(qualifiedTeams) {
  const ranked = [...qualifiedTeams].sort(compareTeams);
  const bracket = [];
  for (let i = 0; i < ranked.length / 2; i += 1) {
    bracket.push(ranked[i], ranked[ranked.length - 1 - i]);
  }
  return bracket;
}

function getSeasonOutcomeText(division, finalists = [], champion, competition = null) {
  if (!champion) return '';
  if (competition?.type === 'division-cup') return `${champion.name} gana la copa de su division.`;
  if (competition?.type === 'super-cup') return `${champion.name} gana la Copa Superliga contra los mejores de las tres divisiones.`;
  if (['Ascenso', 'America'].includes(division) && finalists.length === 2) {
    return `${finalists[0].name} y ${finalists[1].name} ascienden por llegar a la final. ${champion.name} tambien se queda con el titulo de liguilla.`;
  }
  return `${champion.name} es campeon de la Superliga Premier. Los ultimos 2 de la tabla pierden la categoria.`;
}

function getKnockoutRoundName(size) {
  return ROUND_LABELS[size] || 'Final';
}

function makePostSeasonOptions(finalTables, division) {
  const divisionTable = [...finalTables[division]].sort(compareTeams);
  const globalTeams = [
    ...[...finalTables.Premier].sort(compareTeams).slice(0, 12),
    ...[...finalTables.America].sort(compareTeams).slice(0, 12),
    ...[...finalTables.Ascenso].sort(compareTeams).slice(0, 8)
  ];

  return [
    {
      id: 'liguilla',
      title: 'Liguilla de ascenso',
      label: 'Top 8',
      description: division === 'Premier'
        ? 'Los 8 mejores pelean por el titulo de Primera Division.'
        : 'Los 8 mejores entran; los dos finalistas ascienden.',
      teams: divisionTable.slice(0, 8),
      type: 'league-playoff'
    },
    {
      id: 'division-cup',
      title: `Copa ${division}`,
      label: 'Top 16',
      description: 'Los 16 mejores de tu division juegan eliminacion directa.',
      teams: divisionTable.slice(0, 16),
      type: 'division-cup'
    },
    {
      id: 'super-cup',
      title: 'Copa Superliga',
      label: '32 clubes',
      description: 'Clasifican 12 de Premier, 12 de America y 8 de Ascenso.',
      teams: globalTeams,
      type: 'super-cup'
    }
  ];
}

function makeSeasonCups(tables) {
  const divisionCups = Object.entries(tables).map(([division, table]) => ({
    id: `division-cup-${division}`,
    type: 'division-cup',
    title: `Copa ${division}`,
    teams: buildBracket([...table].sort(compareTeams).slice(0, 16)),
    results: [],
    champion: null,
    round: 0
  }));
  return [
    ...divisionCups,
    {
      id: 'super-cup',
      type: 'super-cup',
      title: 'Copa Superliga',
      teams: buildBracket([
        ...[...tables.Premier].sort(compareTeams).slice(0, 12),
        ...[...tables.America].sort(compareTeams).slice(0, 12),
        ...[...tables.Ascenso].sort(compareTeams).slice(0, 8)
      ]),
      results: [],
      champion: null,
      round: 0
    }
  ];
}

function playCupRound(cup, playerTeam, upgrades) {
  if (cup.champion || cup.teams.length <= 1) return { cup, messages: [] };
  const results = [];
  const winners = [];
  const messages = [];

  for (let i = 0; i < cup.teams.length; i += 2) {
    const a = cup.teams[i];
    const b = cup.teams[i + 1];
    if (!b) {
      winners.push(a);
      continue;
    }
    const playerIsA = a.name === playerTeam?.name;
    const playerIsB = b.name === playerTeam?.name;
    const sim = playerIsA
      ? simulateScore(a, b, true, upgrades)
      : playerIsB
        ? simulateScore(b, a, true, upgrades)
        : simulateScore(a, b, true);
    const scoreA = playerIsB ? sim.goalsB : sim.goalsA;
    const scoreB = playerIsB ? sim.goalsA : sim.goalsB;
    const pensA = playerIsB ? sim.pensB : sim.pensA;
    const pensB = playerIsB ? sim.pensA : sim.pensB;
    const winner = playerIsA
      ? (sim.winner === 'A' ? a : b)
      : playerIsB
        ? (sim.winner === 'A' ? b : a)
        : (sim.winner === 'A' ? a : b);
    winners.push(winner);
    results.push({ teamA: a, teamB: b, scoreA, scoreB, pensA, pensB, winner });
    if (playerIsA || playerIsB) {
      messages.push(`${cup.title}: ${a.name} ${scoreA}-${scoreB} ${b.name}. ${winner.name === playerTeam.name ? 'Sigues vivo.' : 'Quedaste eliminado.'}`);
    }
  }

  const nextCup = {
    ...cup,
    teams: winners,
    results: [results, ...cup.results],
    round: cup.round + 1,
    champion: winners.length === 1 ? winners[0] : null
  };
  if (nextCup.champion) messages.push(`${cup.title}: ${nextCup.champion.name} es campeon.`);
  return { cup: nextCup, messages };
}

function summarizeSeason(season, tables, cups) {
  const divisions = Object.fromEntries(Object.entries(tables).map(([division, table]) => {
    const sorted = [...table].sort(compareTeams);
    return [division, {
      champion: sorted[0],
      runnerUp: sorted[1],
      playoffTeams: sorted.slice(0, 8),
      promoted: division === 'Premier' ? [] : sorted.slice(0, 2),
      relegated: division === 'Ascenso' ? [] : sorted.slice(-2),
      table: sorted
    }];
  }));
  return {
    season,
    divisions,
    cups: cups.map((cup) => ({
      id: cup.id,
      title: cup.title,
      type: cup.type,
      champion: cup.champion,
      runnerUp: cup.results?.[0]?.find((result) => result.winner?.name === cup.champion?.name)
        ? [cup.results[0][0]?.teamA, cup.results[0][0]?.teamB].find((team) => team?.name !== cup.champion?.name)
        : null
    })),
    competitions: []
  };
}

function loadProfiles() {
  try {
    const saved = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveProfiles(profiles) {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profiles));
    return true;
  } catch {
    return false;
  }
}

function makeStoryChapters({ playerTeam, opponent, groupRound, roundIdx, history, standings, worldChampion }) {
  if (!playerTeam) {
    return [
      {
        title: 'Elige un club',
        tag: 'Paso 1',
        text: 'La historia empieza cuando tomas el control de un club. Desde ahi, cada resultado se guarda como parte de tu carrera.'
      },
      {
        title: 'Avanza partido por partido',
        tag: 'Paso 2',
        text: 'Primero juegas 19 jornadas contra todos los clubes de tu division. Los mejores 8 entran a liguilla y los ultimos 2 descienden.'
      }
    ];
  }

  const legend = getLegend(playerTeam);
  const table = standings[playerTeam.group] || [];
  const sorted = [...table].sort(compareTeams);
  const place = sorted.findIndex((team) => team.name === playerTeam.name) + 1;
  const latest = history[0];
  const stage = roundIdx === 0 ? `Jornada ${groupRound + 1}` : getKnockoutRoundName(8);
  const chapters = [
    {
      title: roundIdx === 0 ? 'Mision: subir en la tabla' : 'Mision: sobrevivir la liguilla',
      tag: 'Objetivo actual',
      text: roundIdx === 0
        ? `${playerTeam.name} marcha ${place || '-'} en Superliga ${playerTeam.group}. Jornada ${groupRound + 1} de 19: ${playerTeam.group === 'Premier' ? 'top 8 a liguilla y los ultimos 2 descienden.' : 'top 8 a liguilla, finalistas ascienden y los ultimos 2 descienden.'}`
        : `${playerTeam.name} esta en eliminacion directa. Ganar abre el siguiente capitulo; perder termina tu camino como protagonista.`
    }
  ];

  if (legend) {
    chapters.push({
      title: `Figura: ${legend.player}`,
      tag: 'Leyenda',
      text: `${legend.role}. Su carta fuerte es ${legend.skill}; puede aparecer en momentos importantes del relato.`
    });
  }

  if (latest) {
    chapters.push({
      title: latest.winner === 'p' ? 'La noche que encendio al vestidor' : latest.winner === 'draw' ? 'Un punto con cicatriz' : 'La caida que pide respuesta',
      tag: latest.roundName,
      text: `${latest.teamA.name} ${latest.scoreA} - ${latest.scoreB} ${latest.teamB.name}. ${latest.winner === 'p' ? 'La confianza sube y la directiva empieza a mirar distinto.' : latest.winner === 'draw' ? 'Nada se rompio, pero nada quedo resuelto.' : 'Ahora toca contestar en la cancha.'}`
    });
  }

  chapters.push({
    title: opponent ? `Proximo partido: ${playerTeam.name} vs ${opponent.name}` : 'Proximo partido por definir',
    tag: stage,
    text: roundIdx === 0
      ? groupRound < GROUP_FIXTURE.length - 1 ? 'Juega, gana monedas y mejora ataque o defensa antes del siguiente rival.' : 'Esta es la ultima jornada de liga. Despues se decide la tabla final, liguilla, ascensos y descensos.'
      : 'Prepara al equipo antes de jugar: en eliminacion directa no hay empates ni segundas oportunidades.'
  });

  if (worldChampion) {
    chapters.push({
      title: 'La ultima pagina',
      tag: 'Campeon',
      text: `${worldChampion.name} gano la liguilla. Esta historia ya tiene dueno, pero puede volver a escribirse desde cero.`
    });
  }

  return chapters;
}

export default function App() {
  const [view, setView] = useState('START');
  const [profiles, setProfiles] = useState(loadProfiles);
  const [currentProfileId, setCurrentProfileId] = useState('');
  const [dtNameInput, setDtNameInput] = useState('');
  const [hubTab, setHubTab] = useState('match');
  const [standings, setStandings] = useState(createStandings);
  const [playerTeam, setPlayerTeam] = useState(null);
  const [groupKey, setGroupKey] = useState('');
  const [groupRound, setGroupRound] = useState(0);
  const [opponent, setOpponent] = useState(null);
  const [roundIdx, setRoundIdx] = useState(0);
  const [coins, setCoins] = useState(250);
  const [upgrades, setUpgrades] = useState({ atk: 0, def: 0 });
  const [simMinutes, setSimMinutes] = useState(0);
  const [simScore, setSimScore] = useState({ p: 0, o: 0 });
  const [simPhase, setSimPhase] = useState('REGULAR');
  const [logs, setLogs] = useState([]);
  const [lastResult, setLastResult] = useState(null);
  const [qualifiedTeams, setQualifiedTeams] = useState([]);
  const [knockoutTeams, setKnockoutTeams] = useState([]);
  const [postSeasonOptions, setPostSeasonOptions] = useState([]);
  const [currentCompetition, setCurrentCompetition] = useState(null);
  const [seasonNumber, setSeasonNumber] = useState(1);
  const [seasonCups, setSeasonCups] = useState(() => makeSeasonCups(createStandings()));
  const [cupActivity, setCupActivity] = useState([]);
  const [nextSeasonCups, setNextSeasonCups] = useState([]);
  const [nextSeasonStandings, setNextSeasonStandings] = useState(null);
  const [seasonArchive, setSeasonArchive] = useState([]);
  const [historyTab, setHistoryTab] = useState('club');
  const [roundResults, setRoundResults] = useState([]);
  const [history, setHistory] = useState([]);
  const [worldChampion, setWorldChampion] = useState(null);
  const [spectatorNotice, setSpectatorNotice] = useState('');
  const [currentFarewells, setCurrentFarewells] = useState([]);
  const [career, setCareer] = useState(null);
  const [careerTab, setCareerTab] = useState('squad');
  const [careerMessage, setCareerMessage] = useState('');
  const [storageError, setStorageError] = useState('');
  const timerRef = useRef(null);
  const importInputRef = useRef(null);

  const careerBoost = useMemo(() => getCareerMatchBoost(career, playerTeam), [career, playerTeam]);
  const squadSummary = useMemo(() => getSquadSummary(career?.squad || [], career?.tactics), [career]);
  const playerPower = playerTeam ? Math.round(rating({
    atk: playerTeam.atk + upgrades.atk + careerBoost.atk,
    def: playerTeam.def + upgrades.def + careerBoost.def
  })) : 0;
  const opponentPower = opponent ? Math.round(rating(opponent)) : 0;

  const sortedPlayerGroup = useMemo(() => {
    if (!groupKey) return [];
    return [...(standings[groupKey] || [])].sort(compareTeams);
  }, [standings, groupKey]);

  const storyChapters = useMemo(() => makeStoryChapters({
    playerTeam,
    opponent,
    groupRound,
    roundIdx,
    history,
    standings,
    worldChampion
  }), [playerTeam, opponent, groupRound, roundIdx, history, standings, worldChampion]);
  const currentProfile = profiles.find((profile) => profile.id === currentProfileId);

  useEffect(() => () => clearInterval(timerRef.current), []);

  useEffect(() => {
    setStorageError(saveProfiles(profiles) ? '' : 'No se pudo guardar. Exporta una copia de seguridad antes de continuar.');
  }, [profiles]);

  const makeSnapshot = () => ({
    view: view === 'SIM' ? 'HUB' : view,
    standings,
    playerTeam,
    groupKey,
    groupRound,
    opponent,
    roundIdx,
    coins,
    upgrades,
    lastResult,
    qualifiedTeams,
    knockoutTeams,
    postSeasonOptions,
    currentCompetition,
    hubTab,
    seasonNumber,
    seasonCups,
    cupActivity,
    nextSeasonCups,
    nextSeasonStandings,
    seasonArchive,
    historyTab,
    roundResults,
    history,
    worldChampion,
    spectatorNotice,
    currentFarewells,
    career,
    careerTab
  });

  const restoreSnapshot = (snapshot) => {
    clearInterval(timerRef.current);
    setView(snapshot.view || 'START');
    setStandings(snapshot.standings || createStandings());
    setPlayerTeam(snapshot.playerTeam || null);
    setGroupKey(snapshot.groupKey || '');
    setGroupRound(snapshot.groupRound || 0);
    setOpponent(snapshot.opponent || null);
    setRoundIdx(snapshot.roundIdx || 0);
    setCoins(snapshot.coins ?? 250);
    setUpgrades(snapshot.upgrades || { atk: 0, def: 0 });
    setLastResult(snapshot.lastResult || null);
    setQualifiedTeams(snapshot.qualifiedTeams || []);
    setKnockoutTeams(snapshot.knockoutTeams || []);
    setPostSeasonOptions(snapshot.postSeasonOptions || []);
    setCurrentCompetition(snapshot.currentCompetition || null);
    setHubTab(snapshot.hubTab || 'match');
    setSeasonNumber(snapshot.seasonNumber || 1);
    setSeasonCups(snapshot.seasonCups || makeSeasonCups(snapshot.standings || createStandings()));
    setCupActivity(snapshot.cupActivity || []);
    setNextSeasonCups(snapshot.nextSeasonCups || []);
    setNextSeasonStandings(snapshot.nextSeasonStandings || null);
    setSeasonArchive(snapshot.seasonArchive || []);
    setHistoryTab(snapshot.historyTab || 'club');
    setRoundResults(snapshot.roundResults || []);
    setHistory(snapshot.history || []);
    setWorldChampion(snapshot.worldChampion || null);
    setSpectatorNotice(snapshot.spectatorNotice || '');
    setCurrentFarewells(snapshot.currentFarewells || []);
    setCareer(snapshot.playerTeam ? ensureCareerState(snapshot.career, {
      team: snapshot.playerTeam,
      division: snapshot.groupKey || snapshot.playerTeam.group,
      season: snapshot.seasonNumber || 1,
      allTeams: getAllTeams(snapshot.standings || GROUPS_DATA)
    }) : null);
    setCareerTab(snapshot.careerTab || 'squad');
    setCareerMessage('');
  };

  useEffect(() => {
    if (!currentProfileId) return;
    const snapshot = makeSnapshot();
    setProfiles((items) => items.map((profile) => (
      profile.id === currentProfileId
        ? {
          ...profile,
          updatedAt: Date.now(),
          summary: playerTeam ? `${playerTeam.name} · T${seasonNumber} · J${groupRound + 1}` : 'Sin club',
          snapshot
        }
        : profile
    )));
  }, [
    currentProfileId, view, standings, playerTeam, groupKey, groupRound, opponent,
    roundIdx, coins, upgrades, lastResult, qualifiedTeams, knockoutTeams,
    postSeasonOptions, currentCompetition, hubTab, seasonNumber, seasonCups, cupActivity,
    nextSeasonCups, nextSeasonStandings, seasonArchive, historyTab, roundResults, history,
    worldChampion, spectatorNotice, currentFarewells, career, careerTab
  ]);

  useEffect(() => {
    if (!worldChampion || !currentCompetition || !roundResults.length) return;
    const finalistA = roundResults[0]?.teamA;
    const finalistB = roundResults[0]?.teamB;
    const runnerUp = [finalistA, finalistB].find((team) => team?.name !== worldChampion.name) || null;
    setSeasonArchive((records) => records.map((record) => {
      if (record.season !== seasonNumber) return record;
      const entry = {
        id: currentCompetition.id,
        title: currentCompetition.title,
        type: currentCompetition.type,
        champion: worldChampion,
        runnerUp
      };
      return {
        ...record,
        competitions: [entry, ...(record.competitions || []).filter((item) => item.id !== entry.id)]
      };
    }));
    const playerReachedFinal = [finalistA, finalistB].some((team) => team?.name === playerTeam?.name);
    setCareer((current) => recordCareerCompetition(current, {
      id: currentCompetition.id,
      title: currentCompetition.title,
      season: seasonNumber,
      champion: worldChampion.name === playerTeam?.name,
      runnerUp: playerReachedFinal && worldChampion.name !== playerTeam?.name
    }));
  }, [worldChampion, currentCompetition, roundResults, seasonNumber, playerTeam]);

  const createProfile = () => {
    const name = dtNameInput.trim();
    if (!name) return;
    clearInterval(timerRef.current);
    const id = `${Date.now()}`;
    const table = createStandings();
    setProfiles((items) => [{
      id,
      name,
      updatedAt: Date.now(),
      summary: 'Sin club',
      snapshot: null
    }, ...items]);
    setCurrentProfileId(id);
    setDtNameInput('');
    setStandings(table);
    setPlayerTeam(null);
    setGroupKey('');
    setGroupRound(0);
    setHubTab('match');
    setOpponent(null);
    setRoundIdx(0);
    setCoins(250);
    setUpgrades({ atk: 0, def: 0 });
    setLastResult(null);
    setQualifiedTeams([]);
    setKnockoutTeams([]);
    setPostSeasonOptions([]);
    setCurrentCompetition(null);
    setSeasonNumber(1);
    setSeasonCups(makeSeasonCups(table));
    setCupActivity([]);
    setNextSeasonCups([]);
    setNextSeasonStandings(null);
    setSeasonArchive([]);
    setHistoryTab('club');
    setRoundResults([]);
    setHistory([]);
    setWorldChampion(null);
    setSpectatorNotice('');
    setCurrentFarewells([]);
    setCareer(null);
    setCareerTab('squad');
    setCareerMessage('');
    setView('SELECT_TEAM');
  };

  const loadProfile = (profile) => {
    setCurrentProfileId(profile.id);
    if (profile.snapshot) {
      restoreSnapshot(profile.snapshot);
    } else {
      setView('SELECT_TEAM');
    }
  };

  const exportProfile = (profile) => {
    const payload = JSON.stringify({
      app: 'SUPERLIGA',
      version: 2,
      exportedAt: new Date().toISOString(),
      profile
    }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `superliga-${profile.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'dt'}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importProfile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const payload = JSON.parse(String(reader.result || ''));
        if (payload?.app !== 'SUPERLIGA' || !payload?.profile?.name) throw new Error('invalid');
        const imported = {
          ...payload.profile,
          id: `${Date.now()}`,
          name: `${payload.profile.name} (importado)`,
          updatedAt: Date.now()
        };
        setProfiles((items) => [imported, ...items]);
        setStorageError('Copia importada correctamente.');
      } catch {
        setStorageError('El archivo no corresponde a una partida válida de SUPERLIGA.');
      }
    };
    reader.readAsText(file);
  };

  const removeProfile = (profile) => {
    if (!window.confirm(`¿Eliminar definitivamente la carrera de ${profile.name}?`)) return;
    setProfiles((items) => items.filter((item) => item.id !== profile.id));
    if (profile.id === currentProfileId) setCurrentProfileId('');
  };

  const openProfileManager = () => {
    clearInterval(timerRef.current);
    setView('PROFILES');
  };

  const openHistory = (tab = 'club') => {
    clearInterval(timerRef.current);
    setHistoryTab(tab);
    setView('HISTORY');
  };

  const resetState = () => {
    clearInterval(timerRef.current);
    setView('START');
    setHubTab('match');
    setStandings(createStandings());
    setPlayerTeam(null);
    setGroupKey('');
    setGroupRound(0);
    setOpponent(null);
    setRoundIdx(0);
    setCoins(250);
    setUpgrades({ atk: 0, def: 0 });
    setLastResult(null);
    setQualifiedTeams([]);
    setKnockoutTeams([]);
    setPostSeasonOptions([]);
    setCurrentCompetition(null);
    setSeasonNumber(1);
    setSeasonCups(makeSeasonCups(createStandings()));
    setCupActivity([]);
    setNextSeasonCups([]);
    setNextSeasonStandings(null);
    setSeasonArchive([]);
    setHistoryTab('club');
    setRoundResults([]);
    setHistory([]);
    setWorldChampion(null);
    setSpectatorNotice('');
    setCurrentFarewells([]);
    setCareer(null);
    setCareerTab('squad');
    setCareerMessage('');
  };

  const registerFarewells = (teams, stage) => {
    const farewells = teams
      .filter((team) => getLegend(team))
      .map((team) => ({ team, stage, legend: getLegend(team) }));
    setCurrentFarewells(farewells);
  };

  const selectTeam = (team, group) => {
    const table = createStandings();
    const chosen = table[group].find((entry) => entry.name === team.name);
    setStandings(table);
    setPlayerTeam(chosen);
    setGroupKey(group);
    setGroupRound(0);
    setHubTab('match');
    setRoundIdx(0);
    setOpponent(getPlayerOpponent(group, 0, chosen, table));
    setHistory([]);
    setPostSeasonOptions([]);
    setCurrentCompetition(null);
    setSeasonCups(makeSeasonCups(table));
    setCupActivity([]);
    setNextSeasonCups([]);
    setNextSeasonStandings(null);
    setSeasonArchive([]);
    setHistoryTab('club');
    setCareer(createCareerState({ team: chosen, division: group, season: 1, allTeams: getAllTeams(table) }));
    setCareerTab('squad');
    setCareerMessage('');
    setView('HUB');
  };

  const getPlayerOpponent = (group, round, selected = playerTeam, sourceStandings = standings) => {
    const teams = sourceStandings[group] || [];
    const playerIndex = teams.findIndex((team) => team.name === selected.name);
    if (playerIndex < 0) return null;
    const pair = GROUP_FIXTURE[round].find(([a, b]) => a === playerIndex || b === playerIndex);
    if (!pair) return null;
    return { ...teams[pair[0] === playerIndex ? pair[1] : pair[0]], group };
  };

  const startSimulation = () => {
    if (!playerTeam || !opponent) return;
    clearInterval(timerRef.current);
    const knockout = roundIdx > 0;
    const result = simulateScore(playerTeam, opponent, knockout, {
      atk: upgrades.atk + careerBoost.atk,
      def: upgrades.def + careerBoost.def
    });
    const events = makeEvents(playerTeam, opponent, result);
    const maxMinute = knockout && (result.pensA !== null || result.goalsA !== result.regularA || result.goalsB !== result.regularB) ? 120 : 90;
    let current = 0;
    let pGoalsShown = 0;
    let oGoalsShown = 0;

    setSimMinutes(0);
    setSimScore({ p: 0, o: 0 });
    setSimPhase('REGULAR');
    setLogs([{ time: 0, kind: 'atmosphere', text: 'Los clubes saltan al campo. La aficion aprieta y se siente la presion de la Superliga.' }]);
    setView('SIM');

    timerRef.current = setInterval(() => {
      current += 1;
      setSimMinutes(Math.min(current, maxMinute));
      if (current === 45) setSimPhase('DESCANSO');
      if (current === 46) setSimPhase('REGULAR');
      if (current > 90) setSimPhase('EXTRA');

      const due = events.filter((event) => event.minute === current);
      if (due.length) {
        due.forEach((event) => {
          if (event.kind === 'goal' && event.team === 'A') pGoalsShown += 1;
          if (event.kind === 'goal' && event.team === 'B') oGoalsShown += 1;
        });
        setSimScore({ p: pGoalsShown, o: oGoalsShown });
        setLogs((prev) => [...due.map((event) => ({ time: event.minute, kind: event.kind, text: event.text })), ...prev].slice(0, 18));
      }

      if (current >= maxMinute) {
        clearInterval(timerRef.current);
        if (result.pensA !== null) setSimPhase('PENALTIES');
        setSimScore({ p: result.goalsA, o: result.goalsB });
        setLogs((prev) => [{ time: maxMinute, kind: 'final', text: 'Silbatazo final. El resultado ya está escrito.' }, ...prev].slice(0, 18));
        setTimeout(() => finishPlayerMatch(result), 1600);
      }
    }, 230);
  };

  const finishPlayerMatch = (result) => {
    const winner = result.winner === 'A' ? 'p' : result.winner === 'B' ? 'o' : 'draw';
    const earned = {
      goals: result.goalsA * 50,
      result: winner === 'p' ? 300 : winner === 'draw' ? 120 : 40,
      cleanSheet: result.goalsB === 0 ? 80 : 0
    };
    earned.total = earned.goals + earned.result + earned.cleanSheet;
    setCoins((value) => value + earned.total);

    const matchResult = {
      teamA: playerTeam,
      teamB: opponent,
      scoreA: result.goalsA,
      scoreB: result.goalsB,
      pensA: result.pensA,
      pensB: result.pensB,
      winner,
      earned,
      roundName: roundIdx === 0 ? ROUND_NAMES[0] : getKnockoutRoundName(knockoutTeams.length)
    };

    if (roundIdx === 0) applyGroupRound(matchResult);
    setCareer((current) => processCareerMatch(current, matchResult, seasonNumber, roundIdx === 0 ? groupRound + 1 : `K${roundIdx}`));
    setLastResult(matchResult);
    setHistory((prev) => [matchResult, ...prev]);
    setView('RESULT');
  };

  const applyGroupRound = (playerResult) => {
    setStandings((prev) => {
      const next = clone(prev);
      const table = next[groupKey];
      recordMatch(table, playerTeam, opponent, playerResult.scoreA, playerResult.scoreB);

      const teams = table;
      const playerIndex = teams.findIndex((team) => team.name === playerTeam.name);
      GROUP_FIXTURE[groupRound].forEach(([aIdx, bIdx]) => {
        if (aIdx === playerIndex || bIdx === playerIndex) return;
        const a = teams[aIdx];
        const b = teams[bIdx];
        if (!a || !b) return;
        const sim = simulateScore(a, b);
        recordMatch(table, a, b, sim.goalsA, sim.goalsB);
      });
      next[groupKey] = table;
      return next;
    });
  };

  const advanceSeasonCups = (completedRound) => {
    const messages = [];
    setSeasonCups((cups) => cups.map((cup) => {
      const dates = CUP_ROUND_DATES[cup.type] || [];
      if (!dates.includes(completedRound) || cup.champion) return cup;
      const played = playCupRound(cup, playerTeam, {
        atk: upgrades.atk + careerBoost.atk,
        def: upgrades.def + careerBoost.def
      });
      messages.push(...played.messages);
      return played.cup;
    }));
    if (messages.length) {
      setCupActivity((prev) => [
        ...messages.map((text) => ({ round: completedRound, text })),
        ...prev
      ].slice(0, 8));
    }
  };

  const finishAllGroups = () => {
    const finalTables = clone(standings);
    Object.entries(finalTables).forEach(([group, table]) => {
      for (let round = 0; round < GROUP_FIXTURE.length; round += 1) {
        GROUP_FIXTURE[round].forEach(([aIdx, bIdx]) => {
          const a = table[aIdx];
          const b = table[bIdx];
          if (!a || !b) return;
          const alreadyPlayed = group === groupKey && round <= groupRound;
          if (!alreadyPlayed) {
            const sim = simulateScore(a, b);
            recordMatch(table, a, b, sim.goalsA, sim.goalsB);
          }
        });
      }
    });

    const options = makePostSeasonOptions(finalTables, groupKey);
    const liguillaTeams = options[0].teams;
    const nextCups = makeSeasonCups(finalTables);
    const promotedRelegatedTables = buildNextSeasonStandings(finalTables);
    const eliminatedInGroups = [...finalTables[groupKey]]
      .sort(compareTeams)
      .filter((team) => !liguillaTeams.some((qualifiedTeam) => qualifiedTeam.name === team.name));
    const playerTable = [...finalTables[groupKey]].sort(compareTeams);
    const finalPosition = playerTable.findIndex((team) => team.name === playerTeam.name) + 1;

    setStandings(finalTables);
    setPostSeasonOptions(options);
    setQualifiedTeams(liguillaTeams);
    setKnockoutTeams([]);
    setNextSeasonCups(nextCups);
    setNextSeasonStandings(promotedRelegatedTables);
    setSeasonArchive((records) => [
      summarizeSeason(seasonNumber, finalTables, seasonCups),
      ...records.filter((record) => record.season !== seasonNumber)
    ]);
    setCareer((current) => completeCareerSeason(current, {
      season: seasonNumber,
      finalPosition,
      champion: finalPosition === 1,
      promoted: groupKey !== 'Premier' && finalPosition <= 2,
      relegated: groupKey !== 'Ascenso' && finalPosition > 18,
      allTeams: getAllTeams(finalTables)
    }));
    registerFarewells(eliminatedInGroups, 'temporada regular');
    setCoins((value) => value + 500);
    setView('QUALIFIED_SUMMARY');
  };

  const playOutKnockoutRound = () => {
    const results = [];
    const winners = [];
    const eliminated = [];
    for (let i = 0; i < knockoutTeams.length; i += 2) {
      const a = knockoutTeams[i];
      const b = knockoutTeams[i + 1];
      if (!b) {
        winners.push(a);
        continue;
      }
      if ([a.name, b.name].includes(playerTeam.name)) {
        const playerWon = lastResult.winner === 'p';
        results.push({
          teamA: a,
          teamB: b,
          scoreA: a.name === playerTeam.name ? lastResult.scoreA : lastResult.scoreB,
          scoreB: b.name === playerTeam.name ? lastResult.scoreA : lastResult.scoreB,
          pensA: a.name === playerTeam.name ? lastResult.pensA : lastResult.pensB,
          pensB: b.name === playerTeam.name ? lastResult.pensA : lastResult.pensB,
          winner: playerWon ? playerTeam : opponent
        });
        winners.push(playerWon ? playerTeam : opponent);
        eliminated.push(playerWon ? opponent : playerTeam);
      } else {
        const sim = simulateScore(a, b, true);
        const winner = sim.winner === 'A' ? a : b;
        results.push({ teamA: a, teamB: b, scoreA: sim.goalsA, scoreB: sim.goalsB, pensA: sim.pensA, pensB: sim.pensB, winner });
        winners.push(winner);
        eliminated.push(winner.name === a.name ? b : a);
      }
    }

    registerFarewells(eliminated, ROUND_LABELS[knockoutTeams.length] || 'eliminatorias');
    setRoundResults(results);
    setKnockoutTeams(winners);
    return winners;
  };

  const beginSpectatorMode = (teams, notice = '') => {
    setKnockoutTeams(teams);
    setRoundResults([]);
    setSpectatorNotice(notice);
    if (!notice) setCurrentFarewells([]);
    setView('SPECTATOR_BRACKET');
  };

  const startPostSeasonCompetition = (competition) => {
    const bracket = buildBracket(competition.teams);
    const playerQualified = competition.teams.some((team) => team.name === playerTeam.name);
    setCurrentCompetition(competition);
    setQualifiedTeams(competition.teams);
    setRoundResults([]);
    setCurrentFarewells([]);
    setWorldChampion(null);
    setRoundIdx(1);

    if (playerQualified) {
      const playerIndex = bracket.findIndex((team) => team.name === playerTeam.name);
      const nextOpponent = bracket[playerIndex % 2 === 0 ? playerIndex + 1 : playerIndex - 1];
      setKnockoutTeams(bracket);
      setOpponent(nextOpponent);
      setSpectatorNotice('');
      setView('HUB');
    } else {
      setOpponent(null);
      beginSpectatorMode(
        bracket,
        `${playerTeam.name} no clasifico a ${competition.title}. Puedes seguirla como espectador.`
      );
    }
  };

  const simulateSpectatorRound = () => {
    const results = [];
    const winners = [];
    const eliminated = [];
    for (let i = 0; i < knockoutTeams.length; i += 2) {
      const a = knockoutTeams[i];
      const b = knockoutTeams[i + 1];
      if (!b) {
        winners.push(a);
        continue;
      }
      const sim = simulateScore(a, b, true);
      const winner = sim.winner === 'A' ? a : b;
      winners.push(winner);
      eliminated.push(winner.name === a.name ? b : a);
      results.push({ teamA: a, teamB: b, scoreA: sim.goalsA, scoreB: sim.goalsB, pensA: sim.pensA, pensB: sim.pensB, winner });
    }

    registerFarewells(eliminated, ROUND_LABELS[knockoutTeams.length] || 'eliminatorias');
    setRoundResults(results);
    setKnockoutTeams(winners);
    if (winners.length === 1) setWorldChampion(winners[0]);
    setSpectatorNotice('');
    setView('SPECTATOR_RESULTS');
  };

  const continueSpectatorMode = () => {
    if (knockoutTeams.length <= 1) {
      setView('OVER');
      return;
    }
    setRoundResults([]);
    setCurrentFarewells([]);
    setView('SPECTATOR_BRACKET');
  };

  const continueTournament = () => {
    if (roundIdx === 0) {
      advanceSeasonCups(groupRound + 1);
      if (groupRound < GROUP_FIXTURE.length - 1) {
        const nextRound = groupRound + 1;
        setGroupRound(nextRound);
        setOpponent(getPlayerOpponent(groupKey, nextRound));
        setView('HUB');
      } else {
        finishAllGroups();
      }
      return;
    }

    if (lastResult.winner !== 'p') {
      const winners = playOutKnockoutRound();
      if (winners.length === 1) setWorldChampion(winners[0]);
      setSpectatorNotice(getLegend(playerTeam)
        ? `${getLegend(playerTeam).player} se despide de ${currentCompetition?.title || 'la eliminatoria'}. ${getLegend(playerTeam).role}.`
        : `Tu club quedo eliminado de ${currentCompetition?.title || 'la eliminatoria'}. Se completa la ronda y puedes seguir el bracket como espectador.`);
      setView('SPECTATOR_RESULTS');
      return;
    }

    const winners = playOutKnockoutRound();
    if (winners.length === 1) {
      setWorldChampion(playerTeam);
      setView('OVER');
    } else {
      setView('KNOCKOUT_RESULTS');
    }
  };

  const prepareNextKnockout = () => {
    const nextRoundIdx = roundIdx + 1;
    const playerIndex = knockoutTeams.findIndex((team) => team.name === playerTeam.name);
    const nextOpponent = knockoutTeams[playerIndex % 2 === 0 ? playerIndex + 1 : playerIndex - 1];
    setRoundIdx(nextRoundIdx);
    setOpponent(nextOpponent);
    setCoins((value) => value + 500);
    setView('HUB');
  };

  const upgrade = (type) => {
    const level = upgrades[type] / 5;
    const cost = Math.floor(120 * Math.pow(level + 1, 1.55));
    if (coins < cost || level >= 8) return;
    setCoins((value) => value - cost);
    setUpgrades((value) => ({ ...value, [type]: value[type] + 5 }));
  };

  const applyCareerAction = (action) => {
    const result = action();
    setCareerMessage(result.error || 'Operación completada correctamente.');
    if (!result.error) setCareer(result.career);
  };

  const handleBuyPlayer = (playerId) => applyCareerAction(() => buyPlayer(career, playerId));
  const handleSignFreeAgent = (playerId) => applyCareerAction(() => signFreeAgent(career, playerId));
  const handleSellPlayer = (playerId) => applyCareerAction(() => sellPlayer(career, playerId));
  const handleRenewPlayer = (playerId) => applyCareerAction(() => renewPlayer(career, playerId));
  const handleToggleStarter = (playerId) => applyCareerAction(() => toggleCareerStarter(career, playerId));
  const handlePlayerTraining = (playerId, focus) => applyCareerAction(() => setPlayerTrainingFocus(career, playerId, focus));
  const handlePromoteYouth = (playerId) => applyCareerAction(() => promoteAcademyPlayer(career, playerId));
  const handleReleaseYouth = (playerId) => applyCareerAction(() => releaseAcademyPlayer(career, playerId));
  const handleFacilityUpgrade = (key) => applyCareerAction(() => upgradeFacility(career, key));
  const handleAcceptOffer = (offerId) => applyCareerAction(() => acceptJobOffer(career, offerId));
  const handleUnlockLegend = (legendId) => applyCareerAction(() => unlockLegend(career, legendId));
  const handleTactics = (changes) => applyCareerAction(() => updateCareerTactics(career, changes));

  const openCareerCenter = (tab = 'squad') => {
    setCareerTab(tab);
    setCareerMessage('');
    setView('CAREER');
  };

  const startNextSeason = () => {
    const table = nextSeasonStandings || buildNextSeasonStandings(standings);
    const nextSeason = seasonNumber + 1;
    const nextTeamName = career?.pendingClubChange?.teamName || playerTeam.name;
    const nextGroup = findTeamDivision(table, nextTeamName) || groupKey;
    const chosen = table[nextGroup].find((entry) => entry.name === nextTeamName) || table[nextGroup][0];
    const destination = { ...chosen, division: nextGroup };
    setSeasonNumber(nextSeason);
    setStandings(table);
    setPlayerTeam(chosen);
    setGroupKey(nextGroup);
    setGroupRound(0);
    setHubTab('match');
    setRoundIdx(0);
    setOpponent(getPlayerOpponent(nextGroup, 0, chosen, table));
    setLastResult(null);
    setQualifiedTeams([]);
    setKnockoutTeams([]);
    setPostSeasonOptions([]);
    setCurrentCompetition(null);
    setRoundResults([]);
    setHistory([]);
    setWorldChampion(null);
    setSpectatorNotice('');
    setCurrentFarewells([]);
    setSeasonCups(nextSeasonCups.length ? nextSeasonCups : makeSeasonCups(table));
    setCupActivity([]);
    setNextSeasonCups([]);
    setNextSeasonStandings(null);
    setCareer((current) => startNextCareerSeason(current, {
      season: nextSeason,
      allTeams: getAllTeams(table),
      team: destination
    }));
    setCareerMessage('');
    setView('HUB');
  };

  return (
    <main className="app-shell">
      <section className="phone-frame">
        {view === 'START' && (
          <div className="screen center-screen hero">
            <div className="hero-glow" />
            <Trophy className="hero-icon" />
            <p className="eyebrow">Modo carrera</p>
            <h1>SUPERLIGA</h1>
            <p className="hero-copy">Elige club, juega 19 jornadas, disputa copas durante la temporada y clasifica torneos para la siguiente campaña.</p>
            {currentProfile && <p className="profile-chip">DT {currentProfile.name} · {currentProfile.summary}</p>}
            <button className="primary-button" onClick={() => (currentProfile ? loadProfile(currentProfile) : setView('PROFILES'))}>
              <Play size={19} fill="currentColor" /> {currentProfileId ? 'Continuar carrera' : 'Crear perfil DT'}
            </button>
            <button className="secondary-button hero-secondary" onClick={openProfileManager}>
              <Users size={18} /> Perfiles guardados <ChevronRight size={17} />
            </button>
          </div>
        )}

        {view === 'PROFILES' && (
          <div className="screen scroll-screen">
            <header className="screen-header">
              <div>
                <p className="eyebrow">Modo carrera</p>
                <h2>Perfiles DT</h2>
              </div>
              <Users className="header-icon" />
            </header>

            <article className="profile-create-card">
              <h3>Crear nuevo perfil</h3>
              <input
                value={dtNameInput}
                onChange={(event) => setDtNameInput(event.target.value)}
                placeholder="Nombre del DT"
                maxLength={24}
              />
              <button className="primary-button" onClick={createProfile}>
                <Play size={18} fill="currentColor" /> Crear carrera
              </button>
              <button className="secondary-button" onClick={() => importInputRef.current?.click()}>
                <Upload size={18} /> Importar copia de carrera <ChevronRight size={17} />
              </button>
              <input className="file-input" ref={importInputRef} type="file" accept="application/json,.json" onChange={importProfile} />
            </article>

            {storageError && <p className={`career-message ${storageError.includes('correctamente') ? 'success' : ''}`}>{storageError}</p>}

            <div className="profile-list">
              {profiles.length === 0 && <p className="empty-text">Aun no hay perfiles guardados.</p>}
              {profiles.map((profile) => (
                <article className="profile-row" key={profile.id}>
                  <button className="profile-card" onClick={() => loadProfile(profile)}>
                    <span>
                      <b>{profile.name}</b>
                      <small>{profile.summary || 'Sin club'} · {new Date(profile.updatedAt).toLocaleDateString()}</small>
                    </span>
                    <ChevronRight size={18} />
                  </button>
                  <div>
                    <button title="Exportar partida" onClick={() => exportProfile(profile)}><Download size={16} /></button>
                    <button className="danger" title="Eliminar partida" onClick={() => removeProfile(profile)}><Trash2 size={16} /></button>
                  </div>
                </article>
              ))}
            </div>

            <button className="secondary-button sticky-action" onClick={() => setView('START')}>
              <Home size={18} /> Volver <ChevronRight size={17} />
            </button>
          </div>
        )}

        {view === 'HISTORY' && (
          <div className="screen scroll-screen">
            <header className="screen-header">
              <div>
                <p className="eyebrow">Archivo de carrera</p>
                <h2>{historyTab === 'club' ? playerTeam?.name || 'Tu club' : 'Temporadas'}</h2>
              </div>
              <Trophy className="header-icon" />
            </header>
            <div className="segmented-tabs">
              <button className={historyTab === 'club' ? 'active' : ''} onClick={() => setHistoryTab('club')}>Club</button>
              <button className={historyTab === 'global' ? 'active' : ''} onClick={() => setHistoryTab('global')}>Liga</button>
            </div>
            {historyTab === 'club' ? (
              <ClubHistory records={seasonArchive} team={playerTeam} />
            ) : (
              <LeagueHistory records={seasonArchive} />
            )}
            <button className="secondary-button sticky-action" onClick={() => setView(playerTeam ? 'HUB' : 'START')}>
              <Home size={18} /> Volver <ChevronRight size={17} />
            </button>
          </div>
        )}

        {view === 'STORY' && (
          <div className="screen scroll-screen story-screen">
            <header className="screen-header">
              <div>
                <p className="eyebrow">Modo historia</p>
                <h2>{playerTeam ? `La ruta de ${playerTeam.name}` : 'La copa espera'}</h2>
              </div>
              <BookOpen className="header-icon" />
            </header>

            {playerTeam && (
              <article className="story-hero">
                <ClubLogo team={playerTeam} />
                <div>
                  <span>{roundIdx === 0 ? `${ROUND_NAMES[0]} ${groupRound + 1}/19` : currentCompetition?.title || getKnockoutRoundName(knockoutTeams.length)}</span>
                  <strong>{opponent ? `Proximo rival: ${opponent.name}` : 'Destino por definir'}</strong>
                </div>
              </article>
            )}

            {playerTeam && (
              <section className="story-status">
                <div>
                  <small>Tu papel</small>
                  <strong>Protagonista</strong>
                </div>
                <div>
                  <small>Meta</small>
                  <strong>{roundIdx === 0 ? 'Top 8' : 'Ganar ronda'}</strong>
                </div>
                <div>
                  <small>Partidos</small>
                  <strong>{history.length}</strong>
                </div>
              </section>
            )}

            <div className="story-timeline">
              {storyChapters.map((chapter, index) => (
                <article className="story-chapter" key={`${chapter.title}-${index}`}>
                  <small>{chapter.tag}</small>
                  <h3>{chapter.title}</h3>
                  <p>{chapter.text}</p>
                </article>
              ))}
            </div>

            <div className="action-stack story-actions">
              {!playerTeam ? (
                <button className="primary-button" onClick={() => setView('SELECT_TEAM')}>
                  <Play size={18} fill="currentColor" /> Elegir protagonista
                </button>
              ) : (
                <button className="primary-button green" onClick={() => setView(opponent ? 'HUB' : 'OVER')}>
                  <Calendar size={18} /> Volver al torneo
                </button>
              )}
              <button className="secondary-button" onClick={() => setView(playerTeam ? 'HUB' : 'START')}>
                <Home size={18} /> Regresar <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}

        {view === 'SELECT_TEAM' && (
          <div className="screen scroll-screen">
            <header className="screen-header">
              <div>
                <p className="eyebrow">3 divisiones · 60 clubes</p>
                <h2>Elige tu club</h2>
              </div>
              <Users className="header-icon" />
            </header>
            <div className="group-list">
              {Object.entries(GROUPS_DATA).map(([group, teams]) => (
                <article className="group-card" key={group}>
                  <h3>Superliga {group}</h3>
                  <div className="team-grid">
                    {teams.map((team) => (
                      <button className="team-pick" key={team.name} onClick={() => selectTeam(team, group)}>
                        <ClubLogo team={team} />
                        <span>{team.name}</span>
                        <small>{Math.round(rating(team))}</small>
                      </button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {['HUB', 'TRAIN', 'CAREER'].includes(view) && playerTeam && (
          <TopBar playerTeam={playerTeam} coins={coins} upgrades={upgrades} />
        )}

        {view === 'HUB' && playerTeam && opponent && (
          <div className="screen scroll-screen compact">
            <div className="round-pill">
              T{seasonNumber} · {roundIdx === 0 ? `${ROUND_NAMES[0]} ${groupRound + 1}/19` : `${currentCompetition?.title || 'Eliminatoria'} · ${getKnockoutRoundName(knockoutTeams.length)}`}
            </div>

            <div className="segmented-tabs hub-tabs">
              <button className={hubTab === 'match' ? 'active' : ''} onClick={() => setHubTab('match')}>Partido</button>
              <button className={hubTab === 'table' ? 'active' : ''} onClick={() => setHubTab('table')}>Tabla</button>
              <button className={hubTab === 'cups' ? 'active' : ''} onClick={() => setHubTab('cups')}>Copas</button>
              <button className={hubTab === 'career' ? 'active' : ''} onClick={() => setHubTab('career')}>DT</button>
            </div>

            {hubTab === 'match' && (
              <>
                <article className="match-card">
                  <p className="eyebrow">Siguiente rival</p>
                  <div className="versus">
                    <TeamFace team={playerTeam} value={playerPower} label="Potencia" boost />
                    <strong>VS</strong>
                    <TeamFace team={opponent} value={opponentPower} label="Potencia" />
                  </div>
                </article>
                {(getLegend(playerTeam) || getLegend(opponent)) && (
                  <LegacyCard teams={[playerTeam, opponent]} />
                )}
                <div className="stat-strip">
                  <div><Gauge size={16} /><span>Ataque {playerTeam.atk + upgrades.atk}</span></div>
                  <div><Shield size={16} /><span>Defensa {playerTeam.def + upgrades.def}</span></div>
                  <div><Medal size={16} /><span>{history.length} PJ</span></div>
                </div>
                <div className="action-stack">
                  <button className="secondary-button" onClick={() => setView('TRAIN')}>
                    <TrendingUp size={18} /> Mejorar equipo <ChevronRight size={17} />
                  </button>
                  <button className="primary-button green" onClick={startSimulation}>
                    <Calendar size={18} /> Jugar partido
                  </button>
                </div>
              </>
            )}

            {hubTab === 'table' && roundIdx === 0 && (
              <StandingsCard teams={sortedPlayerGroup} playerTeam={playerTeam} />
            )}

            {hubTab === 'cups' && (
              <>
                {roundIdx === 0 ? (
                  <SeasonCupsCard cups={seasonCups} activity={cupActivity} currentRound={groupRound + 1} />
                ) : (
                  <BracketPreview teams={knockoutTeams} />
                )}
                {postSeasonOptions.length > 0 && (
                  <button className="secondary-button" onClick={() => setView('QUALIFIED_SUMMARY')}>
                    <Trophy size={18} /> Ver postemporada <ChevronRight size={17} />
                  </button>
                )}
              </>
            )}

            {hubTab === 'career' && (
              <div className="action-stack">
                <StoryBeat chapter={storyChapters[0]} />
                {career && (
                  <article className="career-preview">
                    <div>
                      <span><UserRound size={15} /> Plantilla</span>
                      <b>{squadSummary.squadSize} jugadores · MED {squadSummary.overall}</b>
                    </div>
                    <div>
                      <span><Wallet size={15} /> Presupuesto</span>
                      <b>{formatMoney(career.finances.transferBudget)}</b>
                    </div>
                    <div>
                      <span><Star size={15} /> Reputación DT</span>
                      <b>{career.manager.reputation}/100</b>
                    </div>
                    <button className="primary-button green" onClick={() => openCareerCenter('squad')}>
                      <BriefcaseBusiness size={18} /> Gestionar carrera
                    </button>
                  </article>
                )}
                <button className="secondary-button" onClick={() => openHistory('club')}>
                  <Trophy size={18} /> Historial <ChevronRight size={17} />
                </button>
                <button className="secondary-button" onClick={openProfileManager}>
                  <Users size={18} /> Cambiar DT <ChevronRight size={17} />
                </button>
              </div>
            )}
          </div>
        )}

        {view === 'CAREER' && career && (
          <CareerCenter
            career={career}
            seasonNumber={seasonNumber}
            tab={careerTab}
            setTab={setCareerTab}
            message={careerMessage}
            clearMessage={() => setCareerMessage('')}
            summary={squadSummary}
            onBuy={handleBuyPlayer}
            onSignFreeAgent={handleSignFreeAgent}
            onSell={handleSellPlayer}
            onRenew={handleRenewPlayer}
            onToggleStarter={handleToggleStarter}
            onPlayerTraining={handlePlayerTraining}
            onPromoteYouth={handlePromoteYouth}
            onReleaseYouth={handleReleaseYouth}
            onTactics={handleTactics}
            onUpgrade={handleFacilityUpgrade}
            onAcceptOffer={handleAcceptOffer}
            onUnlockLegend={handleUnlockLegend}
            onBack={() => setView(career.completedSeason === seasonNumber ? 'OVER' : 'HUB')}
          />
        )}

        {view === 'SIM' && (
          <div className="screen sim-screen">
            <div className="stadium-strip">
              <Activity size={15} />
              <span>Transmisión en vivo · Ambiente de Superliga</span>
            </div>
            <div className="scoreboard">
              <TeamBadge team={playerTeam} />
              <div className="score-center">
                <strong>{simScore.p} - {simScore.o}</strong>
                <span><Timer size={13} /> {simPhase === 'PENALTIES' ? 'Penaltis' : `${simMinutes}'`}</span>
                <em>{simPhase === 'DESCANSO' ? 'Descanso' : simPhase === 'EXTRA' ? 'Prórroga' : simPhase === 'PENALTIES' ? 'Tanda decisiva' : 'Tiempo regular'}</em>
              </div>
              <TeamBadge team={opponent} />
            </div>
            <div className="log-list">
              {logs.length === 0 && <p className="empty-text">Calentando motores...</p>}
              {logs.map((log, index) => (
                <div className={`log-row ${log.kind || 'note'} ${index === 0 ? 'fresh' : ''}`} key={`${log.time}-${log.text}-${index}`}>
                  <b>{log.time === 120 ? '120' : `${log.time}'`}</b>
                  <span>{log.text}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'RESULT' && lastResult && (
          <div className="screen center-screen result-screen">
            <Trophy className={lastResult.winner === 'p' ? 'result-trophy win' : 'result-trophy'} />
            <p className="eyebrow">{lastResult.roundName}</p>
            <h2>{lastResult.scoreA} - {lastResult.scoreB}</h2>
            {lastResult.pensA !== null && <p className="penalty-line">Penaltis: {lastResult.pensA} - {lastResult.pensB}</p>}
            <p className="result-copy">{lastResult.winner === 'p' ? 'Victoria clave.' : lastResult.winner === 'draw' ? 'Empate trabajado.' : 'Toca levantarse.'}</p>

            <StoryBeat chapter={storyChapters.find((chapter) => chapter.tag === lastResult.roundName) || storyChapters[0]} compact />

            <article className="coins-card">
              <div><span>Goles</span><b>+{lastResult.earned.goals}</b></div>
              <div><span>Resultado</span><b>+{lastResult.earned.result}</b></div>
              <div><span>Portería a cero</span><b>+{lastResult.earned.cleanSheet}</b></div>
              <footer><Coins size={18} /> +{lastResult.earned.total}</footer>
            </article>

            <button className="primary-button" onClick={continueTournament}>Continuar torneo</button>
          </div>
        )}

        {view === 'QUALIFIED_SUMMARY' && (
          <div className="screen scroll-screen">
            <header className="screen-header">
              <div>
                <p className="eyebrow">Bono +500 monedas</p>
                <h2>Postemporada</h2>
              </div>
              <CheckCircle2 className="header-icon green-icon" />
            </header>
            <div className="cup-choice-list">
              {postSeasonOptions.map((competition) => {
                const playerIn = competition.teams.some((team) => team.name === playerTeam.name);
                return (
                  <button className="cup-choice" key={competition.id} onClick={() => startPostSeasonCompetition(competition)}>
                    <span>
                      <b>{competition.title}</b>
                      <small>{competition.label} · {playerIn ? 'Tu club clasifico' : 'Modo espectador'}</small>
                    </span>
                    <em>{competition.description}</em>
                    <ChevronRight size={18} />
                  </button>
                );
              })}
            </div>
            {nextSeasonCups.length > 0 && (
              <article className="notice-card">
                Ya quedaron definidos los cupos de copas para el torneo {seasonNumber + 1}. Esas copas se jugaran durante la siguiente temporada regular.
              </article>
            )}
            <div className="qualified-grid">
              {Object.entries(standings).filter(([group]) => group === groupKey).map(([group, table]) => {
                const sorted = [...table].sort(compareTeams);
                return (
                  <article className="mini-group" key={group}>
                    <h3>Superliga {group}</h3>
                    {sorted.map((team, index) => (
                      <div className={qualifiedTeams.some((q) => q.name === team.name) ? 'in' : ''} key={team.name}>
                        <span>{index + 1}</span>
                        <ClubLogo team={team} />
                        <b>{team.name}</b>
                        <small>{team.pts}</small>
                      </div>
                    ))}
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {view === 'KNOCKOUT_RESULTS' && (
          <div className="screen scroll-screen">
            <header className="screen-header">
              <div>
                <p className="eyebrow">{currentCompetition?.title || 'Eliminatoria'}</p>
                <h2>Resultados</h2>
              </div>
              <List className="header-icon" />
            </header>
            <ResultsList results={roundResults} playerTeam={playerTeam} />
            <button className="primary-button sticky-action" onClick={prepareNextKnockout}>Siguiente ronda</button>
          </div>
        )}

        {view === 'SPECTATOR_BRACKET' && (
          <div className="screen scroll-screen">
            <header className="screen-header">
              <div>
                <p className="eyebrow">Modo espectador</p>
                <h2>{currentCompetition?.title || getKnockoutRoundName(knockoutTeams.length)}</h2>
              </div>
              <FastForward className="header-icon" />
            </header>
            {spectatorNotice && <p className="notice-card">{spectatorNotice}</p>}
            <BracketPreview teams={knockoutTeams} />
            <button className="primary-button sticky-action" onClick={simulateSpectatorRound}>
              Simular {getKnockoutRoundName(knockoutTeams.length)}
            </button>
          </div>
        )}

        {view === 'SPECTATOR_RESULTS' && (
          <div className="screen scroll-screen">
            <header className="screen-header">
              <div>
                <p className="eyebrow">{knockoutTeams.length <= 1 ? 'La liguilla tiene dueño' : 'Resultados de ronda'}</p>
                <h2>{knockoutTeams.length <= 1 ? 'Final terminada' : `Avanzan ${knockoutTeams.length}`}</h2>
              </div>
              <List className="header-icon" />
            </header>
            {spectatorNotice && <p className="notice-card">{spectatorNotice}</p>}
            <ResultsList results={roundResults} playerTeam={playerTeam} />
            <FarewellList farewells={currentFarewells} />
            {knockoutTeams.length > 1 && (
              <section className="survivors-card">
                <h3>Siguen vivos</h3>
                <div>
                  {knockoutTeams.map((team) => (
                    <span key={team.name}><ClubLogo team={team} /> {team.name}</span>
                  ))}
                </div>
              </section>
            )}
            <button className="primary-button sticky-action" onClick={continueSpectatorMode}>
              {knockoutTeams.length <= 1 ? 'Ver campeón' : 'Ver siguiente ronda'}
            </button>
          </div>
        )}

        {view === 'OVER' && (
          <div className="screen center-screen result-screen">
            <Crown className="hero-icon" />
            <p className="eyebrow">Campeon Superliga</p>
            <h2>{worldChampion?.name}</h2>
            {worldChampion && <ClubLogo team={worldChampion} className="champion-flag" />}
            {worldChampion && roundResults.length > 0 && (
              <p className="notice-card">
                {getSeasonOutcomeText(groupKey, [roundResults[0].teamA, roundResults[0].teamB], worldChampion, currentCompetition)}
              </p>
            )}
            <StoryBeat chapter={storyChapters[storyChapters.length - 1]} compact />
            <ResultsList results={roundResults} playerTeam={playerTeam} compact />
            {postSeasonOptions.length > 0 && (
              <button className="secondary-button" onClick={() => setView('QUALIFIED_SUMMARY')}>
                <Trophy size={18} /> Volver a postemporada <ChevronRight size={17} />
              </button>
            )}
            {nextSeasonCups.length > 0 && (
              <button className="secondary-button" onClick={() => openCareerCenter('board')}>
                <BriefcaseBusiness size={18} /> Revisar carrera y ofertas <ChevronRight size={17} />
              </button>
            )}
            {nextSeasonCups.length > 0 && (
              <button className="primary-button green" onClick={startNextSeason}>
                <Calendar size={18} /> Iniciar torneo {seasonNumber + 1}
              </button>
            )}
            <button className="primary-button" onClick={resetState}><Home size={18} /> Nuevo torneo</button>
          </div>
        )}

        {view === 'TRAIN' && (
          <div className="screen scroll-screen compact">
            <header className="screen-header">
              <div>
                <p className="eyebrow">Centro de mejora</p>
                <h2>Entrenar club</h2>
              </div>
              <button className="icon-button" onClick={() => setView('HUB')}><RotateCcw size={18} /></button>
            </header>

            <UpgradeCard type="atk" title="Ataque" icon={<Zap />} value={playerTeam.atk + upgrades.atk} coins={coins} upgrades={upgrades} onUpgrade={upgrade} />
            <UpgradeCard type="def" title="Defensa" icon={<Shield />} value={playerTeam.def + upgrades.def} coins={coins} upgrades={upgrades} onUpgrade={upgrade} />
          </div>
        )}
      </section>
    </main>
  );
}

function TopBar({ playerTeam, coins, upgrades }) {
  return (
    <div className="top-bar">
      <div>
        <ClubLogo team={playerTeam} />
        <span>{playerTeam.name}</span>
        <small>+{upgrades.atk + upgrades.def}</small>
      </div>
      <strong><Coins size={15} /> {coins}</strong>
    </div>
  );
}

function ClubHistory({ records, team }) {
  if (!team) return <p className="empty-text">Elige un club para ver su historial.</p>;
  const achievements = records.flatMap((record) => {
    const items = [];
    Object.entries(record.divisions || {}).forEach(([division, data]) => {
      if (data.champion?.name === team.name) items.push({ season: record.season, title: `Campeon regular de ${division}` });
      if (data.runnerUp?.name === team.name) items.push({ season: record.season, title: `Subcampeon regular de ${division}` });
      if (data.promoted?.some((club) => club.name === team.name)) items.push({ season: record.season, title: `Ascenso desde ${division}` });
      if (data.relegated?.some((club) => club.name === team.name)) items.push({ season: record.season, title: `Descenso en ${division}` });
    });
    [...(record.cups || []), ...(record.competitions || [])].forEach((cup) => {
      if (cup.champion?.name === team.name) items.push({ season: record.season, title: `Campeon: ${cup.title}` });
      if (cup.runnerUp?.name === team.name) items.push({ season: record.season, title: `Subcampeon: ${cup.title}` });
    });
    return items;
  });

  if (!achievements.length) return <p className="empty-text">Todavia no hay campeonatos, ascensos o descensos registrados para {team.name}.</p>;
  return (
    <div className="history-list">
      {achievements.map((item, index) => (
        <article className="history-row" key={`${item.season}-${item.title}-${index}`}>
          <b>Torneo {item.season}</b>
          <span>{item.title}</span>
        </article>
      ))}
    </div>
  );
}

function LeagueHistory({ records }) {
  if (!records.length) return <p className="empty-text">El archivo de temporadas aparecera al terminar el primer torneo regular.</p>;
  return (
    <div className="history-list">
      {records.map((record) => (
        <article className="history-season" key={record.season}>
          <h3>Torneo {record.season}</h3>
          {Object.entries(record.divisions || {}).map(([division, data]) => (
            <div className="history-block" key={division}>
              <b>Superliga {division}</b>
              <span>Campeon: {data.champion?.name || '-'}</span>
              <span>Subcampeon: {data.runnerUp?.name || '-'}</span>
              <span>Ascensos: {data.promoted?.length ? data.promoted.map((team) => team.name).join(', ') : '-'}</span>
              <span>Descensos: {data.relegated?.map((team) => team.name).join(', ') || '-'}</span>
            </div>
          ))}
          {[...(record.cups || []), ...(record.competitions || [])].filter((cup) => cup.champion).map((cup) => (
            <div className="history-block cup" key={cup.id}>
              <b>{cup.title}</b>
              <span>Campeon: {cup.champion?.name || '-'}</span>
              <span>Subcampeon: {cup.runnerUp?.name || '-'}</span>
            </div>
          ))}
        </article>
      ))}
    </div>
  );
}

function TeamFace({ team, value, label, boost = false }) {
  return (
    <div className="team-face">
      <ClubLogo team={team} />
      <b>{team.name}</b>
      <span>{label}: {value}{boost ? '*' : ''}</span>
    </div>
  );
}

function TeamBadge({ team }) {
  return (
    <div className="team-badge">
      <ClubLogo team={team} />
      <span>{team.name}</span>
    </div>
  );
}

function ClubLogo({ team, className = '' }) {
  return (
    <img
      className={className}
      src={getFlag(team.code)}
      alt=""
      onError={(event) => {
        event.currentTarget.onerror = null;
        event.currentTarget.src = getFallbackLogo(team.code);
      }}
    />
  );
}

function LegacyCard({ teams }) {
  const legends = teams
    .map((team) => ({ team, legend: getLegend(team) }))
    .filter((item) => item.legend);
  if (!legends.length) return null;

  return (
    <article className="legacy-card">
      <p>Historias de legado</p>
      {legends.map(({ team, legend }) => (
        <div key={team.name}>
          <ClubLogo team={team} />
          <span>
            <b>{legend.player}</b>
            <small>{legend.role} · {legend.skill}</small>
          </span>
        </div>
      ))}
    </article>
  );
}

function StoryBeat({ chapter, compact = false }) {
  if (!chapter) return null;
  return (
    <article className={`story-beat ${compact ? 'compact-beat' : ''}`}>
      <div>
        <BookOpen size={16} />
        <span>{chapter.tag}</span>
      </div>
      <h3>{chapter.title}</h3>
      <p>{chapter.text}</p>
    </article>
  );
}

function SeasonCupsCard({ cups, activity, currentRound }) {
  const nextEvents = cups
    .filter((cup) => !cup.champion)
    .map((cup) => {
      const nextDate = (CUP_ROUND_DATES[cup.type] || []).find((round) => round >= currentRound);
      return { cup, nextDate };
    })
    .filter((item) => item.nextDate);

  return (
    <article className="season-cups-card">
      <h3><Trophy size={16} /> Copas en curso</h3>
      <div className="cup-mini-list">
        {nextEvents.slice(0, 3).map(({ cup, nextDate }) => (
          <div key={cup.id}>
            <span>{cup.title}</span>
            <b>J{nextDate} · {getKnockoutRoundName(cup.teams.length)}</b>
          </div>
        ))}
      </div>
      {activity.length > 0 && (
        <div className="cup-feed">
          {activity.slice(0, 2).map((item, index) => (
            <p key={`${item.round}-${item.text}-${index}`}>J{item.round}: {item.text}</p>
          ))}
        </div>
      )}
    </article>
  );
}

function StandingsCard({ teams, playerTeam }) {
  return (
    <article className="standings-card">
      <h3><BarChart3 size={16} /> Tabla de division</h3>
      <div className="table-head"><span>Equipo</span><span>J</span><span>DG</span><span>Pts</span></div>
      {teams.map((team, index) => (
        <div className={`table-row ${team.name === playerTeam.name ? 'player' : ''}`} key={team.name}>
          <span className={index < 8 ? 'rank pass' : index > teams.length - 3 ? 'rank drop' : 'rank'}>{index + 1}</span>
          <ClubLogo team={team} />
          <b>{team.name}</b>
          <small>{team.played}</small>
          <small>{goalDifference(team)}</small>
          <strong>{team.pts}</strong>
        </div>
      ))}
    </article>
  );
}

function FarewellList({ farewells, limit }) {
  const items = limit ? farewells.slice(-limit) : farewells;
  if (!items.length) return null;

  return (
    <section className="farewell-card">
      <h3>Fin de una era</h3>
      {items.map(({ team, legend, stage }) => (
        <div key={`${team.name}-${legend.player}`}>
          <ClubLogo team={team} />
          <span>
            <b>{legend.player}</b>
            <small>{team.name} cayó en {stage}. El estadio lo despidió de pie.</small>
          </span>
        </div>
      ))}
    </section>
  );
}

function BracketPreview({ teams }) {
  const pairs = [];
  for (let i = 0; i < teams.length; i += 2) {
    pairs.push([teams[i], teams[i + 1]]);
  }

  return (
    <div className="bracket-preview">
      {pairs.map(([teamA, teamB], index) => (
        <article className="bracket-match" key={`${teamA.name}-${teamB?.name || index}`}>
          <p>Partido {index + 1}</p>
          <div>
            <ClubLogo team={teamA} />
            <b>{teamA.name}</b>
          </div>
          <strong>VS</strong>
          {teamB ? (
            <div>
              <ClubLogo team={teamB} />
              <b>{teamB.name}</b>
            </div>
          ) : (
            <div>
              <span className="bye">Libre</span>
            </div>
          )}
        </article>
      ))}
    </div>
  );
}

function ResultsList({ results, playerTeam, compact = false }) {
  if (!results?.length) return null;
  return (
    <div className={`results-list ${compact ? 'compact-list' : ''}`}>
      {results.map((result, index) => (
        <article className={result.winner?.name === playerTeam?.name ? 'result-row highlight' : 'result-row'} key={`${result.teamA.name}-${result.teamB.name}-${index}`}>
          <div>
            <ClubLogo team={result.teamA} />
            <span>{result.teamA.name}</span>
          </div>
          <strong>{result.scoreA} - {result.scoreB}</strong>
          <div>
            <span>{result.teamB.name}</span>
            <ClubLogo team={result.teamB} />
          </div>
          {result.pensA !== null && <small>Pen. {result.pensA}-{result.pensB}</small>}
        </article>
      ))}
    </div>
  );
}

function UpgradeCard({ type, title, icon, value, coins, upgrades, onUpgrade }) {
  const level = upgrades[type] / 5;
  const cost = Math.floor(120 * Math.pow(level + 1, 1.55));
  const disabled = coins < cost || level >= 8;
  return (
    <article className="upgrade-card">
      <div className={type === 'atk' ? 'upgrade-icon attack' : 'upgrade-icon defense'}>{icon}</div>
      <div>
        <h3>{title}</h3>
        <p>Nivel {level} · Valor {value}</p>
        <div className="meter"><span style={{ width: `${Math.min(100, (level / 8) * 100)}%` }} /></div>
      </div>
      <button disabled={disabled} onClick={() => onUpgrade(type)}>
        <Coins size={14} /> {level >= 8 ? 'MAX' : cost}
      </button>
    </article>
  );
}
