# Zuse Coin (ZUSE) - mainnet readiness checklist

**Status: DEVNET ONLY. No mainnet action has been taken. Nothing here authorizes one.**
Mainnet work starts only after the owner sends an explicit "mainnet" message, separate from this document.
This is a planning checklist, not legal or financial advice.

## 1. Decision gate
- [ ] Owner states in writing that mainnet is approved, and the budget in real SOL/USD.
- [ ] Owner accepts that the real-money loss risk is theirs and that ZUSE may have zero value.
- [ ] Purpose stays: meme / collectible only. No promised profit, revenue share, buybacks, or utility.
- [ ] Not tied to Selene or to Zuse Holdings LLC revenue or profits, in any wording.

## 2. Legal and compliance (before anything public)
- [ ] Lawyer reviews: securities / commodities risk, consumer-protection rules, state and federal, and issuer liability for Zuse Holdings LLC.
- [ ] Decide who the issuer is (the LLC or a separate entity) and keep the token's assets and risks away from company operations.
- [ ] Tax treatment of holding, selling, and giving away tokens (accountant).
- [ ] Review Crypto.com App terms for moving funds to a self-custody wallet.
- [ ] Marketing rules: no price targets, no "to the moon", no returns, no urgency pressure, no paid-shill without disclosure.
- [ ] Written risk disclaimer on every public surface.

## 3. Keys and authorities
- [ ] Generate a NEW mainnet payer and mint keypair on a clean machine. Never reuse devnet keys.
- [ ] Use a hardware wallet for the mint/update authority. Back up the seed offline, split storage.
- [ ] Decide mint authority: revoke (fixed 1B supply, provable) or keep (flexible, but holders must trust you). Revoking is irreversible.
- [ ] Decide freeze authority: keep none (current design).
- [ ] Decide metadata mutability: immutable is more credible; mutable allows fixing the logo/URI.
- [ ] Never commit keys; .gitignore and chmod 600 stay in place.

## 4. Metadata and branding
- [ ] Final logo, with the ring text removed as requested; confirm Zuse Holdings owns the artwork.
- [ ] Host metadata at a stable URL on `main` or a permanent store, not on a feature branch.
- [ ] Confirm the JSON has no profit or utility claims.

## 5. Cost estimate (real money)
- [ ] Mint + metadata + token account rent: roughly 0.02 SOL.
- [ ] Keep a SOL buffer for fees; check current SOL price.
- [ ] If adding a liquidity pool: pool creation fees plus the SOL and ZUSE you deposit. This can be lost.

## 6. Distribution and liquidity (each is a separate decision)
- [ ] Holder plan: how much stays with the founder, vesting or lock, and what is public.
- [ ] Locking founder tokens publicly lowers rug-pull suspicion.
- [ ] Liquidity is optional. Without a pool, ZUSE has no market. With one, price swings and loss are real. Understand impermanent loss and sniper bots.
- [ ] Do not trade your own token to create fake volume (market manipulation).
- [ ] Airdrops: collect no private keys, no payments; check local rules on giveaways.

## 7. Technical dry run
- [ ] Re-run the full flow on devnet with the final logo and mutability settings.
- [ ] Fix confirm step in `create-zuse.mjs` to poll over HTTP (the websocket confirm failed in the sandbox).
- [ ] Switch RPC from the public endpoint to a reliable paid or free-tier provider; add an explicit mainnet flag so devnet can never run by accident.
- [ ] Verify on-chain readback: supply, decimals, authorities, metadata.

## 8. After launch
- [ ] Publish the mint address only from official channels to avoid fake-token confusion.
- [ ] Monitor for impersonators and scam tokens using the same name.
- [ ] Keep a record of every transaction for tax and audit.
- [ ] Have a plan to stop: what you will do if the coin gets no interest or causes problems.

## Open items today
- Logo: awaiting the source file; ring text to be removed.
- Dashboard: written, not yet browser-tested with live data.
- README and script confirm fix: not done.
