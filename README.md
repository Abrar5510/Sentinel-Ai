# SentinelAI

![A health check for Aave V3, with sample input](docs/site.jpg)

Prototype DeFi protocol health checker: pick Aave V3 or GMX and get a 0-100 score.

**Status: hackathon-style prototype.** It compiles and builds; it has not been run end to end here.

- The score is a fixed weighted formula, not a trained model. Of its inputs only TVL (DefiLlama) and a keyword
  sentiment count (NewsAPI, neutral without a key) are live. 24h TVL change, whale activity, liquidation risk and
  volatility are placeholders, and "confidence" is always 85. With those
  placeholders, 60 of the 100 points are the same for every protocol.
- `POST /api/real/onboard` creates a Circle developer-controlled wallet. It has no authentication; do not expose it.
  The chain ID in `circleWalletService.ts` (`ARQ-TESTNET`) is unverified.
- The ElevenLabs voice alert and USDC balance services exist but no route uses them.

## Setup

Needs Node, Python 3.12 and PostgreSQL.

```bash
# ML service (port 8000)
cd ml-service && pip install -r requirements.txt && python main.py

# Backend (port 3000)
cd backend && cp .env.example .env   # DATABASE_URL and the Circle keys are required
npm install && npm run dev

# Frontend (port 3001)
cd frontend && npm install && npm run dev   # set VITE_API_URL if the backend is not on localhost:3000
```

## Layout

| Path | Contents |
|---|---|
| `backend/` | Express + TypeScript API, data sources, Postgres schema |
| `frontend/` | React + Vite + Tailwind UI |
| `ml-service/` | FastAPI scoring endpoint |
| `setup/` | Original build notes; they describe more than what is implemented |
