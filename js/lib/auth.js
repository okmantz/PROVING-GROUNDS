// One interface over cloud accounts and device-only accounts.
import * as cloud from './cloud.js';
import * as store from './store.js';
import { uid } from './dom.js';

export const mode = cloud.enabled ? 'cloud' : 'device';
const AKEY = 'pg:accounts', SKEY = 'pg:session';
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
async function hash(password, salt){
  if (!crypto.subtle) throw new Error('Accounts need a secure (https) page.');
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 210000 }, key, 256));
}

export function user(){
  if (mode === 'cloud') {
    const u = cloud.currentUser();
    return u ? { id: u.id, email: u.email, name: u.user_metadata?.name || '' } : null;
  }
  const a = read(AKEY, []).find(x => x.id === read(SKEY, null));
  return a ? { id: a.id, email: a.email, name: a.name } : null;
}
export async function signUp(email, password, name){
  email = email.trim().toLowerCase();
  if (password.length < 8) throw new Error('Use a password of at least 8 characters.');
  if (mode === 'cloud') return cloud.signUp(email, password, name);
  const accounts = read(AKEY, []);
  if (accounts.some(a => a.email === email)) throw new Error('That email already has an account on this device. Log in instead.');
  const salt = uid(), account = { id: uid(), email, name, salt, hash: await hash(password, salt) };
  write(AKEY, [...accounts, account]); write(SKEY, account.id);
  return { signedIn: true };
}
export async function signIn(email, password){
  email = email.trim().toLowerCase();
  if (mode === 'cloud') return cloud.signIn(email, password);
  const all = read(AKEY, []), a = all.find(x => x.email === email);
  if (!a) throw new Error(all.length
    ? 'No account with that email on this device. Check the spelling, or choose Create account.'
    : 'There is no account in this browser yet. Choose Create account first. Until cloud sync is turned on, accounts only exist in the browser where they were made.');
  if (a.hash !== await hash(password, a.salt)) throw new Error('That password is not right. Try again.');
  write(SKEY, a.id);
}
export async function signOut(){
  if (mode === 'cloud') await cloud.signOut(); else localStorage.removeItem(SKEY);
  store.close();
}
export async function changePassword(password){
  if (password.length < 8) throw new Error('Use a password of at least 8 characters.');
  if (mode === 'cloud') return cloud.updatePassword(password);
  const accounts = read(AKEY, []), a = accounts.find(x => x.id === read(SKEY, null));
  a.salt = uid(); a.hash = await hash(password, a.salt); write(AKEY, accounts);
}
export async function deleteAccount(){
  const u = user(); if (!u) return;
  if (mode === 'cloud') await cloud.deleteAccount();
  else { write(AKEY, read(AKEY, []).filter(a => a.id !== u.id)); localStorage.removeItem(SKEY); }
  localStorage.removeItem('pg:aikey:' + u.id); localStorage.removeItem('pg:cursor:' + u.id);
  await store.destroy(u.id);
}
export const recover = email => cloud.recover(email.trim().toLowerCase());
