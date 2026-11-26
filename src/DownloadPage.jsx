import React from 'react';
import { ArrowLeft, Download, Info, ShieldCheck, Smartphone, WifiOff } from 'lucide-react';

const apkUrl = 'https://github.com/abdurrahman58nayem/yourlogo/releases/latest/download/app-debug.apk';

export default function DownloadPage() {
  return (
    <main className="download-page">
      <header className="download-header">
        <a className="brand download-brand" href="/">
          <span className="brand-mark">মি</span>
          <span><b>আমার হিসাব</b><small>নিজের টাকার পরিষ্কার ছবি</small></span>
        </a>
        <a href="/" className="btn outline"><ArrowLeft size={16} /> অ্যাপে ফিরে যান</a>
      </header>
      <section className="download-hero">
        <div className="download-emblem"><span>মি</span><i /></div>
        <div className="eyebrow">বাংলায় তৈরি · আপনার ফোনেই থাকবে</div>
        <h1>হিসাব থাকুক<br /><em>আপনার হাতেই।</em></h1>
        <p>ব্যক্তিগত ও অনলাইন ব্যবসার টাকা এক জায়গায়। সহজ, দ্রুত, অফলাইন—কোনো বিজ্ঞাপন নেই, কোনো ব্যাংক অ্যাকাউন্ট সংযোগ নেই।</p>
        <a className="btn primary download-cta" href={apkUrl}><Download size={19} /> APK ডাউনলোড করুন</a>
        <small className="download-meta">Android APK · সর্বশেষ সফল build · GitHub থেকে সরাসরি ডাউনলোড</small>
      </section>
      <section className="download-features">
        <div><ShieldCheck /><b>লোকাল ও ব্যক্তিগত</b><p>লেনদেন ফোনের লোকাল ডেটাবেসে থাকে। Drive ব্যাকআপ এখনো সেটআপ হয়নি।</p></div>
        <div><WifiOff /><b>ইন্টারনেট ছাড়াই</b><p>হিসাব, রিপোর্ট ও লেনদেন অফলাইনেও ব্যবহারযোগ্য।</p></div>
        <div><Smartphone /><b>হিসাবের বাস্তবতা</b><p>আংশিক পাওনা, দেনা ও ট্রান্সফার—শুধু প্রকৃত টাকা চলাচল ব্যালেন্স বদলায়।</p></div>
      </section>
      <section className="download-warning"><Info size={17} /><p>প্রথমবার APK ইনস্টল করতে Android-এ “Install unknown apps” অনুমতি চাইতে পারে। শুধু আপনার বিশ্বাসযোগ্য APK-ই ইনস্টল করবেন। ফোনের ডেটা মুছে গেলে লোকাল হিসাব হারাতে পারে—অ্যাপের ভেতর থেকে এনক্রিপ্টেড ব্যাকআপ নিন।</p></section>
      <footer className="download-footer">আমার হিসাব · ব্যক্তিগত ব্যবহারের জন্য <span>·</span> Vercel-এ প্রকাশিত</footer>
    </main>
  );
}
