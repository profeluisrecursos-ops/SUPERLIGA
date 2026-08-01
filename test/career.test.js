import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buyPlayer,
  completeCareerSeason,
  createCareerState,
  ensureCareerState,
  facilityUpgradeCost,
  generateSquad,
  getCareerMatchBoost,
  getSquadSummary,
  processCareerMatch,
  promoteAcademyPlayer,
  releaseAcademyPlayer,
  sellPlayer,
  setPlayerTrainingFocus,
  signFreeAgent,
  startNextCareerSeason,
  toggleCareerStarter,
  unlockLegend,
  updateCareerTactics,
  upgradeFacility
} from '../src/career.js';
import { getClubLegends, getRealRoster, REAL_ROSTER_TEAM_COUNT } from '../src/playerData.js';

const teams = [
  { name: 'Club Norte', code: 'NOR', atk: 82, def: 80, division: 'America' },
  { name: 'Club Sur', code: 'SUR', atk: 80, def: 79, division: 'America' },
  { name: 'Club Este', code: 'EST', atk: 75, def: 76, division: 'America' },
  { name: 'Club Oeste', code: 'OES', atk: 70, def: 71, division: 'Ascenso' }
];

function makeCareer() {
  return createCareerState({ team: teams[0], division: 'America', season: 1, allTeams: teams });
}

test('crea una carrera completa y una plantilla utilizable', () => {
  const career = makeCareer();
  const summary = getSquadSummary(career.squad);
  assert.equal(career.squad.length, 22);
  assert.equal(summary.startingIds.length, 11);
  assert.ok(summary.attack >= 65);
  assert.ok(summary.defense >= 65);
  assert.ok(summary.wageTotal <= career.finances.wageBudget);
  assert.ok(career.objectives.length >= 3);
  assert.ok(career.transferMarket.length > 0);
});

test('los fichajes alteran plantilla y presupuesto', () => {
  const career = makeCareer();
  career.finances.balance = 500_000_000;
  career.finances.transferBudget = 500_000_000;
  career.finances.wageBudget = 20_000_000;
  const target = career.transferMarket[0];
  const bought = buyPlayer(career, target.id);
  assert.equal(bought.error, '');
  assert.equal(bought.career.squad.length, 23);
  assert.ok(!bought.career.transferMarket.some((player) => player.id === target.id));
  assert.ok(bought.career.finances.transferBudget < career.finances.transferBudget);

  const sold = sellPlayer(bought.career, target.id);
  assert.equal(sold.error, '');
  assert.equal(sold.career.squad.length, 22);
  assert.ok(sold.career.finances.balance > bought.career.finances.balance);
});

test('un partido actualiza estadísticas, físico y contabilidad', () => {
  const career = makeCareer();
  const next = processCareerMatch(career, { winner: 'p', scoreA: 2, scoreB: 0 }, 1, 1);
  assert.equal(next.squad.reduce((sum, player) => sum + player.goals, 0), 2);
  assert.equal(next.squad.filter((player) => player.appearances === 1).length, 11);
  assert.ok(next.finances.seasonIncome > 0);
  assert.ok(next.finances.transactions.some((item) => item.type === 'match'));
});

test('las instalaciones cuestan saldo y suben de nivel', () => {
  const career = makeCareer();
  career.finances.balance = facilityUpgradeCost('training', 1) + 1_000_000;
  const result = upgradeFacility(career, 'training');
  assert.equal(result.error, '');
  assert.equal(result.career.club.facilities.training, 2);
  assert.ok(result.career.finances.balance < career.finances.balance);
});

test('la táctica elegida modifica el plan y la fuerza del partido', () => {
  const career = makeCareer();
  const balanced = getCareerMatchBoost(career, teams[0]);
  const changed = updateCareerTactics(career, { formation: '3-5-2', mentality: 'attacking', pressing: 'high' });
  assert.equal(changed.error, '');
  assert.equal(changed.career.tactics.formation, '3-5-2');
  const aggressive = getCareerMatchBoost(changed.career, teams[0]);
  assert.ok(aggressive.atk > balanced.atk);
  assert.ok(aggressive.def < balanced.def);
});

test('cerrar y comenzar temporada conserva la carrera y desarrolla jugadores', () => {
  const career = makeCareer();
  const oldAges = new Map(career.squad.map((player) => [player.id, player.age]));
  const completed = completeCareerSeason(career, {
    season: 1,
    finalPosition: 3,
    champion: false,
    promoted: true,
    relegated: false,
    allTeams: teams
  });
  assert.equal(completed.completedSeason, 1);
  assert.ok(completed.objectives.every((objective) => objective.status !== 'active'));
  const next = startNextCareerSeason(completed, { season: 2, allTeams: teams, team: teams[0] });
  assert.equal(next.season, 2);
  assert.equal(next.completedSeason, null);
  assert.ok(next.objectives.every((objective) => objective.status === 'active'));
  const returning = next.squad.find((player) => oldAges.has(player.id));
  assert.ok(returning);
  assert.equal(returning.age, oldAges.get(returning.id) + 1);
  assert.deepEqual(Object.keys(getCareerMatchBoost(next, teams[0])).sort(), ['atk', 'def']);
});

test('permite fijar un XI manual y reemplaza automáticamente una baja', () => {
  let career = makeCareer();
  const automaticIds = getSquadSummary(career.squad, career.tactics).startingIds;
  automaticIds.forEach((playerId) => {
    const result = toggleCareerStarter(career, playerId);
    assert.equal(result.error, '');
    career = result.career;
  });
  assert.equal(career.tactics.startingIds.length, 11);
  const reserve = career.squad.find((player) => !career.tactics.startingIds.includes(player.id));
  const overflow = toggleCareerStarter(career, reserve.id);
  assert.match(overflow.error, /11 jugadores/);
  const injuredId = career.tactics.startingIds[0];
  career.squad.find((player) => player.id === injuredId).injuryWeeks = 2;
  const summary = getSquadSummary(career.squad, career.tactics);
  assert.equal(summary.startingIds.length, 11);
  assert.ok(!summary.startingIds.includes(injuredId));
  assert.equal(summary.unavailableStarters, 1);
});

test('la cantera permite ascender y liberar prospectos', () => {
  const career = makeCareer();
  career.finances.balance = 100_000_000;
  career.finances.wageBudget = 20_000_000;
  const prospect = career.academy[0];
  const promoted = promoteAcademyPlayer(career, prospect.id);
  assert.equal(promoted.error, '');
  assert.ok(promoted.career.squad.some((player) => player.id === prospect.id));
  assert.ok(!promoted.career.academy.some((player) => player.id === prospect.id));
  const other = promoted.career.academy[0];
  const released = releaseAcademyPlayer(promoted.career, other.id);
  assert.equal(released.error, '');
  assert.ok(!released.career.academy.some((player) => player.id === other.id));
});

test('los agentes libres exigen prima y espacio salarial', () => {
  const career = makeCareer();
  career.finances.balance = 100_000_000;
  career.finances.wageBudget = 20_000_000;
  const freeAgent = career.freeAgents[0];
  const signed = signFreeAgent(career, freeAgent.id);
  assert.equal(signed.error, '');
  assert.equal(signed.career.squad.length, 23);
  assert.ok(!signed.career.freeAgents.some((player) => player.id === freeAgent.id));
  assert.ok(signed.career.finances.balance < career.finances.balance);
});

test('entrenamiento intenso aumenta el desgaste y admite planes individuales', () => {
  const balanced = makeCareer();
  const intenseResult = updateCareerTactics(makeCareer(), { trainingIntensity: 'intense', trainingFocus: 'attack' });
  assert.equal(intenseResult.error, '');
  const playerId = intenseResult.career.squad[0].id;
  const focused = setPlayerTrainingFocus(intenseResult.career, playerId, 'fitness');
  assert.equal(focused.error, '');
  assert.equal(focused.career.squad[0].trainingFocus, 'fitness');
  const balancedAfter = processCareerMatch(balanced, { winner: 'p', scoreA: 1, scoreB: 0 }, 1, 1);
  const intenseAfter = processCareerMatch(focused.career, { winner: 'p', scoreA: 1, scoreB: 0 }, 1, 1);
  const balancedFitness = getSquadSummary(balancedAfter.squad, balancedAfter.tactics).startingIds
    .map((id) => balancedAfter.squad.find((player) => player.id === id).fitness)
    .reduce((sum, value) => sum + value, 0);
  const intenseFitness = getSquadSummary(intenseAfter.squad, intenseAfter.tactics).startingIds
    .map((id) => intenseAfter.squad.find((player) => player.id === id).fitness)
    .reduce((sum, value) => sum + value, 0);
  assert.ok(intenseFitness < balancedFitness);
});

test('migra partidas anteriores y guarda el historial de temporadas', () => {
  const oldCareer = makeCareer();
  delete oldCareer.academy;
  delete oldCareer.freeAgents;
  delete oldCareer.seasonHistory;
  delete oldCareer.tactics.trainingIntensity;
  const migrated = ensureCareerState(oldCareer, { team: teams[0], division: 'America', season: 1, allTeams: teams });
  assert.ok(migrated.academy.length > 0);
  assert.ok(migrated.freeAgents.length > 0);
  assert.equal(migrated.tactics.trainingIntensity, 'balanced');
  const completed = completeCareerSeason(migrated, {
    season: 1, finalPosition: 2, champion: false, promoted: true, relegated: false, allTeams: teams
  });
  assert.equal(completed.seasonHistory.length, 1);
  assert.equal(completed.seasonHistory[0].finalPosition, 2);
  assert.ok(completed.seasonHistory[0].playerOfSeason);
});

test('incluye 40 plantillas reales de 22 jugadores para la temporada 2026-27', () => {
  assert.equal(REAL_ROSTER_TEAM_COUNT, 40);
  assert.equal(getRealRoster('RMA').length, 22);
  const realMadrid = { name: 'Real Madrid', code: 'RMA', atk: 94, def: 91, division: 'Premier' };
  const squad = generateSquad(realMadrid, 'Premier', 'season-1');
  assert.equal(squad.length, 22);
  assert.ok(squad.every((player) => player.realPlayer && player.rosterSeason === '2026-27'));
  assert.ok(squad.some((player) => player.name === 'Kylian Mbappé'));
  const generated = generateSquad(teams[3], 'Ascenso', 'season-1');
  assert.ok(generated.every((player) => !player.realPlayer));
});

test('permite desbloquear una leyenda con reputación y puntos de legado', () => {
  const realMadrid = { name: 'Real Madrid', code: 'RMA', atk: 94, def: 91, division: 'Premier' };
  const barcelona = { name: 'Barcelona', code: 'BAR', atk: 91, def: 88, division: 'Premier' };
  const career = createCareerState({ team: realMadrid, division: 'Premier', season: 1, allTeams: [realMadrid, barcelona] });
  career.finances.wageBudget = 20_000_000;
  const firstLegend = getClubLegends('RMA')[0];
  const result = unlockLegend(career, firstLegend.id);
  assert.equal(result.error, '');
  assert.ok(result.career.squad.some((player) => player.id === firstLegend.id && player.isLegend));
  assert.ok(result.career.legends.unlockedIds.includes(firstLegend.id));
  assert.equal(result.career.legends.points, 50 - firstLegend.cost);
  assert.match(sellPlayer(result.career, firstLegend.id).error, /no son transferibles/);
});
