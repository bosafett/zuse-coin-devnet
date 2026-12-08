// DEVNET practice: throwaway mint, then revoke mint authority and prove it. Does NOT touch real ZUSE.
import fs from "fs";
import { Connection, Keypair, SystemProgram, Transaction } from "@solana/web3.js";
import { MINT_SIZE, TOKEN_PROGRAM_ID, AuthorityType, createInitializeMint2Instruction, getMinimumBalanceForRentExemptMint,
  getAssociatedTokenAddressSync, createAssociatedTokenAccountInstruction, createMintToInstruction, createSetAuthorityInstruction, getMint } from "@solana/spl-token";
const conn = new Connection("https://api.devnet.solana.com", "confirmed"); // devnet only
const payer = Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync("payer.json", "utf8"))));
async function send(ixs, signers) {
  const tx = new Transaction().add(...ixs);
  tx.recentBlockhash = (await conn.getLatestBlockhash()).blockhash; tx.feePayer = payer.publicKey; tx.sign(...signers);
  const sig = await conn.sendRawTransaction(tx.serialize());
  for (let i = 0; i < 60; i++) {
    const s = (await conn.getSignatureStatuses([sig])).value[0];
    if (s?.err) throw new Error("tx failed: " + JSON.stringify(s.err));
    if (["confirmed", "finalized"].includes(s?.confirmationStatus)) return sig;
    await new Promise(r => setTimeout(r, 2000));
  }
  throw new Error("timeout " + sig);
}
const mint = Keypair.generate(), ata = getAssociatedTokenAddressSync(mint.publicKey, payer.publicKey);
const s1 = await send([
  SystemProgram.createAccount({ fromPubkey: payer.publicKey, newAccountPubkey: mint.publicKey, space: MINT_SIZE, lamports: await getMinimumBalanceForRentExemptMint(conn), programId: TOKEN_PROGRAM_ID }),
  createInitializeMint2Instruction(mint.publicKey, 9, payer.publicKey, null),
  createAssociatedTokenAccountInstruction(payer.publicKey, ata, payer.publicKey, mint.publicKey),
  createMintToInstruction(mint.publicKey, ata, payer.publicKey, 1_000n * 10n ** 9n)], [payer, mint]);
let m = await getMint(conn, mint.publicKey);
console.log("1) throwaway mint", mint.publicKey.toBase58(), "| supply", (m.supply / 10n ** 9n).toString(), "| mintAuthority", m.mintAuthority?.toBase58());
const s2 = await send([createSetAuthorityInstruction(mint.publicKey, payer.publicKey, AuthorityType.MintTokens, null)], [payer]);
m = await getMint(conn, mint.publicKey);
console.log("2) revoked | mintAuthority now:", m.mintAuthority, "| supply", (m.supply / 10n ** 9n).toString(), "| revoke tx", s2);
try { await send([createMintToInstruction(mint.publicKey, ata, payer.publicKey, 1n)], [payer]); console.log("3) UNEXPECTED: extra mint succeeded"); }
catch (e) { console.log("3) extra mint correctly rejected:", String(e.message).slice(0, 120)); }
console.log(`https://explorer.solana.com/address/${mint.publicKey.toBase58()}?cluster=devnet`);
