# Performance Benchmark Report

## Production Route Response Times (Next.js 16.5.2 `next start`)
Measured against `http://localhost:3099`:
- `/`: HTTP 200, 0.0218s, 39,892 B HTML
- `/showroom`: HTTP 200, 0.0055s, 26,232 B HTML
- `/architecture`: HTTP 200, 0.0059s, 70,215 B HTML
- `/interiors`: HTTP 200, 0.0053s, 54,455 B HTML
- `/projects`: HTTP 200, 0.0054s, 58,605 B HTML
- `/services`: HTTP 200, 0.0056s, 62,771 B HTML
- `/xr-vr`: HTTP 200, 0.0055s, 55,387 B HTML

## Build Performance
- Turbopack compile time: 2.4s
- TypeScript check: 4.0s
- Static page generation: 30/30 pages in 1,023ms
