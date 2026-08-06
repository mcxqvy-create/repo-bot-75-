# SPY NY Open Autonomous Paper Bot — 75% Stop

This is the separate 75%-stop version of the SPY NY Open bot. It is otherwise identical to the full-opening-range version and is hard-blocked to Alpaca Paper Trading and SPY.

## The only strategy change

- Long: `initial stop = opening high − 0.75 × opening range`
- Short: `initial stop = opening low + 0.75 × opening range`
- That entry-to-stop distance defines 1R.
- At +0.5R the stop moves to breakeven; every additional +0.5R advances the stop by another 0.5R.

All opening-range, VWAP, first-breakout, position-sizing, stale-data, duplicate-order, and market-close rules remain unchanged.

## Critical account separation

Do not run this bot and the full-range bot against the same Alpaca paper account. Both manage SPY and would see or interfere with the same position and orders. For a valid A/B comparison, use a second Alpaca paper account/key pair with the same $100,000 starting equity, or enable only one bot at a time.

## Environment variables

Add these in the second Vercel project under **Settings > Environment Variables**:

```text
APCA_API_KEY_ID=SECOND_ALPACA_PAPER_KEY
APCA_API_SECRET_KEY=SECOND_ALPACA_PAPER_SECRET
APCA_API_BASE_URL=https://paper-api.alpaca.markets
APCA_DATA_BASE_URL=https://data.alpaca.markets
AUTOMATION_SECRET=SEPARATE_RANDOM_SECRET_WITH_AT_LEAST_32_CHARACTERS
BOT_ENABLED=false
DRY_RUN=true
ALLOWED_SYMBOL=SPY
MAX_ALERT_AGE_SECONDS=900
MAX_ORDER_QUANTITY=100000
MAX_OPENING_RANGE=2.40
MIN_VWAP_DISTANCE=0.05
MAX_VWAP_DISTANCE=0.15
MAX_SIGNAL_DELAY_SECONDS=180
MAX_DATA_LAG_SECONDS=420
CLOSE_BEFORE_MINUTES=5
```

## Deploy

1. Create a separate private GitHub repository.
2. Upload the contents of `spy-paper-bot-75` so `package.json`, `api`, and `lib` are at the repository root.
3. Import it as a new Vercel project.
4. Add the environment variables above and deploy.
5. Open `https://YOUR-SECOND-PROJECT.vercel.app/api/health`.

Expected fields:

```json
{
  "ok": true,
  "service": "spy-ny-open-paper-bot-75-percent-stop",
  "version": "2.0.0",
  "mode": "autonomous-alpaca-polling-75-percent-stop",
  "stopDepth": 0.75,
  "paperOnly": true,
  "botEnabled": false,
  "dryRun": true,
  "allowedSymbol": "SPY",
  "schedulerConfigured": true
}
```

Test the endpoint in PowerShell:

```powershell
$BotUrl = "https://YOUR-SECOND-PROJECT.vercel.app"
$Secret = "YOUR_SECOND_AUTOMATION_SECRET"
Invoke-RestMethod -Uri "$BotUrl/api/run?secret=$Secret" -Method Get
```

## Free scheduler

Create a second job at cron-job.org:

- Title: `SPY Paper Bot 75 Percent Stop`
- URL: `https://YOUR-SECOND-PROJECT.vercel.app/api/run?secret=YOUR_SECOND_AUTOMATION_SECRET`
- Method: `GET`
- Frequency: every minute

Keep `BOT_ENABLED=false` and `DRY_RUN=true` while checking the deployment. To permit autonomous paper orders, change them to:

```text
BOT_ENABLED=true
DRY_RUN=false
```

Then redeploy and verify `/api/health` again.

## Risk sizing

- Equity at or below $100,000: risk budget is $1,000.
- Equity above $100,000: risk budget is 1% of current equity.
- Quantity is rounded down to whole shares and capped by buying power.
- Every entry is an OTO order with its broker-side stop attached.

## Zero-cost polling limitation

The free scheduler checks once per minute. The initial broker-side stop remains active continuously, but a newly earned 0.5R trailing level can be recognized late. Alpaca's free IEX-only data can also differ from TradingView. If the latest bar is stale, the bot fails closed and returns `stale_market_data` rather than entering.

## Local verification

With Node.js 20 or newer:

```bash
npm test
npm run check
```
