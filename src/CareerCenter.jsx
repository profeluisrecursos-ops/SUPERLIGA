import React from 'react';
import {
  ArrowLeftRight, BadgeDollarSign, BriefcaseBusiness, Building2,
  CheckCircle2, ChevronRight, Crown, Dumbbell, GraduationCap, History, Home, Landmark, LockKeyhole, Search,
  Sparkles, Target, TrendingUp, UserPlus, Users, Wallet
} from 'lucide-react';

import {
  FACILITY_INFO, FORMATION_PRESETS, TRAINING_FOCUSES, TRAINING_INTENSITIES,
  facilityUpgradeCost, formatMoney
} from './career.js';
import { getClubLegends, ROSTER_SEASON, ROSTER_SNAPSHOT } from './playerData.js';

const LINE_ORDER = { GK: 0, DEF: 1, MID: 2, FWD: 3 };

export default function CareerCenter({
  career,
  seasonNumber,
  tab,
  setTab,
  message,
  clearMessage,
  summary,
  onBuy,
  onSignFreeAgent,
  onSell,
  onRenew,
  onTactics,
  onToggleStarter,
  onPlayerTraining,
  onPromoteYouth,
  onReleaseYouth,
  onUpgrade,
  onAcceptOffer,
  onUnlockLegend,
  onBack
}) {
  const selectTab = (nextTab) => {
    setTab(nextTab);
    clearMessage();
  };
  return (
    <div className="screen scroll-screen compact career-screen">
      <header className="career-header">
        <div>
          <p className="eyebrow">Despacho del DT · Temporada {seasonNumber}</p>
          <h2>Gestión deportiva</h2>
        </div>
        <BriefcaseBusiness className="header-icon" />
      </header>

      <div className="career-kpis">
        <div><small>Saldo</small><b>{formatMoney(career.finances.balance)}</b></div>
        <div><small>Confianza</small><b>{career.manager.boardConfidence}%</b></div>
        <div><small>Media XI</small><b>{summary.overall}</b></div>
        <div><small>Legado</small><b>{career.legends?.points || 0} pts</b></div>
      </div>

      <div className="career-tabs">
        <button className={tab === 'squad' ? 'active' : ''} onClick={() => selectTab('squad')}><Users size={15} /> Plantilla</button>
        <button className={tab === 'market' ? 'active' : ''} onClick={() => selectTab('market')}><Search size={15} /> Mercado</button>
        <button className={tab === 'academy' ? 'active' : ''} onClick={() => selectTab('academy')}><GraduationCap size={15} /> Cantera</button>
        <button className={tab === 'finance' ? 'active' : ''} onClick={() => selectTab('finance')}><Wallet size={15} /> Finanzas</button>
        <button className={tab === 'facilities' ? 'active' : ''} onClick={() => selectTab('facilities')}><Building2 size={15} /> Club</button>
        <button className={tab === 'board' ? 'active' : ''} onClick={() => selectTab('board')}><Target size={15} /> Directiva</button>
        <button className={tab === 'legends' ? 'active' : ''} onClick={() => selectTab('legends')}><Crown size={15} /> Leyendas</button>
        <button className={tab === 'legacy' ? 'active' : ''} onClick={() => selectTab('legacy')}><History size={15} /> Trayectoria</button>
      </div>

      {message && <p className={`career-message ${message.includes('correctamente') ? 'success' : ''}`}>{message}</p>}

      {tab === 'squad' && <SquadPanel career={career} summary={summary} onSell={onSell} onRenew={onRenew} onTactics={onTactics} onToggleStarter={onToggleStarter} onPlayerTraining={onPlayerTraining} />}
      {tab === 'market' && <MarketPanel career={career} summary={summary} onBuy={onBuy} onSignFreeAgent={onSignFreeAgent} />}
      {tab === 'academy' && <AcademyPanel career={career} onPromote={onPromoteYouth} onRelease={onReleaseYouth} />}
      {tab === 'finance' && <FinancePanel career={career} summary={summary} />}
      {tab === 'facilities' && <FacilitiesPanel career={career} onUpgrade={onUpgrade} />}
      {tab === 'board' && <BoardPanel career={career} onAcceptOffer={onAcceptOffer} />}
      {tab === 'legends' && <LegendsPanel career={career} onUnlock={onUnlockLegend} />}
      {tab === 'legacy' && <LegacyPanel career={career} />}

      <button className="secondary-button sticky-action" onClick={onBack}>
        <Home size={18} /> Volver al torneo <ChevronRight size={17} />
      </button>
    </div>
  );
}

function SquadPanel({ career, summary, onSell, onRenew, onTactics, onToggleStarter, onPlayerTraining }) {
  const players = [...career.squad].sort((a, b) => (
    LINE_ORDER[a.line] - LINE_ORDER[b.line] || b.overall - a.overall || a.age - b.age
  ));
  return (
    <section className="career-panel">
      <div className="panel-title">
        <div>
          <p className="eyebrow">Primer equipo</p>
          <h3>{players.length} futbolistas</h3>
          <small className="roster-stamp">{career.rosterInfo?.source === 'real' ? `Plantilla real ${career.rosterInfo.season || ROSTER_SEASON} · ${career.rosterInfo.snapshot || ROSTER_SNAPSHOT}` : 'Plantilla generada / evolucionada en Carrera'}</small>
        </div>
        <span>Edad media {summary.averageAge}</span>
      </div>
      <div className="squad-summary">
        <span>ATA <b>{summary.attack}</b></span>
        <span>DEF <b>{summary.defense}</b></span>
        <span>Lesionados <b>{summary.injured}</b></span>
        <span>Nómina <b>{formatMoney(summary.wageTotal)}/sem</b></span>
        <span>XI fijado <b>{summary.manualStarters}/11</b></span>
        <span>Bajas del XI <b>{summary.unavailableStarters}</b></span>
      </div>
      <article className="tactics-card">
        <div className="tactics-heading"><span>Plan de partido</span><b>{career.tactics.formation}</b></div>
        <div className="tactic-group">
          <small>Formación</small>
          <div>{Object.keys(FORMATION_PRESETS).map((formation) => <button className={career.tactics.formation === formation ? 'active' : ''} onClick={() => onTactics({ formation })} key={formation}>{formation}</button>)}</div>
        </div>
        <div className="tactic-group">
          <small>Mentalidad</small>
          <div>
            {[['defensive', 'Defensiva'], ['balanced', 'Equilibrada'], ['attacking', 'Ofensiva']].map(([value, label]) => <button className={career.tactics.mentality === value ? 'active' : ''} onClick={() => onTactics({ mentality: value })} key={value}>{label}</button>)}
          </div>
        </div>
        <div className="tactic-group">
          <small>Presión</small>
          <div>
            {[['low', 'Baja'], ['medium', 'Media'], ['high', 'Alta']].map(([value, label]) => <button className={career.tactics.pressing === value ? 'active' : ''} onClick={() => onTactics({ pressing: value })} key={value}>{label}</button>)}
          </div>
        </div>
        <div className="tactic-group">
          <small>Intensidad de entrenamiento</small>
          <div>{Object.entries(TRAINING_INTENSITIES).map(([value, data]) => <button className={career.tactics.trainingIntensity === value ? 'active' : ''} onClick={() => onTactics({ trainingIntensity: value })} key={value}>{data.label}</button>)}</div>
        </div>
        <div className="tactic-group">
          <small>Enfoque semanal</small>
          <div>{Object.entries(TRAINING_FOCUSES).map(([value, data]) => <button className={career.tactics.trainingFocus === value ? 'active' : ''} onClick={() => onTactics({ trainingFocus: value })} key={value}>{data.label}</button>)}</div>
        </div>
        <p>Fija hasta 11 titulares. Si faltan jugadores, el cuerpo técnico completa el XI; las lesiones activan reemplazos automáticos.</p>
      </article>
      <div className="player-list">
        {players.map((player) => {
          const starter = summary.startingIds.includes(player.id);
          const manualStarter = (career.tactics.startingIds || []).includes(player.id);
          return (
            <article className={`player-card ${starter ? 'starter' : ''}`} key={player.id}>
              <div className={`player-rating ${player.isLegend ? 'legend' : ''}`}><b>{player.overall}</b><span>{player.isLegend ? 'ICONO' : player.role}</span></div>
              <div className="player-main">
                <strong>{player.name}{player.isLegend ? ' ✦' : ''}</strong>
                <span>{player.isLegend ? 'Versión histórica · edad pico' : `${player.age} años · POT ${player.potential} · ${formatMoney(player.value)}`}</span>
                <small>{starter ? 'XI titular' : 'Suplente'} · Forma {player.form > 0 ? `+${player.form}` : player.form} · Físico {player.fitness}%{player.injuryWeeks ? ` · Lesión ${player.injuryWeeks}J` : ''}</small>
              </div>
              <div className="player-contract"><b>{formatMoney(player.wage)}</b><span>{player.contractYears} año{player.contractYears === 1 ? '' : 's'}</span></div>
              <div className="player-actions">
                <button className={manualStarter ? 'lineup-active' : ''} disabled={player.injuryWeeks > 0} onClick={() => onToggleStarter(player.id)}>{manualStarter ? 'Sacar del XI' : 'Fijar en XI'}</button>
                <button disabled={player.isLegend} onClick={() => onRenew(player.id)}>{player.isLegend ? 'Contrato histórico' : 'Renovar'}</button>
                <button className="danger" disabled={player.isLegend} onClick={() => onSell(player.id)}>{player.isLegend ? 'No transferible' : 'Vender'}</button>
              </div>
              <label className="player-training">Plan individual
                <select value={player.trainingFocus || 'balanced'} onChange={(event) => onPlayerTraining(player.id, event.target.value)}>
                  {Object.entries(TRAINING_FOCUSES).map(([value, data]) => <option value={value} key={value}>{data.label}</option>)}
                </select>
              </label>
              <div className="player-stats"><span>PJ <b>{player.appearances}</b></span><span>G <b>{player.goals}</b></span><span>A <b>{player.assists}</b></span></div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function LegendsPanel({ career, onUnlock }) {
  const legends = getClubLegends(career.club.teamCode);
  const unlocked = new Set(career.legends?.unlockedIds || []);
  const active = new Set(career.legends?.activeIds || []);
  const currentNames = new Set(career.squad.map((player) => player.name));
  return (
    <section className="career-panel legends-panel">
      <div className="legend-hero">
        <div><Sparkles size={25} /><p className="eyebrow">Salón de la fama</p><h3>Leyendas de {career.club.teamName}</h3></div>
        <strong>{career.legends?.points || 0}<span>puntos de legado</span></strong>
      </div>
      <p className="legend-explainer">Gana partidos, cumple objetivos y conquista títulos para recuperar versiones históricas en su edad de máximo rendimiento. Puedes alinear hasta dos a la vez.</p>
      {legends.length === 0 && <article className="academy-note">Los clubes personalizados del Ascenso conservan jugadores generados y no tienen un archivo histórico predefinido.</article>}
      <div className="legend-list">
        {legends.map((player) => {
          const isUnlocked = unlocked.has(player.id);
          const isActive = active.has(player.id) || career.squad.some((item) => item.id === player.id);
          const currentVersion = !isActive && currentNames.has(player.name);
          const reputationReady = career.manager.reputation >= player.reputation;
          const pointsReady = (career.legends?.points || 0) >= player.cost;
          return (
            <article className={`legend-card ${isUnlocked ? 'unlocked' : ''} ${isActive ? 'active' : ''}`} key={player.id}>
              <div className="legend-medallion"><Crown size={18} /><b>{player.overall}</b><span>{player.role}</span></div>
              <div className="player-main">
                <strong>{player.name}</strong>
                <span>Nivel histórico {player.tier} · Pico {player.overall}</span>
                <small>Reputación {player.reputation} · {player.cost} puntos</small>
              </div>
              <button
                disabled={isActive || currentVersion || (!isUnlocked && (!reputationReady || !pointsReady))}
                onClick={() => onUnlock(player.id)}
              >
                {isActive ? <><CheckCircle2 size={14} /> En plantilla</> : currentVersion ? 'Versión actual activa' : isUnlocked ? <><UserPlus size={14} /> Activar</> : reputationReady && pointsReady ? <><Sparkles size={14} /> Desbloquear</> : <><LockKeyhole size={14} /> Bloqueada</>}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function MarketPanel({ career, summary, onBuy, onSignFreeAgent }) {
  return (
    <section className="career-panel">
      <div className="budget-banner">
        <span><BadgeDollarSign size={18} /> Presupuesto disponible</span>
        <b>{formatMoney(career.finances.transferBudget)}</b>
        <small>Límite salarial: {formatMoney(career.finances.wageBudget)}/sem · usado {formatMoney(summary.wageTotal)}</small>
      </div>
      <div className="panel-title">
        <div><p className="eyebrow">Ojeadores nivel {career.club.facilities.scouting}</p><h3>Jugadores disponibles</h3></div>
        <span>{career.transferMarket.length} informes</span>
      </div>
      <div className="market-list">
        {career.transferMarket.map((player) => (
          <article className="market-card" key={player.id}>
            <div className="player-rating"><b>{player.overall}</b><span>{player.role}</span></div>
            <div className="player-main"><strong>{player.name}</strong><span>{player.age} años · POT {player.potential}</span><small>{player.clubName} · Salario {formatMoney(player.wage)}/sem</small></div>
            <button onClick={() => onBuy(player.id)}><ArrowLeftRight size={14} /> {formatMoney(player.askingPrice)}</button>
          </article>
        ))}
      </div>
      <div className="panel-title section-gap">
        <div><p className="eyebrow">Sin costo de transferencia</p><h3>Agentes libres</h3></div>
        <span>{career.freeAgents.length} disponibles</span>
      </div>
      <div className="market-list">
        {career.freeAgents.length === 0 && <p className="empty-text">No hay agentes libres disponibles.</p>}
        {career.freeAgents.map((player) => (
          <article className="market-card free-agent" key={player.id}>
            <div className="player-rating"><b>{player.overall}</b><span>{player.role}</span></div>
            <div className="player-main"><strong>{player.name}</strong><span>{player.age} años · POT {player.potential}</span><small>Salario {formatMoney(player.wage)}/sem · {player.contractYears} años</small></div>
            <button onClick={() => onSignFreeAgent(player.id)}><UserPlus size={14} /> Prima {formatMoney(player.signingBonus)}</button>
          </article>
        ))}
      </div>
    </section>
  );
}

function AcademyPanel({ career, onPromote, onRelease }) {
  return (
    <section className="career-panel">
      <div className="panel-title">
        <div><p className="eyebrow">Cantera nivel {career.club.facilities.youth}</p><h3>Futbolistas juveniles</h3></div>
        <span>{career.academy.length}/10 plazas</span>
      </div>
      <article className="academy-note">Los prospectos evolucionan al terminar cada temporada. A los 21 años deben ascender o abandonarán la cantera.</article>
      <div className="academy-list">
        {career.academy.length === 0 && <p className="empty-text">No hay prospectos en este momento.</p>}
        {[...career.academy].sort((a, b) => b.potential - a.potential).map((player) => (
          <article className="academy-card" key={player.id}>
            <div className="player-rating youth"><b>{player.overall}</b><span>{player.role}</span></div>
            <div className="player-main">
              <strong>{player.name}</strong>
              <span>{player.age} años · Potencial {player.potential}</span>
              <small>Valor {formatMoney(player.value)} · Plan {TRAINING_FOCUSES[player.trainingFocus || 'balanced'].label}</small>
            </div>
            <div className="academy-actions">
              <button onClick={() => onPromote(player.id)}><UserPlus size={13} /> Ascender</button>
              <button className="danger" onClick={() => onRelease(player.id)}>Liberar</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function FinancePanel({ career, summary }) {
  const wageRoom = career.finances.wageBudget - summary.wageTotal;
  return (
    <section className="career-panel">
      <div className="finance-grid">
        <article><Wallet size={18} /><span>Saldo del club</span><b>{formatMoney(career.finances.balance)}</b></article>
        <article><BadgeDollarSign size={18} /><span>Para fichajes</span><b>{formatMoney(career.finances.transferBudget)}</b></article>
        <article><TrendingUp size={18} /><span>Ingresos temporada</span><b className="positive">{formatMoney(career.finances.seasonIncome)}</b></article>
        <article><Landmark size={18} /><span>Gastos temporada</span><b className="negative">{formatMoney(career.finances.seasonExpenses)}</b></article>
      </div>
      <article className="wage-card">
        <div><span>Nómina semanal</span><b>{formatMoney(summary.wageTotal)} / {formatMoney(career.finances.wageBudget)}</b></div>
        <div className="finance-meter"><span style={{ width: `${Math.min(100, summary.wageTotal / career.finances.wageBudget * 100)}%` }} /></div>
        <small>{wageRoom >= 0 ? `${formatMoney(wageRoom)} disponibles` : `${formatMoney(Math.abs(wageRoom))} por encima del límite`}</small>
      </article>
      <div className="panel-title"><div><p className="eyebrow">Libro contable</p><h3>Últimos movimientos</h3></div></div>
      <div className="transaction-list">
        {career.finances.transactions.length === 0 && <p className="empty-text">Aún no hay movimientos registrados.</p>}
        {career.finances.transactions.map((item) => <div key={item.id}><span>{item.label}</span><b className={item.amount >= 0 ? 'positive' : 'negative'}>{item.amount >= 0 ? '+' : ''}{formatMoney(item.amount)}</b></div>)}
      </div>
    </section>
  );
}

function FacilitiesPanel({ career, onUpgrade }) {
  return (
    <section className="career-panel">
      <div className="panel-title"><div><p className="eyebrow">Patrimonio del club</p><h3>Instalaciones</h3></div><span>Saldo {formatMoney(career.finances.balance)}</span></div>
      <div className="facility-list">
        {Object.entries(FACILITY_INFO).map(([key, info]) => {
          const level = career.club.facilities[key] || 1;
          const cost = facilityUpgradeCost(key, level);
          const Icon = key === 'training' ? Dumbbell : key === 'youth' ? Users : key === 'scouting' ? Search : Landmark;
          return (
            <article className="facility-card" key={key}>
              <Icon size={24} />
              <div><strong>{info.label}</strong><span>Nivel {level}/5</span><small>{info.benefit}</small><div className="level-dots">{[1, 2, 3, 4, 5].map((dot) => <i className={dot <= level ? 'on' : ''} key={dot} />)}</div></div>
              <button disabled={level >= 5} onClick={() => onUpgrade(key)}>{level >= 5 ? 'MÁXIMO' : `Mejorar · ${formatMoney(cost)}`}</button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function BoardPanel({ career, onAcceptOffer }) {
  return (
    <section className="career-panel">
      <div className="board-score">
        <div className="confidence-ring" style={{ '--confidence': `${career.manager.boardConfidence * 3.6}deg` }}><span>{career.manager.boardConfidence}%</span></div>
        <div><p className="eyebrow">Evaluación del proyecto</p><h3>{career.manager.boardConfidence >= 80 ? 'Respaldo total' : career.manager.boardConfidence >= 60 ? 'Proyecto estable' : career.manager.boardConfidence >= 40 ? 'Bajo observación' : 'Puesto en riesgo'}</h3><span>DT {career.manager.reputation}/100 · Club {career.club.reputation}/100 · {career.manager.titles} título(s) · Contrato {career.manager.contractYears} año(s)</span></div>
      </div>

      <div className="panel-title"><div><p className="eyebrow">Prioridades</p><h3>Objetivos de temporada</h3></div></div>
      <div className="objective-list">
        {career.objectives.map((objective) => (
          <article className={objective.status} key={objective.id}>
            <div>{objective.status === 'completed' ? <CheckCircle2 size={18} /> : <Target size={18} />}</div>
            <span><b>{objective.label}</b><small>Prima {formatMoney(objective.reward)}</small></span>
            <strong>{objective.status === 'active' ? 'En curso' : objective.status === 'completed' ? 'Cumplido' : 'Fallado'}</strong>
          </article>
        ))}
      </div>

      <div className="panel-title"><div><p className="eyebrow">Mercado de entrenadores</p><h3>Ofertas de trabajo</h3></div></div>
      <div className="job-list">
        {career.manager.jobOffers.length === 0 && <p className="empty-text">Las ofertas llegarán al terminar la temporada según tu reputación.</p>}
        {career.manager.jobOffers.map((offer) => (
          <article className={career.pendingClubChange?.id === offer.id ? 'accepted' : ''} key={offer.id}>
            <div className="job-badge">{offer.teamCode}</div>
            <span><b>{offer.teamName}</b><small>Superliga {offer.division} · Club {offer.reputation}/100</small></span>
            <button disabled={Boolean(career.pendingClubChange)} onClick={() => onAcceptOffer(offer.id)}>{career.pendingClubChange?.id === offer.id ? 'Aceptada' : 'Aceptar'}</button>
          </article>
        ))}
      </div>

      <div className="panel-title"><div><p className="eyebrow">Sala de prensa</p><h3>Noticias del club</h3></div></div>
      <div className="career-news">{career.news.slice(0, 8).map((item) => <p key={item.id}><span>T{item.season}</span>{item.text}</p>)}</div>
    </section>
  );
}

function LegacyPanel({ career }) {
  const manager = career.manager;
  const winRate = manager.matches ? Math.round(manager.wins / manager.matches * 100) : 0;
  return (
    <section className="career-panel">
      <div className="panel-title"><div><p className="eyebrow">Expediente del entrenador</p><h3>Trayectoria profesional</h3></div><span>{Math.max(manager.seasons || 0, career.season || 1)} temporada(s)</span></div>
      <div className="legacy-grid">
        <article><span>Partidos</span><b>{manager.matches}</b></article>
        <article><span>Victorias</span><b>{manager.wins}</b></article>
        <article><span>Efectividad</span><b>{winRate}%</b></article>
        <article><span>Goles</span><b>{manager.goalsFor}-{manager.goalsAgainst}</b></article>
        <article><span>Títulos</span><b>{manager.titles}</b></article>
        <article><span>Ascensos</span><b>{manager.promotions}</b></article>
      </div>

      <div className="panel-title section-gap"><div><p className="eyebrow">Archivo histórico</p><h3>Temporadas dirigidas</h3></div></div>
      <div className="season-career-list">
        {career.seasonHistory.length === 0 && <p className="empty-text">El primer registro aparecerá al terminar la temporada.</p>}
        {career.seasonHistory.map((record) => (
          <article key={record.season}>
            <div className="season-number">T{record.season}</div>
            <div>
              <b>{record.clubName} · {record.division}</b>
              <span>Posición {record.finalPosition} · Objetivos {record.objectivesCompleted}/{record.objectivesTotal}{record.champion ? ' · CAMPEÓN' : record.promoted ? ' · ASCENSO' : record.relegated ? ' · DESCENSO' : ''}</span>
              <small>Goleador: {record.topScorer?.name || '-'} ({record.topScorer?.goals || 0}) · Figura: {record.playerOfSeason?.name || '-'}</small>
            </div>
          </article>
        ))}
      </div>

      <div className="panel-title section-gap"><div><p className="eyebrow">Palmarés</p><h3>Copas y finales</h3></div></div>
      <div className="achievement-list">
        {(manager.achievements || []).length === 0 && <p className="empty-text">Todavía no hay competiciones registradas.</p>}
        {(manager.achievements || []).map((item) => (
          <article key={`${item.id}-${item.season}`}><History size={16} /><span><b>{item.title}</b><small>Temporada {item.season} · {item.result === 'champion' ? 'Campeón' : item.result === 'runner-up' ? 'Subcampeón' : 'Participación'}</small></span></article>
        ))}
      </div>
    </section>
  );
}
