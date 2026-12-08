import fs from "fs";
import { Connection, Keypair, PublicKey, Transaction } from "@solana/web3.js";
import { getAssociatedTokenAddressSync, createAssociatedTokenAccountIdempotentInstruction, createTransferCheckedInstruction, getAccount } from "@solana/spl-token";
const conn = new Connection("https://api.devnet.solana.com", "confirmed"); // devnet only
const payer = Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync("payer.json", "utf8"))));
const mint = new PublicKey(JSON.parse(fs.readFileSync("token.json", "utf8")).mint);
const to = new PublicKey(process.argv[2]);
if (!PublicKey.isOnCurve(to.toBytes())) throw new Error("address is not a valid wallet pubkey");
const AMOUNT = 1_000_000n * 10n ** 9n;
const src = getAssociatedTokenAddressSync(mint, payer.publicKey), dst = getAssociatedTokenAddressSync(mint, to);
const tx = new Transaction().add(
  createAssociatedTokenAccountIdempotentInstruction(payer.publicKey, dst, to, mint),
  createTransferCheckedInstruction(src, mint, dst, payer.publicKey, AMOUNT, 9));
const { blockhash, lastValidBlockHeight } = await conn.getLatestBlockhash();
tx.recentBlockhash = blockhash; tx.feePayer = payer.publicKey; tx.sign(payer);
const sig = await conn.sendRawTransaction(tx.serialize());
console.log("sent", sig);
for (let i = 0; i < 60; i++) { // poll over HTTP (websocket is blocked in this sandbox)
  const s = (await conn.getSignatureStatuses([sig])).value[0];
  if (s?.err) throw new Error("tx failed: " + JSON.stringify(s.err));
  if (s?.confirmationStatus === "confirmed" || s?.confirmationStatus === "finalized") break;
  await new Promise(r => setTimeout(r, 2000));
}
console.log("recipient balance:", (await getAccount(conn, dst)).amount / 10n ** 9n, "ZUSE");
console.log("recipient token account:", dst.toBase58());
console.log(`https://explorer.solana.com/tx/${sig}?cluster=devnet`);
