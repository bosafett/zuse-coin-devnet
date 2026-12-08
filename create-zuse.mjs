// Zuse Coin (ZUSE) - DEVNET ONLY mint script.
// Usage: node create-zuse.mjs            -> dry run (no transactions)
//        METADATA_URI=https://... node create-zuse.mjs --execute
import fs from "fs";
import {
  Connection, Keypair, PublicKey, SystemProgram, Transaction,
} from "@solana/web3.js";
import {
  MINT_SIZE, TOKEN_PROGRAM_ID, createInitializeMint2Instruction, getMinimumBalanceForRentExemptMint,
  getAssociatedTokenAddressSync, createAssociatedTokenAccountInstruction, createMintToInstruction, getMint,
} from "@solana/spl-token";
import { PROGRAM_ID as METADATA_PROGRAM_ID, createCreateMetadataAccountV3Instruction } from "@metaplex-foundation/mpl-token-metadata";

const RPC = "https://api.devnet.solana.com"; // hard-coded: no mainnet path
const NAME = "Zuse Coin", SYMBOL = "ZUSE", DECIMALS = 9;
const SUPPLY = 1_000_000_000n * 10n ** BigInt(DECIMALS);
const execute = process.argv.includes("--execute");
const uri = process.env.METADATA_URI || "";

const payer = Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync("payer.json", "utf8"))));
const conn = new Connection(RPC, "confirmed");
const balance = await conn.getBalance(payer.publicKey);
console.log("Network: devnet | Payer:", payer.publicKey.toBase58(), "| Balance:", balance / 1e9, "SOL");

if (!execute) {
  console.log(`DRY RUN. Would mint ${SUPPLY / 10n ** 9n} ${SYMBOL} (decimals ${DECIMALS}). Metadata URI: ${uri || "(not set)"}`);
  console.log("Re-run with METADATA_URI=<url> and --execute to mint.");
  process.exit(0);
}
if (fs.existsSync("token.json")) throw new Error("token.json exists - refusing to mint twice.");
if (!/^https:\/\//.test(uri) || uri.includes("example.com")) throw new Error("Set METADATA_URI to a real approved https URL.");
if (balance < 0.05e9) throw new Error("Payer balance too low (need >= 0.05 devnet SOL).");

const mint = Keypair.generate();
const ata = getAssociatedTokenAddressSync(mint.publicKey, payer.publicKey);
const [metadata] = PublicKey.findProgramAddressSync(
  [Buffer.from("metadata"), METADATA_PROGRAM_ID.toBuffer(), mint.publicKey.toBuffer()], METADATA_PROGRAM_ID);

const tx = new Transaction().add(
  SystemProgram.createAccount({
    fromPubkey: payer.publicKey, newAccountPubkey: mint.publicKey, space: MINT_SIZE,
    lamports: await getMinimumBalanceForRentExemptMint(conn), programId: TOKEN_PROGRAM_ID }),
  createInitializeMint2Instruction(mint.publicKey, DECIMALS, payer.publicKey, null), // freeze authority: none
  createCreateMetadataAccountV3Instruction(
    { metadata, mint: mint.publicKey, mintAuthority: payer.publicKey, payer: payer.publicKey, updateAuthority: payer.publicKey },
    { createMetadataAccountArgsV3: { data: { name: NAME, symbol: SYMBOL, uri, sellerFeeBasisPoints: 0, creators: null, collection: null, uses: null }, isMutable: true, collectionDetails: null } }),
  createAssociatedTokenAccountInstruction(payer.publicKey, ata, payer.publicKey, mint.publicKey),
  createMintToInstruction(mint.publicKey, ata, payer.publicKey, SUPPLY),
);
// Send, then poll over HTTP. (sendAndConfirmTransaction needs a websocket, which some proxies block.)
const { blockhash, lastValidBlockHeight } = await conn.getLatestBlockhash();
tx.recentBlockhash = blockhash; tx.feePayer = payer.publicKey; tx.sign(payer, mint);
const sig = await conn.sendRawTransaction(tx.serialize());
console.log("sent", sig);
for (let i = 0; ; i++) {
  const st = (await conn.getSignatureStatuses([sig])).value[0];
  if (st?.err) throw new Error("tx failed: " + JSON.stringify(st.err));
  if (st?.confirmationStatus === "confirmed" || st?.confirmationStatus === "finalized") break;
  if (i % 5 === 4 && (await conn.getBlockHeight()) > lastValidBlockHeight) throw new Error("tx expired; check signature " + sig);
  await new Promise(r => setTimeout(r, 2000));
}

// Verify from chain
const m = await getMint(conn, mint.publicKey);
const ok = m.supply === SUPPLY && m.decimals === DECIMALS;
const out = {
  cluster: "devnet", name: NAME, symbol: SYMBOL, mint: mint.publicKey.toBase58(), metadata: metadata.toBase58(),
  tokenAccount: ata.toBase58(), signature: sig, supplyRaw: m.supply.toString(), decimals: m.decimals,
  mintAuthority: m.mintAuthority?.toBase58() ?? null, freezeAuthority: m.freezeAuthority?.toBase58() ?? null, verified: ok,
  explorer: `https://explorer.solana.com/address/${mint.publicKey.toBase58()}?cluster=devnet`,
  solscan: `https://solscan.io/token/${mint.publicKey.toBase58()}?cluster=devnet`,
};
fs.writeFileSync("token.json", JSON.stringify(out, null, 2), { mode: 0o600 });
console.log(out);
