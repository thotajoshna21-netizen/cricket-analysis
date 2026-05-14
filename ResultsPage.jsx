import { useLocation, useNavigate, Link } from 'react-router-dom';
import RoleBadge from '../components/RoleBadge';

const ROLE_ICONS = {
  Wicketkeeper: '🧤',
  Batsman: '🏏',
  Bowler: '⚡',
  'All-rounder': '⭐',
};

function StarRating({ rating }) {
  const full  = Math.floor(rating);
  const frac  = rating - full;
  const empty = 5 - Math.ceil(rating);
  return (
    <span className="flex items-center gap-0.5 text-sm">
      {[...Array(full)].map((_, i) => <span key={`f${i}`} style={{ color: 'var(--gold)' }}>★</span>)}
      {frac >= 0.5 && <span style={{ color: 'var(--gold)', opacity: 0.6 }}>★</span>}
      {[...Array(empty)].map((_, i) => <span key={`e${i}`} className="text-gray-600">★</span>)}
      <span className="text-xs text-gray-400 ml-1">{rating.toFixed(1)}</span>
    </span>
  );
}

function PlayerCard({ player, idx }) {
  return (
    <div className="player-card gold-border rounded-xl p-4 fade-up"
         style={{ background: '#0D1117', animationDelay: `${idx * 0.05}s` }}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <h4 className="font-heading font-semibold text-base text-white">{player.name}</h4>
          <div className="flex items-center gap-2 mt-1">
            <RoleBadge role={player.role} />
            {player.nationality === 'Overseas' && (
              <span className="text-xs px-1.5 py-0.5 rounded"
                    style={{ background: 'rgba(99,102,241,0.2)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.3)' }}>
                OVERSEAS
              </span>
            )}
          </div>
        </div>
        <div className="text-right">
          <div className="font-heading text-xl font-bold" style={{ color: 'var(--gold)' }}>
            ₹{player.predicted_price.toFixed(1)} Cr
          </div>
          <div className="text-xs text-gray-500">predicted price</div>
        </div>
      </div>
      <div className="flex items-center justify-between mt-3 pt-3"
           style={{ borderTop: '1px solid var(--border)' }}>
        <div className="text-xs text-gray-500">
          Base: <span className="text-gray-300">₹{player.base_price.toFixed(1)} Cr</span>
        </div>
        <StarRating rating={player.demand_rating} />
      </div>
    </div>
  );
}

export default function ResultsPage() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state?.result) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-gray-400">No results found.</p>
        <Link to="/team" className="btn-gold px-6 py-3 rounded-xl font-bold">← Go Back</Link>
      </div>
    );
  }

  const { result, teamName } = state;
  const {
    originalPurse, totalSpend, remainingPurse,
    currentComposition, missingRoles, recommendations,
  } = result;

  const totalRecommended = recommendations.reduce((s, r) => s + r.recommended.length, 0);

  return (
    <div className="pitch-bg min-h-screen py-12 px-6">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-10 fade-up flex-wrap gap-4">
          <div>
            <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Auction Report</div>
            <h1 className="font-heading text-4xl font-bold">
              {teamName} <span style={{ color: 'var(--gold)' }}>PICKS</span>
            </h1>
          </div>
          <button onClick={() => navigate('/team')}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold border transition-all"
            style={{ borderColor: 'var(--border)', color: '#8B949E' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor='var(--gold)'; e.currentTarget.style.color='var(--gold)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='#8B949E'; }}>
            ← New Analysis
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10 fade-up">
          {[
            { label: 'Original Purse', value: `₹${originalPurse} Cr`, icon: '💰', color: 'var(--gold)' },
            { label: 'Estimated Spend', value: `₹${totalSpend} Cr`, icon: '📉', color: '#f87171' },
            { label: 'Remaining Purse', value: `₹${remainingPurse} Cr`, icon: '🏦', color: '#34d399' },
            { label: 'Players Suggested', value: totalRecommended, icon: '👤', color: '#60a5fa' },
          ].map((s, i) => (
            <div key={i} className="gold-border rounded-xl p-4 text-center"
                 style={{ background: 'var(--card)' }}>
              <div className="text-2xl mb-2">{s.icon}</div>
              <div className="font-heading text-2xl font-bold" style={{ color: s.color }}>{s.value}</div>
              <div className="text-xs text-gray-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Current Squad Composition */}
        <div className="mb-10 gold-border rounded-2xl p-6 fade-up" style={{ background: 'var(--card)' }}>
          <h2 className="font-heading text-xl font-bold mb-5">
            📋 CURRENT SQUAD COMPOSITION
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(currentComposition).map(([role, count]) => {
              const required = { Wicketkeeper: 1, Batsman: 3, Bowler: 3, 'All-rounder': 4 }[role];
              const ok = count >= required;
              return (
                <div key={role} className="rounded-xl p-4 text-center"
                     style={{ background: ok ? 'rgba(16,185,129,0.07)' : 'rgba(239,68,68,0.07)',
                              border: `1px solid ${ok ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.25)'}` }}>
                  <div className="text-2xl mb-1">{ROLE_ICONS[role]}</div>
                  <div className="font-heading text-2xl font-bold" style={{ color: ok ? '#34d399' : '#f87171' }}>
                    {count}/{required}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">{role}</div>
                  <div className="text-xs mt-1" style={{ color: ok ? '#34d399' : '#f87171' }}>
                    {ok ? '✓ Filled' : `Need ${required - count}`}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Missing Roles */}
        {missingRoles.length > 0 && (
          <div className="mb-8 fade-up">
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-sm text-gray-400">Missing roles:</span>
              {missingRoles.map(r => (
                <span key={r} className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold"
                      style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171' }}>
                  {ROLE_ICONS[r]} {r}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {recommendations.length === 0 ? (
          <div className="text-center py-20 gold-border rounded-2xl" style={{ background: 'var(--card)' }}>
            <div className="text-5xl mb-4">🏆</div>
            <h3 className="font-heading text-2xl font-bold mb-2" style={{ color: 'var(--gold)' }}>Squad is Balanced!</h3>
            <p className="text-gray-400">Your current squad meets all role requirements.</p>
          </div>
        ) : (
          <div className="space-y-10">
            {recommendations.map(({ role, need, recommended }) => (
              <div key={role} className="fade-up">
                <div className="flex items-center gap-3 mb-5">
                  <span className="text-2xl">{ROLE_ICONS[role]}</span>
                  <div>
                    <h2 className="font-heading text-2xl font-bold">
                      {role.toUpperCase()} <span className="text-gray-400 font-normal text-lg">— Need {need}</span>
                    </h2>
                  </div>
                </div>

                {recommended.length === 0 ? (
                  <div className="p-6 rounded-xl text-center text-sm text-gray-400"
                       style={{ background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.2)' }}>
                    ⚠️ No affordable {role.toLowerCase()}s found within remaining purse (₹{remainingPurse} Cr).
                    Consider revising budget allocation.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {recommended.map((player, idx) => (
                      <PlayerCard key={player.id} player={player} idx={idx} />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Footer actions */}
        <div className="mt-12 flex flex-wrap gap-4 justify-center fade-up">
          <Link to="/team" className="btn-gold px-8 py-3 rounded-xl font-bold">
            🔄 Analyze Another Team
          </Link>
          <Link to="/players"
            className="px-8 py-3 rounded-xl font-semibold border transition-all"
            style={{ borderColor: 'var(--border)', color: '#8B949E' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor='var(--gold)'; e.currentTarget.style.color='var(--gold)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='#8B949E'; }}>
            Browse All Players →
          </Link>
        </div>
      </div>
    </div>
  );
}
