export const DEFAULT_ACCOUNTS = [
  { id: 'cash', name: 'ক্যাশ', kind: 'cash', opening: 0, icon: 'wallet' },
  { id: 'bkash', name: 'বিকাশ', kind: 'mobile', opening: 0, icon: 'phone' },
  { id: 'nagad', name: 'নগদ', kind: 'mobile', opening: 0, icon: 'phone' },
];
export const DEFAULT_CATEGORIES = [
  { id: 'food', name: 'খাবার', group: 'personal' },
  { id: 'transport', name: 'যাতায়াত', group: 'personal' },
  { id: 'family', name: 'পরিবার', group: 'personal' },
  { id: 'shopping', name: 'কেনাকাটা', group: 'personal' },
  { id: 'ads', name: 'বিজ্ঞাপন', group: 'business' },
  { id: 'packaging', name: 'প্যাকেজিং', group: 'business' },
  { id: 'courier', name: 'কুরিয়ার', group: 'business' },
  { id: 'other', name: 'অন্যান্য', group: 'both' },
];
export const TYPE_NAMES = {
  income: 'আয়', personal_expense: 'ব্যক্তিগত খরচ', business_expense: 'ব্যবসার খরচ',
  purchase: 'পণ্য কেনা', sale: 'পণ্য বিক্রি', loan_given: 'ব্যক্তিগত ধার দেওয়া', loan_taken: 'ব্যক্তিগত ধার নেওয়া', transfer: 'টাকা স্থানান্তর',
  collection: 'পাওনা আদায়', payment: 'দেনা পরিশোধ', loss: 'কু-খরচ', gain: 'অতিরিক্ত টাকা',
};
export const money = (n = 0) => new Intl.NumberFormat('bn-BD', { maximumFractionDigits: 2, minimumFractionDigits: 0 }).format((Number(n) || 0) / 100);
export const taka = (n = 0) => `৳${money(n)}`;
export const toMinor = (v) => Math.round((Number(String(v).replaceAll(',', '')) || 0) * 100);
export const dateKey = (date = new Date()) => { const d=new Date(date);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
export const monthKey = (date = new Date()) => dateKey(date).slice(0,7);
export const currentDateTime = () => {const d=new Date();return `${dateKey(d)}T${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;};
export const uid = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
export const createInitialState = () => ({version:1,createdAt:new Date().toISOString(),accounts:structuredClone(DEFAULT_ACCOUNTS),categories:structuredClone(DEFAULT_CATEGORIES),entries:[],reconciliations:[],settings:{reminder:'22:00',reminderOn:false,pinHash:'',pinEnabled:false,setupComplete:false},backup:{lastSuccess:null}});

// Every amount is stored as integer poisha. Balance deltas represent real cash movement only.
export function entryDeltas(entry){
  const amount=Number(entry.amount||0),paid=Number(entry.paid??amount),fee=Number(entry.fee||0);
  switch(entry.type){
    case 'income':case 'collection':return {[entry.accountId]:amount};
    case 'sale':case 'loan_taken':return {[entry.accountId]:paid};
    case 'loan_given':return {[entry.accountId]:-paid};
    case 'personal_expense':case 'business_expense':case 'purchase':case 'payment':case 'loss':return {[entry.accountId]:-paid};
    case 'gain':return {[entry.accountId]:amount};
    case 'transfer':return {[entry.fromId]:-(amount+fee),[entry.toId]:amount};
    default:return {};
  }
}
export function balanceAt(state,accountId,until='9999-12-31'){
  const account=state.accounts.find(a=>a.id===accountId);if(!account)return 0;
  return state.entries.reduce((sum,e)=>dateKey(e.date)>until?sum:sum+(entryDeltas(e)[accountId]||0),Number(account.opening||0));
}
export function allBalances(state,until='9999-12-31'){return Object.fromEntries(state.accounts.map(a=>[a.id,balanceAt(state,a.id,until)]));}
export function dueForEntry(state,source,asOf='9999-12-31'){
  const gross=Number(source.amount||0),paid=Number(source.paid??gross);
  const settled=state.entries.filter(e=>e.dueId===source.id&&(e.type==='collection'||e.type==='payment')&&dateKey(e.date)<=asOf).reduce((s,e)=>s+Number(e.amount||0),0);
  const loan=source.type==='loan_given'||source.type==='loan_taken';return Math.max(0,gross-(loan?0:paid)-settled);
}
export function dueItems(state,asOf='9999-12-31'){
  return state.entries.filter(e=>['sale','purchase','loan_given','loan_taken'].includes(e.type)&&dateKey(e.date)<=asOf).map(e=>({
    id:e.id,type:e.type==='sale'||e.type==='loan_given'?'receivable':'payable',person:e.person||(e.type==='sale'?'ক্রেতা':e.type==='purchase'?'বিক্রেতা':'ব্যক্তিগত ধার'),
    phone:e.phone||'',amount:Number(e.amount||0),paid:Number(e.paid??e.amount),remaining:dueForEntry(state,e,asOf),date:e.date,note:e.note||'',business:e.type==='sale'||e.type==='purchase',accountId:e.accountId,
  })).filter(d=>d.remaining>0);
}
export function totals(state,from='0000-01-01',to='9999-12-31'){
  const inRange=state.entries.filter(e=>{const d=dateKey(e.date);return d>=from&&d<=to;});
  const sumType=(...types)=>inRange.filter(e=>types.includes(e.type)).reduce((s,e)=>s+Number(e.amount||0),0);
  return {income:sumType('income'),personalIncome:inRange.filter(e=>e.type==='income'&&e.scope==='personal').reduce((s,e)=>s+Number(e.amount||0),0),businessIncome:inRange.filter(e=>e.type==='income'&&e.scope==='business').reduce((s,e)=>s+Number(e.amount||0),0),sales:sumType('sale'),purchases:sumType('purchase'),personalExpense:sumType('personal_expense'),businessExpense:sumType('business_expense'),unnecessary:inRange.filter(e=>e.type==='personal_expense'&&e.necessity==='unnecessary').reduce((s,e)=>s+Number(e.amount||0),0),loss:sumType('loss'),gain:sumType('gain'),dueCollected:sumType('collection'),duePaid:sumType('payment'),transferFees:inRange.filter(e=>e.type==='transfer').reduce((s,e)=>s+Number(e.fee||0),0)};
}
export function monthBounds(date=new Date()){const d=new Date(date.getFullYear(),date.getMonth(),1);return[dateKey(d),dateKey(new Date(date.getFullYear(),date.getMonth()+1,0))];}
export function previousMonthBounds(date=new Date()){const d=new Date(date.getFullYear(),date.getMonth()-1,1);return[dateKey(d),dateKey(new Date(date.getFullYear(),date.getMonth(),0))];}
export function accountName(state,id){return state.accounts.find(a=>a.id===id)?.name||'মুছে ফেলা মাধ্যম';}
export function summarize(state,from,to){
  const t=totals(state,from,to),expenses=t.personalExpense+t.businessExpense;const previous=new Date(`${from}T12:00:00`);previous.setDate(previous.getDate()-1);const openingKey=dateKey(previous);
  return {...t,expenses,simpleDifference:t.sales-t.purchases-t.businessExpense-t.transferFees,opening:state.accounts.reduce((s,a)=>s+balanceAt(state,a.id,openingKey),0),closing:state.accounts.reduce((s,a)=>s+balanceAt(state,a.id,to),0)};
}
export function reconcileAccount(state,{date,accountId,actual,note=''}){
  const old=state.reconciliations.find(r=>r.date===date&&r.accountId===accountId),without=old?.entryId?{...state,entries:state.entries.filter(e=>e.id!==old.entryId)}:state;
  const expected=balanceAt(without,accountId,date),difference=actual-expected;if(old?.entryId)state.entries=state.entries.filter(e=>e.id!==old.entryId);
  const id=old?.id||`${date}-${accountId}`;let entryId=null;
  if(difference!==0){entryId=old?.entryId||uid();state.entries.push({id:entryId,type:difference<0?'loss':'gain',amount:Math.abs(difference),paid:Math.abs(difference),accountId,date:`${date}T23:55`,person:'দৈনিক হিসাব মেলানো',categoryName:difference<0?'কু-খরচ':'অতিরিক্ত টাকা',note:note||'দিনশেষের ব্যালেন্স সমন্বয়',reconcileId:id});}
  const record={id,date,accountId,expected,actual,difference,note,entryId,createdAt:new Date().toISOString()};const ix=state.reconciliations.findIndex(r=>r.id===id);if(ix>=0)state.reconciliations[ix]=record;else state.reconciliations.push(record);return record;
}
function prevDay(key){const d=new Date(`${key}T12:00:00`);d.setDate(d.getDate()-1);return dateKey(d);}
export function safeState(candidate){
  const invalid=!candidate||candidate.version!==1||!Array.isArray(candidate.accounts)||!Array.isArray(candidate.entries)||!Array.isArray(candidate.categories)||!Array.isArray(candidate.reconciliations)||!candidate.settings||typeof candidate.settings!=='object';
  if(invalid)throw new Error('এই ফাইলটি সঠিক আমার হিসাব ব্যাকআপ নয়, অথবা ডেটা ক্ষতিগ্রস্ত।');
  if(candidate.accounts.some(a=>!a||typeof a.id!=='string'||typeof a.name!=='string'||!Number.isSafeInteger(Number(a.opening))))throw new Error('ব্যাকআপে মাধ্যমের তথ্য সঠিক নয়। ফাইলটি ক্ষতিগ্রস্ত হতে পারে।');
  if(candidate.entries.some(e=>!e||typeof e.id!=='string'||typeof e.type!=='string'||!Number.isSafeInteger(Number(e.amount))||Number(e.amount)<0||!e.date))throw new Error('ব্যাকআপে লেনদেনের তথ্য সঠিক নয়। ফাইলটি ক্ষতিগ্রস্ত হতে পারে।');return candidate;
}
export function toCsv(state,entries){const header=['তারিখ','ধরন','পরিমাণ (পয়সা)','মাধ্যম','ব্যক্তি','ক্যাটাগরি','নোট'];const rows=entries.map(e=>[dateKey(e.date),TYPE_NAMES[e.type]||e.type,e.amount||0,accountName(state,e.accountId||e.fromId),e.person||'',state.categories.find(c=>c.id===e.categoryId)?.name||'',e.note||'']);return '\ufeff'+[header,...rows].map(row=>row.map(x=>`"${String(x).replaceAll('"','""')}"`).join(',')).join('\r\n');}
