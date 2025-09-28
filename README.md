# Riskxlab-saturdaynightspecial

**What’s inside**
- Tabs: **Email/Text**, **Checks**, **Crypto Wallet**
- **Checks:** image upload, **OCR (Tesseract.js)**, **edge detection** (threshold/opacity + toggle), thumbnail, **ABA checksum + API lookup**
- **Email:** **domain scan** (.gov/.mil flagging) + **domain age hook**
- **Wallets:** **Etherscan lookup** (balance + tx count)
- **Balanced Scoring Engine**: scores **Email**, **Checks**, **Wallets** → updates the **Risk Score ring**, **Risk Analysis donut**, and **Identified Risks** flags

**Configure APIs (client-side demo)**
Edit `config.js`:
```js
export const CONFIG = {
  WHOIS_API_URL: 'https://YOUR_PROXY/whois?domain=',
  ABA_API_URL: 'https://YOUR_PROXY/aba?rn=',
  ETHERSCAN_API_KEY: 'YOUR_ETHERSCAN_KEY'
};
```
> Use a small proxy (Cloudflare Worker / Vercel / Render) to avoid CORS for WHOIS & ABA.

**Deploy on GitHub Pages**
1. Create repo, add files at root, commit/push.
2. Settings → Pages → Deploy from **main** / **root**.
3. Open the Pages URL.

**Notes**
- All functionality uses browser-side JS with public CDNs (Chart.js, Tesseract.js).
- Replace the heuristic scoring with your server engine when ready.
