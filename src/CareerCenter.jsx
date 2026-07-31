import React from 'react';
import {
  ArrowLeftRight, BadgeDollarSign, BriefcaseBusiness, Building2,
  CheckCircle2, ChevronRight, Dumbbell, Home, Landmark, Search,
  Target, TrendingUp, Users, Wallet
} from 'lucide-react';

import { FACILITY_INFO, FORMATION_PRESETS, facilityUpgradeCost, formatMoney } from './career.js';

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
  onSell,
  onRenew,
  onTactics,
  onUpgrade,
  onAcceptOffer,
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
      </div>

      <div className="career-tabs">
        <button className={tab === 'squad' ? 'active' : ''} onClick={() => selectTab('squad')}><Users size={15} /> Plantilla</button>
        <button className={tab === 'market' ? 'active' : ''} onClick={() => selectTab('market')}><Search size={15} /> Mercado</button>
        <button className={tab === 'finance' ? 'active' : ''} onClick={() => selectTab('finance')}><Wallet size={15} /> Finanzas</button>
        <button className={tab === 'facilities' ? 'active' : ''} onClick={() => selectTab('facilities')}><Building2 size={15} /> Club</button>
        <button className={tab === 'board' ? 'active' : ''} onClick={() => selectTab('board')}><Target size={15} /> Directiva</button>
      </div>

      {message && <p className={`career-message ${message.includes('correctamente') ? 'success' : ''}`}>{message}</p>}

      {tab === 'squad' && <SquadPanel career={career} summary={summary} onSell={onSell} onRenew={onRenew} onTactics={onTactics} />}
      {tab === 'market' && <MarketPanel career={career} summary={summary} onBuy={onBuy} />}
      {tab === 'finance' && <FinancePanel career={career} summary={summary} />}
      {tab === 'facilities' && <FacilitiesPanel career={career} onUpgrade={onUpgrade} />}
      {tab === 'board' && <BoardPanel career={career} onAcceptOffer={onAcceptOffer} />}

      <button className="secondary-button sticky-action" onClick={onBack}>
        <Home size={18} /> Volver al torneo <ChevronRight size={17} />
      </button>
    </div>
  );
}

function SquadPanel({ career, summary, onSell, onRenew, onTactics }) {
  const players = [...career.squad].sort((a, b) => (
    LINE_ORDER[a.line] - LINE_ORDER[b.line] || b.overall - a.overall || a.age - b.age
  ));
  return (
    <section className="career-panel">
      <div className="panel-title">
        <div><p className="eyebrow">Primer equipo</p><h3>{players.length} futbolistas</h3></div>
        <span>Edad media {summary.averageAge}</span>
      </div>
      <div className="squad-summary">
        <span>ATA <b>{summary.attack}</b></span>
        <span>DEF <b>{summary.defense}</b></span>
        <span>Lesionados <b>{summary.injured}</b></span>
        <span>Nómina <b>{formatMoney(summary.wageTotal)}/sem</b></span>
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
        <p>La presión alta mejora la recuperación pero desgasta más al XI; una mentalidad ofensiva aumenta el ataque y expone la defensa.</p>
      </article>
      <div className="player-list">
        {players.map((player) => {
          const starter = summary.startingIds.includes(player.id);
          return (
            <article className={`player-card ${starter ? 'starter' : ''}`} key={player.id}>
              <div className="player-rating"><b>{player.overall}</b><span>{player.role}</span></div>
              <div className="player-main">
                <strong>{player.name}</strong>
                <span>{player.age} años · POT {player.potential} · {formatMoney(player.value)}</span>
                <small>{starter ? 'XI titular' : 'Suplente'} · Forma {player.form > 0 ? `+${player.form}` : player.form} · Físico {player.fitness}%{player.injuryWeeks ? ` · Lesión ${player.injuryWeeks}J` : ''}</small>
              </div>
              <div className="player-contract"><b>{formatMoney(player.wage)}</b><span>{player.contractYears} año{player.contractYears === 1 ? '' : 's'}</span></div>
              <div className="player-actions">
                <button onClick={() => onRenew(player.id)}>Renovar</button>
                <button className="danger" onClick={() => onSell(player.id)}>Vender</button>
              </div>
              <div className="player-stats"><span>PJ <b>{player.appearances}</b></span><span>G <b>{player.goals}</b></span><span>A <b>{player.assists}</b></span></div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function MarketPanel({ career, summary, onBuy }) {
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
