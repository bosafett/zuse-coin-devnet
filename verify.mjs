import fs from "fs";
import { Connection, PublicKey } from "@solana/web3.js";
import { getMint, getAssociatedTokenAddressSync, getAccount } from "@solana/spl-token";
import { PROGRAM_ID as MP } from "@metaplex-foundation/mpl-token-metadata";
const conn = new Connection("https://api.devnet.solana.com", "finalized");
const sig = process.argv[2];
const payer = new PublicKey("62gMorRdtHFbL7aXv8FbWDgapjTz6gyCzyaaTuCE9MoL");
const tx = await conn.getTransaction(sig, { maxSupportedTransactionVersion: 0 });
const keys = tx.transaction.message.staticAccountKeys ?? tx.transaction.message.accountKeys;
// mint = the 2nd signer (new account created by createAccount)
const mintPk = keys[1];
const m = await getMint(conn, mintPk);
const ata = getAssociatedTokenAddressSync(mintPk, payer);
const acc = await getAccount(conn, ata);
const [meta] = PublicKey.findProgramAddressSync([Buffer.from("metadata"), MP.toBuffer(), mintPk.toBuffer()], MP);
const mi = await conn.getAccountInfo(meta);
const txt = mi.data.toString("utf8").replace(/\0/g, "");
const out = {
  cluster: "devnet", mint: mintPk.toBase58(), metadata: meta.toBase58(), tokenAccount: ata.toBase58(), signature: sig,
  supplyRaw: m.supply.toString(), supplyWhole: (m.supply / 10n ** 9n).toString(), decimals: m.decimals,
  mintAuthority: m.mintAuthority?.toBase58() ?? null, freezeAuthority: m.freezeAuthority?.toBase58() ?? null,
  ataBalanceRaw: acc.amount.toString(), onChainMetadataHas: { name: txt.includes("Zuse Coin"), symbol: txt.includes("ZUSE"), uri: txt.includes("zuse-coin.json") },
  verified: m.supply === 1_000_000_000n * 10n ** 9n && m.decimals === 9,
  explorer: `https://explorer.solana.com/address/${mintPk.toBase58()}?cluster=devnet`,
  explorerTx: `https://explorer.solana.com/tx/${sig}?cluster=devnet`,
  solscan: `https://solscan.io/token/${mintPk.toBase58()}?cluster=devnet`,
  solscanTx: `https://solscan.io/tx/${sig}?cluster=devnet`,
};
fs.writeFileSync("token.json", JSON.stringify(out, null, 2), { mode: 0o600 });
console.log(out);
