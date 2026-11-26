# আমার হিসাব — অফলাইন ব্যক্তিগত Android হিসাব

বাংলা ভাষার ব্যক্তিগত/অনলাইন-ব্যবসার টাকা-পয়সার হিসাব। React + Vite web client Capacitor Android shell-এর মধ্যে চলে। হিসাবের মূল ডেটা IndexedDB-তে (Android অ্যাপের নিজস্ব private storage) থাকে; ইন্টারনেট না থাকলেও এন্ট্রি, ব্যালেন্স ও রিপোর্ট কাজ করে।

> APK-টি GitHub Release থেকে ডাউনলোড হয়; APK binary রিপোজিটরিতে রাখা হয় না। Google Drive OAuth এখনো সেটআপ করা হয়নি; অ্যাপ Drive backup চালু বা সফল হয়েছে বলে দাবি করে না।

## আগে যা তৈরি হয়েছে

- বাংলা মোবাইল-ফ্রেন্ডলি dashboard, ক্যাশ/বিকাশ/নগদ এবং কাস্টম মাধ্যম।
- ব্যক্তিগত/ব্যবসায়িক আয় ও খরচ, কেনা/বিক্রি, ব্যক্তিগত ধার, আংশিক পাওনা/দেনা, collection/payment ও transfer fee।
- integer poisha হিসাব; বকেয়া বিক্রি/কেনায় কেবল প্রকৃত প্রাপ্ত/দেওয়া নগদ ব্যালেন্সে যায়।
- দিনশেষের বাস্তব ব্যালেন্স মেলানো; নিশ্চিত না করলে কু-খরচ/অতিরিক্ত টাকা তৈরি হয় না। একই দিনের পুনরায় নিশ্চিতকরণ আগের adjustment প্রতিস্থাপন করে।
- CSV রিপোর্ট, তারিখ/ধরন/মাধ্যম ফিল্টার, category-based খরচ, শুরুর/শেষের হিসাবি ব্যালেন্স। “সরল পার্থক্য” লাভ নয়; স্টক নেই, তাই অবিক্রীত পণ্যে প্রকৃত লাভ ভিন্ন হতে পারে।
- এনক্রিপ্টেড ফাইল ব্যাকআপ ও restore (AES-256-GCM; PBKDF2-SHA256)। পাসওয়ার্ড ভুললে ফাইল উদ্ধার সম্ভব নয়।
- ঐচ্ছিক PIN স্ক্রিন-লক। এটি local database encrypt করে না; ফোনের screen lock-ও চালু রাখুন।
- Native Android local-notification reminder integration; Android permission, battery settings ও exact-alarm/device behavior-এর কারণে notification নিশ্চিত সময়ে আসবে—এমন নিশ্চয়তা নেই।
- `/download` পেজে সর্বশেষ সফল build-এর GitHub Release APK-তে সরাসরি ডাউনলোড লিংক।

## GitHub Actions দিয়ে APK তৈরি ও এক-ক্লিকে ডাউনলোড

`.github/workflows/android-apk.yml` বর্তমান `arena/**` শাখায় push হলে Java 21 ও Android SDK সেট করে test/build চালায়। সফল হলে APK-টি ৩০ দিনের workflow artifact-এর পাশাপাশি GitHub Release-এ প্রকাশ করে। ওয়েবসাইটের `/download` পেজের বোতাম সর্বশেষ release-এর APK সরাসরি ডাউনলোড করে।

Workflow manually **Actions → Android APK → Run workflow** থেকেও চালানো যায়। কোনো Google credential বা release keystore লাগে না। GitHub Actions-এর `GITHUB_TOKEN` release তৈরি করতে ব্যবহৃত হয়।

## কম্পিউটারে সরাসরি APK তৈরি

Android Studio ইনস্টল থাকা কম্পিউটারে:

1. Android Studio-র SDK Manager থেকে **Android SDK Platform 35** এবং Android Build Tools ইনস্টল করুন; Android Studio-র JDK 21 ব্যবহার করুন।
2. Node.js 20 বা তার পরের LTS সংস্করণ ইনস্টল করুন।
3. রিপোজিটরির root-এ চালান:
   ```bash
   npm ci
   npm run build:apk
   ```
4. তৈরি APK: `public/downloads/amar-hishab.apk`। এটি Android-এর debug key দিয়ে সাইন হয়, ব্যক্তিগত sideload/install-এর জন্য। Play Store package নয়।
5. ফোনে APK কপি/ডাউনলোড করে খুলুন। Android চাইলে শুধু এই ইনস্টলেশনের জন্য browser/file manager-কে **Install unknown apps** অনুমতি দিন।

GUI পদ্ধতি: `npm ci`, `npm run build`, `npx cap sync android`; Android Studio-তে `android/` ফোল্ডার খুলুন, Gradle sync শেষে **Build > Build APK(s)**। Android Studio APK কোথায় রেখেছে তা দেখাবে।

Debug signing key/installation পরিচয় একই রাখতে হলে build করা debug APK-টি নিজের নিরাপদ জায়গায় রাখুন। অ্যাপ মুছে আবার ইনস্টল করলে local হিসাবও মুছে যেতে পারে—আগে backup file নিন। APK পুনর্নির্মাণ/ইনস্টল আপডেটে signing identity না মিললে Android পুরোনো অ্যাপের উপর update নাও করতে পারে; ব্যক্তিগত ব্যবহারের জন্য একটিই signing পদ্ধতি ধরে রাখুন।

## Vercel-এ APK ডাউনলোড সাইট

- `npm run build` → Vercel-এ deploy করার static output `dist/`।
- APK build workflow প্রতিবার সফল হলে নতুন public GitHub Release তৈরি করে; `/download` পেজের বোতাম সর্বশেষ APK-তে যায়।
- GitHub-এ branch push হলে Vercel-এ preview deploy তৈরি হয়। Production-এ প্রকাশ করতে Vercel project-এর Production Branch-এ merge/publish করতে হবে। Root directory `.` এবং output directory `dist` রাখুন.

## লোকাল উন্নয়ন ও পরীক্ষা

```bash
npm ci
npm run dev
npm test
npm run build
```

পরীক্ষাগুলো integer-poisha balance, partial sale/purchase, collection/payment-এ double counting, transfer fee, ধার, reconciliation adjustment ও simplified-difference হিসাব যাচাই করে। এগুলো domain tests; বাস্তব Android ফোনে ইনস্টল/ব্যবহার, Android notification delivery, file-picker behavior বা Drive OAuth পরীক্ষা করা হয়নি।

## ডেটা ও ব্যাকআপ সতর্কতা

- অ্যাপের হিসাব শুধু এই ফোনের app storage-এ থাকে। অ্যাপ uninstall বা app data clear করলে তথ্য হারাতে পারে।
- সেটিংস থেকে ব্যাকআপ ফাইল তৈরি করে আলাদা নিরাপদ স্থানে রাখুন। Restore বর্তমান ফোনের তথ্য প্রতিস্থাপন করে; restore-এর আগে বর্তমান ডেটার আলাদা backup নিন।
- Backup-এ দেয়া password কখনো ভুলবেন না; অ্যাপ সেটি পুনরুদ্ধার করতে পারে না।
- Google Drive backup এখন সক্রিয় নয়। পরে যোগ করতে হলে Android OAuth client, Google Cloud/consent setup, package name এবং signing certificate fingerprint দরকার হবে। APK-এর signing identity স্থির না করে Drive OAuth স্থায়ীভাবে configure করা উচিত নয়।
- এই app বিকাশ/নগদ/ব্যাংক থেকে balance পড়ে না, টাকা পাঠায় না, এবং ফোনের web/Drive সংযোগকে APK অনুমতি হিসেবে ব্যবহার করে না।

## প্রযুক্তিগত নোট

- Android application ID: `com.amaarhishab.app` (ব্যক্তিগত ব্যবহারের জন্য ডিফল্ট)।
- Capacitor 6, Android min SDK 22, compile/target SDK 34।
- Static Vite site offline cache-এর জন্য service worker register করে; Android app-এর নিজস্ব local bundle চলে।
