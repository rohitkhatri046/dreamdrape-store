import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { pbkdf2Sync, randomBytes, timingSafeEqual } from "crypto";

export type LocalAccount = { id:string; name:string; email:string; role:"customer"|"admin"; passwordHash:string; salt:string; createdAt:string };
const file = path.join(process.cwd(), "data", "accounts.json");

async function ensureFile() {
  await fs.mkdir(path.dirname(file), { recursive: true });
  try { await fs.access(file); } catch {
    const adminEmail = process.env.ADMIN_EMAIL || "admin@dreamdrape.pk";
    const adminPassword = process.env.ADMIN_PASSWORD || "DreamDrape!2026";
    const { hash, salt } = hashPassword(adminPassword);
    await fs.writeFile(file, JSON.stringify([{ id:"adm-local", name:"DreamDrape Admin", email:adminEmail.toLowerCase(), role:"admin", passwordHash:hash, salt, createdAt:new Date().toISOString() }], null, 2));
  }
}

export function hashPassword(password:string, suppliedSalt?:string) {
  const salt=suppliedSalt || randomBytes(16).toString("hex");
  return { hash:pbkdf2Sync(password,salt,120000,32,"sha256").toString("hex"), salt };
}

export async function readAccounts(){await ensureFile();return JSON.parse(await fs.readFile(file,"utf8")) as LocalAccount[]}
export async function writeAccounts(accounts:LocalAccount[]){await fs.writeFile(file,JSON.stringify(accounts,null,2),"utf8")}

export function verifyPassword(password:string, account:LocalAccount){
  const candidate=pbkdf2Sync(password,account.salt,120000,32,"sha256");
  const stored=Buffer.from(account.passwordHash,"hex");
  return stored.length===candidate.length && timingSafeEqual(stored,candidate);
}
