# marosko-web na Cloudflare Workers

Web (vetva `main`) beží na Cloudflare Workers cez adaptér OpenNext (`@opennextjs/cloudflare`).

## Čo sa oproti Verceli zmenilo

- `proxy.ts` → `middleware.ts` (Edge runtime). OpenNext zatiaľ nepodporuje Node.js proxy z Next 16.
- `/tiktok-foto/...` konvertuje fotky cez Cloudflare Images (binding `IMAGES`) namiesto `sharp`.
- Vercel cron (`vercel.json`) → Cron Trigger vo `wrangler.jsonc` + `scheduled` handler vo `worker.ts`.
- ISR cache a tagy (`revalidateTag`) sú vo Workers KV (`NEXT_INC_CACHE_KV`, `NEXT_TAG_CACHE_KV`). Wrangler ich vytvorí pri prvom nasadení.
- `VERCEL_ENV=production` je nastavené vo `wrangler.jsonc`, aby Worker používal rovnaké živé dáta požičovne (Upstash) ako web na Verceli.

## Nasadenie (Workers & Pages → Create → Import a repository)

- Repozitár: `eshop-marosko-beep/marosko-web`, vetva `main` (každý push do main sa nasadí sám)
- Build command: `npx opennextjs-cloudflare build`
- Deploy command: `npm run cf-deploy` (najprv obyčajný `wrangler deploy`, ktorý vytvorí KV úložiská, potom `opennextjs-cloudflare deploy`, ktorý naplní cache)
- Build variables: `NEXT_PUBLIC_SITE_URL=https://www.marosko.sk`, `NEXT_PUBLIC_GA_ID=<z Vercelu>`

## Premenné (Settings → Variables and Secrets, typ Secret)

AUTH_SECRET, CHAT_BACKEND_URL, CONTACT_FROM_EMAIL, CRON_SECRET, HEUREKA_API_KEY,
KV_REST_API_URL, KV_REST_API_TOKEN, RENTAL_ADMIN_EMAILS, RENTAL_FROM_EMAIL,
RENTAL_NOTIFY_EMAIL, RESEND_API_KEY, TIKTOK_AGENT_TOKEN, TIKTOK_CLIENT_KEY,
TIKTOK_CLIENT_SECRET, TIKTOK_REDIRECT_URI, X_AGENT_TOKEN, X_CLIENT_ID,
X_CLIENT_SECRET, X_REDIRECT_URI

## Lokálne

```
npm run preview   # build + wrangler dev v runtime Cloudflare
```
