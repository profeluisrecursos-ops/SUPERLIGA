import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buyPlayer,
  completeCareerSeason,
  createCareerState,
  facilityUpgradeCost,
  getCareerMatchBoost,
  getSquadSummary,
  processCareerMatch,
  sellPlayer,
  startNextCareerSeason,
  updateCareerTactics,
  upgradeFacility
} from '../src/career.js';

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
