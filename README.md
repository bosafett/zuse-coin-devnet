# Zuse Coin (ZUSE) - devnet test

**DEVNET TEST ONLY. No real value. Meme / collectible only: no promise of profit, revenue share, or utility, and no connection to Zuse Holdings LLC revenue.**
Mainnet is out of scope. The RPC is hard-coded to devnet.

| | |
|---|---|
| Name / ticker | Zuse Coin / ZUSE |
| Chain | Solana devnet |
| Supply | 1,000,000,000 (9 decimals) |
| Mint | `Cky5TtVHsLhEmH29mPcW4zyaUsnUqkJQ7f29ySPgvFy4` |
| Freeze authority | none |

## Setup
```
npm install
```
Node 20+. Keys: `payer.json` is a Solana keypair (JSON byte array), `chmod 600`, git-ignored. Never commit or share it.

## Fund devnet SOL
The Crypto.com App holds mainnet money and cannot fund devnet.
1. Open https://faucet.solana.com, choose Devnet, paste the payer's **public** address, request 1-2 SOL. Limit: about 2 requests per 8 hours per address/IP.
2. Fallback: a Phantom/Solflare wallet set to Devnet gets SOL from the same faucet, then send it to the payer. Other devnet faucets (QuickNode, Helius) may need a free account.
3. Minting costs about 0.013 SOL.

## Run the mint
```
node create-zuse.mjs                                   # dry run, no transaction
METADATA_URI=https://.../zuse-coin.json node create-zuse.mjs --execute
```
Refuses to run twice (if `token.json` exists), needs a real https metadata URL, and writes `token.json` with the mint, metadata, signature and links. If a mint landed but `token.json` is missing, run `node verify.mjs <signature>` to rebuild it from the chain.

## Verify on Explorer
Open `https://explorer.solana.com/address/<MINT>?cluster=devnet` (or `https://solscan.io/token/<MINT>?cluster=devnet`). Check supply 1,000,000,000, decimals 9, mint authority = your payer, freeze authority none, and metadata name/symbol/URI.

## Send test tokens
`node send-test.mjs <devnet wallet address>` sends 1,000,000 ZUSE (devnet) and creates the recipient token account if needed. Use a Phantom wallet set to Devnet.

## Practice revoking mint authority (devnet)
`npm run practice-revoke` makes a throwaway mint, revokes its mint authority, and proves extra minting fails. It does NOT touch real ZUSE. Revoking is irreversible on any mint.

## Update metadata URI
`NEW_URI=https://.../zuse-coin.json node update-uri.mjs` (dry run) then add `--execute`. Needs the payer to be the update authority. Devnet only.

## Metadata
`metadata/zuse-coin.json` and `metadata/logo.png` are served from `main` via raw.githubusercontent.com. Do not delete or rename them: wallets read them through the on-chain URI.

## Dashboard (read-only)
```
cd dashboard && python3 -m http.server 8080   # open http://localhost:8080
```
Reads live from devnet RPC. No wallet connect, no keys, no trading.

## Behind a proxy
If Node cannot reach devnet, use `NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=<ca bundle>`.

## Not done / next
- Mainnet is NOT approved. See `docs/MAINNET_READINESS.md`.
