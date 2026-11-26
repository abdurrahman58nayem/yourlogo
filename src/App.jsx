import React, { useEffect, useRef, useState } from 'react';
import { Activity, ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Banknote, BriefcaseBusiness, Check, CheckCircle2, ChevronRight, CircleAlert, Clock3, Download, HandCoins, Home, LockKeyhole, MoreHorizontal, Plus, Search, Settings, Smartphone, Wallet, X } from 'lucide-react';
import { loadState, saveState } from './db.js';
import { allBalances, currentDateTime, dateKey, dueItems, taka, toMinor, uid } from './domain.js';
import { Dashboard, Dues, Reconcile, Transactions } from './Pages.jsx';
import { Reports, EntryModal, SettleModal } from './Secondary.jsx';
import { SettingsView } from './Settings.jsx';
import { ConfirmModal } from './ui.jsx';
import { EntryRow } from './widgets.jsx';
import SetupWizard from './SetupWizard.jsx';
import DownloadPage from './DownloadPage.jsx';
import RecoveryView from './RecoveryView.jsx';

const NAV=[{id:'home',label:'হোম',icon:Home},{id:'transactions',label:'লেনদেন',icon:Activity},{id:'dues',label:'পাওনা-দেনা',icon:HandCoins},{id:'reconcile',label:'হিসাব মেলান',icon:CheckCircle2},{id:'reports',label:'রিপোর্ট',icon:ArrowLeftRight},{id:'more',label:'আরও',icon:MoreHorizontal}];
const cx=(...x)=>x.filter(Boolean).join(' ');
async function checkPin(pin,record){try{const [saltText,hashText]=record.split(':');const from=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:from(saltText),iterations:120000,hash:'SHA-256'},base,256);const btoa2= btoa(String.fromCharCode(...new Uint8Array(bits)));return btoa2===hashText;}catch{return false}}
function PinGate({record,onUnlock}){const [pin,setPin]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);async function submit(e){e.preventDefault();setBusy(true);if(await checkPin(pin,record)){setError('');onUnlock()}else{setError('PIN সঠিক নয়। আবার চেষ্টা করুন।');setPin('')}setBusy(false)}return <div className="pin-screen"><div className="pin-card"><div className="brand-mark">মি</div><div className="eyebrow">ব্যক্তিগত হিসাব সুরক্ষিত</div><h1>PIN দিয়ে খুলুন</h1><p>আপনার হিসাব দেখতে ৪–৬ সংখ্যার PIN লিখুন।</p><form onSubmit={submit}><label><LockKeyhole size={18}/><input type="password" inputMode="numeric" autoFocus maxLength="6" value={pin} onChange={e=>setPin(e.target.value.replace(/\D/g,''))} placeholder="••••"/></label>{error&&<div className="form-error">{error}</div>}<button className="btn primary" disabled={busy||pin.length<4}>{busy?'যাচাই হচ্ছে…':'অ্যাপ খুলুন'}</button></form><small>PIN ভুললে এটি bypass করা যাবে না। আগে নেওয়া ব্যাকআপ থাকলে Android Settings → Apps → আমার হিসাব → Storage থেকে app data মুছে, অ্যাপ খুলে ব্যাকআপ restore করুন। এতে শুধু ব্যাকআপের পরের লোকাল পরিবর্তন হারাবে।</small></div></div>}
function LedgerApp(){
 const [state,setState]=useState(null),[loadError,setLoadError]=useState(''),[screen,setScreen]=useState('home'),[modal,setModal]=useState(null),[toast,setToast]=useState(''),[query,setQuery]=useState(''),[today,setToday]=useState(dateKey()),[locked,setLocked]=useState(false);const pinSeen=useRef(null);
 useEffect(()=>{loadState().then(setState).catch(e=>setLoadError(e.message||'ডেটা পড়া যায়নি।'));},[]);
 useEffect(()=>{if(state)saveState(state).catch(e=>setLoadError(`ডেটা সংরক্ষণ হয়নি: ${e.message||'স্টোরেজ ত্রুটি'}`));},[state]);
 useEffect(()=>{if(state){const h=state.settings?.pinHash||'';if(pinSeen.current===null){pinSeen.current=h;setLocked(Boolean(h));}else if(h!==pinSeen.current){pinSeen.current=h;setLocked(Boolean(h));}}},[state?.settings?.pinHash]);
 useEffect(()=>{const t=setInterval(()=>setToday(dateKey()),60000);return()=>clearInterval(t)},[]);
 useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),2800);return()=>clearTimeout(t)},[toast]);
 const update=fn=>setState(s=>{const next=structuredClone(s);fn(next);return next});
 if(loadError&&!state)return <RecoveryView error={loadError} onRecovered={recovered=>{setState(recovered);setLoadError('')}}/>;
 if(!state)return <div className="loading"><div className="brand-mark">মি</div><div className="loader"/><p>আপনার হিসাব প্রস্তুত হচ্ছে…</p></div>;
 if(!state.settings?.setupComplete)return <SetupWizard state={state} update={update}/>;
 if(locked&&state.settings?.pinHash)return <PinGate record={state.settings.pinHash} onUnlock={()=>setLocked(false)}/>;
 const balances=allBalances(state,today),total=Object.values(balances).reduce((a,b)=>a+b,0),title=NAV.find(n=>n.id===screen)?.label||'আমার হিসাব';
 const addEntry=entry=>{update(s=>s.entries.unshift(entry));setModal(null);setToast('লেনদেন সংরক্ষণ হয়েছে')};
 return <div className="app-shell"><aside className="sidebar"><div className="brand"><div className="brand-mark">মি</div><div><b>আমার হিসাব</b><small>নিজের টাকার পরিষ্কার ছবি</small></div></div><div className="side-caption">মূল মেনু</div><nav className="side-nav">{NAV.map(({id,label,icon:Icon})=><button key={id} className={cx('nav-item',screen===id&&'active')} onClick={()=>setScreen(id)}><Icon size={19}/><span>{label}</span>{id==='reconcile'&&state.reconciliations.some(r=>r.date===today)&&<span className="nav-check"><Check size={12}/></span>}</button>)}</nav><div className="sidebar-bottom"><div className="offline-chip"><i/> অফলাইনেও প্রস্তুত</div><button className="profile-mini" onClick={()=>setScreen('more')}><div className="avatar">আ</div><span><b>আমার অ্যাকাউন্ট</b><small>ব্যক্তিগত ব্যবহার</small></span><Settings size={17}/></button></div></aside>
   <main className="main-area"><header className="topbar"><div className="top-title"><div className="mobile-brand brand-mark">মি</div><div><div className="eyebrow">আমার হিসাব <span className="dot-sep">·</span> {new Intl.DateTimeFormat('bn-BD',{weekday:'long',day:'numeric',month:'long'}).format(new Date(`${today}T12:00:00`))}</div><h1>{title}</h1></div></div><div className="top-actions"><a className="apk-top-link" href="/download"><Download size={15}/> APK</a><span className="local-pill"><i/> শুধু এই ফোনে</span><button className="icon-btn" aria-label="সেটিংস" onClick={()=>setScreen('more')}><Settings size={20}/></button></div></header><div className="content-area">{loadError&&state&&<div className="storage-alert"><CircleAlert size={17}/><span>{loadError} সাম্প্রতিক পরিবর্তন সংরক্ষিত নাও হতে পারে। এখনই একটি ব্যাকআপ নিন এবং স্টোরেজ খালি আছে কি না দেখুন।</span><button onClick={()=>setLoadError('')} aria-label="বার্তা বন্ধ করুন"><X size={15}/></button></div>}
    {screen==='home'&&<Dashboard state={state} balances={balances} total={total} today={today} onNavigate={setScreen} onAdd={()=>setModal({type:'entry'})}/>}
    {screen==='transactions'&&<Transactions state={state} query={query} setQuery={setQuery} onAdd={()=>setModal({type:'entry'})} onEdit={entry=>setModal({type:'entry',entry})} onDelete={entry=>setModal({type:'delete',entry})}/>}
    {screen==='dues'&&<Dues state={state} onSettle={due=>setModal({type:'settle',due})}/>}
    {screen==='reconcile'&&<Reconcile state={state} update={update} onToast={setToast} today={today}/>}
    {screen==='reports'&&<Reports state={state}/>}
    {screen==='more'&&<SettingsView state={state} update={update} onToast={setToast}/>}
   </div></main><nav className="mobile-nav">{NAV.filter(n=>['home','transactions','dues','reconcile','more'].includes(n.id)).map(({id,label,icon:Icon})=><button key={id} className={screen===id?'selected':''} onClick={()=>setScreen(id)}><Icon size={20}/><span>{id==='transactions'?'লেনদেন':label}</span></button>)}</nav><button className="fab" aria-label="নতুন লেনদেন" onClick={()=>setModal({type:'entry'})}><Plus size={21}/><span>নতুন</span></button>
   {modal?.type==='entry'&&<EntryModal state={state} entry={modal.entry} onClose={()=>setModal(null)} onSave={entry=>{if(modal.entry){update(s=>{const i=s.entries.findIndex(x=>x.id===modal.entry.id);if(i>=0)s.entries[i]=entry});setModal(null);setToast('সংশোধন সংরক্ষণ হয়েছে')}else addEntry(entry)}}/>}
   {modal?.type==='delete'&&<ConfirmModal title="লেনদেন মুছবেন?" message="এই লেনদেন মুছে গেলে সংশ্লিষ্ট ব্যালেন্স ও রিপোর্ট আবার হিসাব হবে। পাওনা/দেনার সঙ্গে আংশিক আদায় বা পরিশোধ যুক্ত থাকলে সেগুলিও মুছে যাবে। এই কাজটি ফিরিয়ে আনা যাবে না।" onCancel={()=>setModal(null)} onConfirm={()=>{update(s=>{const ids=new Set([modal.entry.id]);if(['sale','purchase','loan_given','loan_taken'].includes(modal.entry.type))s.entries.filter(e=>e.dueId===modal.entry.id).forEach(e=>ids.add(e.id));s.entries=s.entries.filter(e=>!ids.has(e.id))});setModal(null);setToast('লেনদেন মুছে ফেলা হয়েছে')}}/>}
   {modal?.type==='settle'&&<SettleModal state={state} due={modal.due} onClose={()=>setModal(null)} onSave={addEntry}/>}
   {toast&&<div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
  </div>
}

export default function App(){
 return window.location.pathname.startsWith('/download') ? <DownloadPage/> : <LedgerApp/>;
}
