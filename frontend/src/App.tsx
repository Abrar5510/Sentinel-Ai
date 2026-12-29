import { useEffect, useState } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
// Points every protocol gets while the other inputs in ml-service/main.py are placeholders:
// 24h change 12.5, whales 15, liquidations 20, volatility 10, code activity 2.5.
const FIXED_POINTS = 60;

type Protocol = { name: string; slug: string; riskLevel: string };
type Health = { protocol: string; healthScore: number; confidence: number; trend: string; riskFactors: string[] };

function Report({ health }: { health: Health }) {
  const live = Math.max(0, health.healthScore - FIXED_POINTS);
  return (
    <section aria-label="Health report" className="mt-12 border-t border-line pt-10">
      <h2 className="text-2xl font-bold">{health.protocol}</h2>
      <p className="mt-2 text-7xl font-bold tabular-nums tracking-tight">
        {health.healthScore}
        <span className="text-2xl font-normal text-muted"> of 100</span>
      </p>

      <div className="mt-6 flex h-5 gap-0.5" aria-hidden="true">
        <div className="bg-ink/30" style={{ width: `${Math.min(FIXED_POINTS, health.healthScore)}%` }} />
        <div className="rounded-r bg-signal" style={{ width: `${live}%` }} />
      </div>
      <p className="mt-3 text-muted">
        {FIXED_POINTS} points are the same for every protocol. About {live} came from live value locked and news.
      </p>

      <dl className="mt-8 grid gap-6 sm:grid-cols-2">
        <div>
          <dt className="text-muted">Confidence</dt>
          <dd className="text-xl font-bold">{health.confidence}% (a fixed value)</dd>
        </div>
        <div>
          <dt className="text-muted">Trend</dt>
          <dd className="text-xl font-bold capitalize">{health.trend}</dd>
        </div>
      </dl>

      <h3 className="mt-8 text-lg font-bold">Risk factors</h3>
      {health.riskFactors.length > 0 ? (
        <ul className="mt-2 list-disc pl-5 text-alert">
          {health.riskFactors.map((risk) => <li key={risk}>{risk}</li>)}
        </ul>
      ) : (
        <p className="mt-2 text-muted">None reported. The only check is a fall in value locked, which is not live yet.</p>
      )}
    </section>
  );
}

export default function App() {
  const [protocols, setProtocols] = useState<Protocol[]>([]);
  const [slug, setSlug] = useState('');
  const [health, setHealth] = useState<Health | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProtocols = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await axios.get(`${API_URL}/real/protocols`);
      setProtocols(data.protocols);
      setSlug(data.protocols[0]?.slug ?? '');
    } catch {
      setError('The protocol list could not load. Check that the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProtocols();
  }, []);

  const checkHealth = async () => {
    setLoading(true);
    setError('');
    setHealth(null);
    try {
      const { data } = await axios.get(`${API_URL}/real/protocol/${slug}/health`);
      setHealth(data);
    } catch {
      setError('The health check failed. The backend, the scoring service or DefiLlama may be down.');
    } finally {
      setLoading(false);
    }
  };

  const ready = protocols.length > 0;

  return (
    <div className="min-h-[100dvh] bg-page font-sans text-lg text-ink">
      <main className="mx-auto max-w-3xl px-5 py-10 md:py-16">
        <p className="font-bold">SentinelAI</p>
        <h1 className="mt-8 text-4xl font-bold leading-tight tracking-tight md:text-5xl">Check Protocol Health</h1>
        <p className="mt-4 max-w-[52ch] text-muted">
          A prototype that scores a DeFi protocol from 0 to 100 with a fixed formula. Not financial advice.
        </p>

        <form
          className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-end"
          onSubmit={(event) => {
            event.preventDefault();
            if (ready) checkHealth();
            else loadProtocols();
          }}
        >
          <label className="flex-1 font-bold">
            Protocol
            <select
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              disabled={!ready}
              className="mt-2 block h-12 w-full rounded border border-muted bg-page px-3 font-normal"
            >
              {protocols.map((p) => (
                <option key={p.slug} value={p.slug}>{p.name}, {p.riskLevel} risk</option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            disabled={loading}
            className="h-12 whitespace-nowrap rounded bg-signal px-6 font-bold text-[#1a1a17] active:translate-y-px disabled:opacity-60"
          >
            {loading ? 'Loading...' : ready ? 'Check Health' : 'Try again'}
          </button>
        </form>

        <div aria-live="polite">
          {error && <p className="mt-6 text-alert">{error}</p>}
          {health && <Report health={health} />}
        </div>
      </main>
    </div>
  );
}
