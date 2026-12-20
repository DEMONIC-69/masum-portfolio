# Market sentiment feeds

The browser requests supported prices directly from [biquote](https://api.biquote.io/docs/) without an API key. Its [terms](https://api.biquote.io/terms.html) permit displaying data and derived charts, subject to their conditions. The feed is indicative and has no service-level guarantee. The Worker supplies public Kraken BTC/USD candles and optionally Twelve Data candles.

## Indian indices and exchange data

The free public feed does not currently provide fresh Nifty 50 data or Sensex and Bank Nifty. These selections show an unavailable message until a suitable provider is configured. The Nasdaq public fallback is a US Tech 100 CFD, not the official Nasdaq 100 index.

To enable additional coverage, obtain a Twelve Data key with the required instrument, interval and public display rights. Check the provider’s symbol directory and subscription entitlements for each index. The Worker defaults to NIFTY, SENSEX, BANKNIFTY, NDX and SPX for indices. These names may differ by exchange or plan. Set SYMBOL_NIFTY, SYMBOL_SENSEX, SYMBOL_BANKNIFTY, SYMBOL_NASDAQ or SYMBOL_SP500 in the Worker environment to the provider’s exact symbols when necessary.

From the portfolio root, deploy with Wrangler, then enter the key locally when prompted.

```powershell
npx wrangler deploy --config workers/market-sentiment/wrangler.jsonc
npx wrangler secret put TWELVE_DATA_API_KEY --config workers/market-sentiment/wrangler.jsonc
```

The Worker returns historical candles for the configured provider to the dashboard. Verify your provider's redistribution and display terms before enabling public access. No key is bundled in the site. The Worker is used first for configured coverage, and the public browser feed is the fallback for supported markets. Bitcoin uses Kraken without a key when Twelve Data is not configured.

The meter excludes open candles, refreshes every minute while visible and estimates next-close direction using historical price movement. The percentage is not a calibrated forecast. Weekly and monthly biquote bars are grouped from daily bars in UTC.

