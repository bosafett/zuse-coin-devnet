// Update the on-chain metadata URI (devnet only). Needs payer.json = update authority.
// Usage: NEW_URI=https://.../zuse-coin.json node update-uri.mjs [--execute]
import fs from "fs";
import { Connection, Keypair, PublicKey, Transaction } from "@solana/web3.js";
import { PROGRAM_ID, Metadata, createUpdateMetadataAccountV2Instruction } from "@metaplex-foundation/mpl-token-metadata";
const conn = new Connection("https://api.devnet.solana.com", "confirmed"); // devnet only
const payer = Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync("payer.json", "utf8"))));
const mint = new PublicKey(JSON.parse(fs.readFileSync("token.json", "utf8")).mint);
const newUri = process.env.NEW_URI;
if (!/^https:\/\//.test(newUri || "")) throw new Error("Set NEW_URI to an https URL");
const [pda] = PublicKey.findProgramAddressSync([Buffer.from("metadata"), PROGRAM_ID.toBuffer(), mint.toBuffer()], PROGRAM_ID);
const md = await Metadata.fromAccountAddress(conn, pda);
const clean = s => s.replace(/\0+$/, "");
console.log("current:", clean(md.data.name), clean(md.data.symbol), clean(md.data.uri));
console.log("new URI:", newUri);
if (!process.argv.includes("--execute")) { console.log("DRY RUN. Add --execute to send."); process.exit(0); }
if (md.updateAuthority.toBase58() !== payer.publicKey.toBase58()) throw new Error("payer is not the update authority");
const data = { name: clean(md.data.name), symbol: clean(md.data.symbol), uri: newUri, sellerFeeBasisPoints: md.data.sellerFeeBasisPoints, creators: md.data.creators, collection: md.collection, uses: md.uses };
const tx = new Transaction().add(createUpdateMetadataAccountV2Instruction(
  { metadata: pda, updateAuthority: payer.publicKey },
  { updateMetadataAccountArgsV2: { data, updateAuthority: payer.publicKey, primarySaleHappened: md.primarySaleHappened, isMutable: md.isMutable } }));
const { blockhash } = await conn.getLatestBlockhash();
tx.recentBlockhash = blockhash; tx.feePayer = payer.publicKey; tx.sign(payer);
const sig = await conn.sendRawTransaction(tx.serialize());
console.log("sent", sig);
for (let i = 0; i < 60; i++) {
  const s = (await conn.getSignatureStatuses([sig])).value[0];
  if (s?.err) throw new Error("tx failed: " + JSON.stringify(s.err));
  if (s?.confirmationStatus === "confirmed" || s?.confirmationStatus === "finalized") break;
  await new Promise(r => setTimeout(r, 2000));
}
const after = await Metadata.fromAccountAddress(conn, pda);
console.log("on-chain URI now:", clean(after.data.uri));
console.log(`https://explorer.solana.com/tx/${sig}?cluster=devnet`);
