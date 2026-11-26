import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from './domain.js';
import { encryptBackup, decryptBackup } from './backup.js';

test('encrypted backup round-trips all financial state',async()=>{const state=createInitialState();state.settings.setupComplete=true;state.accounts[0].opening=12345;state.entries.push({id:'sale-1',type:'sale',amount:12000,paid:4000,accountId:'cash',date:'2026-11-26T12:00',person:'ক্রেতা'});state.reconciliations.push({id:'r1',date:'2026-11-26',accountId:'cash',expected:12000,actual:11900,difference:-100,entryId:'loss-1'});const file=await encryptBackup(state,'a-long-backup-passphrase');assert.match(file,/AES-256-GCM/);assert.equal(file.includes('ক্রেতা'),false);const restored=await decryptBackup(file,'a-long-backup-passphrase');assert.deepEqual(restored,state)});
test('wrong backup password is rejected',async()=>{const state=createInitialState();const file=await encryptBackup(state,'correct-password');await assert.rejects(()=>decryptBackup(file,'wrong-password'),/পাসওয়ার্ড সঠিক নয়/)});
test('tampered backup and invalid file are rejected',async()=>{const state=createInitialState();const file=JSON.parse(await encryptBackup(state,'backup-password'));file.data=file.data.slice(0,-4)+'AAAA';await assert.rejects(()=>decryptBackup(JSON.stringify(file),'backup-password'),/ক্ষতিগ্রস্ত/);await assert.rejects(()=>decryptBackup('not json','backup-password'),/ফাইল পড়া যাচ্ছে না/)});
