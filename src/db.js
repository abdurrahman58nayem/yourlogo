import { createInitialState, safeState } from './domain.js';
const DB_NAME = 'amar-hishab-local';
const STORE = 'ledger';
function openDB() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in globalThis)) return reject(new Error('এই ব্রাউজারে লোকাল ডেটাবেস সমর্থিত নয়।'));
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => { const db = request.result; if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE); };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('লোকাল ডেটাবেস খোলা যায়নি।'));
  });
}
export async function loadState() {
  try {
    const db = await openDB();
    const value = await new Promise((resolve,reject) => { const r=db.transaction(STORE,'readonly').objectStore(STORE).get('state'); r.onsuccess=()=>resolve(r.result); r.onerror=()=>reject(r.error); });
    db.close();
    return value ? safeState(value) : createInitialState();
  } catch (error) {
    if (error?.message?.includes('সমর্থিত নয়')) return createInitialState();
    throw error;
  }
}
let writeQueue=Promise.resolve();
async function writeSnapshot(snapshot){
  const db=await openDB();
  try{await new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put(snapshot,'state');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}finally{db.close();}
}
export function saveState(state){
  const snapshot=structuredClone(state);
  writeQueue=writeQueue.catch(()=>{}).then(()=>writeSnapshot(snapshot));
  return writeQueue;
}
