# 🏅 PlayFit Management System | منظومة بلاي فيت المركزية

> **نظام سحابي متكامل لإدارة الأندية الرياضية، الفروع، اشتراكات اللاعبين، العمليات المحاسبية، صفقات الشركات، والتحليلات المالية المتقدمة.**  
> **Enterprise Sports Academy & Club Operations Management System built with React 19, TypeScript, Tailwind CSS, Vite, Cloud Firestore, and Gemini AI.**

---

## 📋 نظرة عامة (Overview)

منظومة **PlayFit** هي منصة مركزية مصممة لإدارة وتشغيل الأكاديميات والأندية الرياضية بمختلف فروعها مع ربط لحظي ومباشر بين:
1. **الفروع والصالات الرياضية (`Branches & Facilities`):** متابعة أداء كل فرع، إيراداته، مصروفاته التشغيلية، وصافي أرباحه.
2. **اللاعبين والمشتركين (`Athletes & Members`):** تسجيل وتجديد الاشتراكات، جداول الأقساط والمستحقات، وإيصالات السداد المربوطة بالخزينة.
3. **مبيعات الشركات والصفقات (`Corporate B2B Sales`):** تتبع مسار الصفقات والعقود المؤسسية، وترحيل الأرباح فور إغلاق الصفقات (`Closed Won`).
4. **الدفتر المالي المركزي (`Financial Ledger`):** قيد الإيرادات والمصروفات حسب الفرع أو كبند عام تابع للمقر الرئيسي (`HQ`).
5. **لوحة التحكم والرسم البياني (`Interactive Dashboard`):** رسم بياني دائري تفاعلي بمكتبة Recharts يوضح حصص إيرادات الفروع مع تصفية فورية بالنقر.
6. **التقارير المالية والتدقيق (`Financial Reports & P&L`):** استخراج القوائم الختامية، الأرباح والخسائر، وتدفقات السيولة.
7. **المحلل المالي الذكي (`AI Financial Analyst`):** توليد تقارير مالية تنفيذية ذكية وتوصيات استراتيجية باستخدام Google Gemini 2.5 Flash.

---

## 🛠️ التقنيات المستخدمة (Tech Stack)

- **Frontend:** React 19 (`19.0.1`), TypeScript (`7.0.2`), Vite (`8.3.0`).
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`), Lucide Icons, Full Arabic RTL (`dir="rtl"`) & English support.
- **Charts:** Recharts (`3.10.1`) with dynamic Donut/Pie charts and drill-down interactions.
- **Database & Cloud Sync:** Google Cloud Firestore (Real-time `onSnapshot` & offline persistence), Firebase Authentication (Google Sign-In).
- **Backend / Server:** Node.js 22, Express 4, WebSockets (`ws`), `@google/genai` SDK.
- **Deployment Targets:** Vercel (SPA + Serverless Functions) / Google Cloud Run / Docker.

---

## 🚀 التثبيت والتشغيل المحلي (Local Development)

### 1. المتطلبات الأساسية (Prerequisites)
- **Node.js:** الإصدار 20 أو 22 فما فوق (`v22.x` موصى به).
- **npm** أو **bun**.
- حساب **Firebase** وقاعدة بيانات **Cloud Firestore**.

### 2. تثبيت الحزم (Install Dependencies)
```bash
npm install
```

### 3. إعداد متغيرات البيئة وتهيأة فايربيس (Environment Setup)
1. قم بإنشاء ملف `.env` بناءً على `.env.example`:
```bash
cp .env.example .env
```
2. تأكد من ضبط مفتاح Gemini AI:
```env
GEMINI_API_KEY="your-gemini-api-key"
```
3. تأكد من وجود ملف إعدادات فايربيس `firebase-applet-config.json` (انظر `firebase-applet-config.example.json`):
```json
{
  "projectId": "your-firebase-project-id",
  "appId": "1:000000000000:web:0000000000000000000000",
  "apiKey": "AIzaSyYourApiKeyHere",
  "authDomain": "your-firebase-project-id.firebaseapp.com",
  "firestoreDatabaseId": "your-firestore-database-id",
  "storageBucket": "your-firebase-project-id.firebasestorage.app",
  "messagingSenderId": "000000000000"
}
```

### 4. تشغيل خادم التطوير (Run Dev Server)
```bash
npm run dev
```
التطبيق سيعمل محلياً على: `http://localhost:3000`

### 5. فحص الكود وتجميعه (Lint & Build)
```bash
# فحص الأنواع الصارمة في تايب سكريبت
npm run lint

# بناء نسخة الإنتاج المجمعة
npm run build
```

---

## 🌐 النشر على Vercel خطوة بخطوة (Deploy to Vercel)

المشروع مهيأ بالكامل للنشر بنقرة واحدة على **Vercel** من خلال ملف `vercel.json` ووظيفة الـ Serverless المخصصة للذكاء الاصطناعي `api/ai-summary.ts`.

### الخطوات:
1. ارفع المشروع على مستودع **GitHub**.
2. ادخل إلى لوحة تحكم [Vercel](https://vercel.com) واختر **"Add New Project"**.
3. قم باستيراد مستودع المشروع من GitHub.
4. الإعدادات التلقائية (تم ضبطها مسبقاً):
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. أضف متغيرات البيئة في إعدادات Vercel (**Environment Variables**):
   - `GEMINI_API_KEY`: مفتاح Google Gemini API الخاص بك لتشغيل التحليل المالي الذكي.
   - `NODE_ENV`: `production`.
6. اضغط **Deploy**. سيعمل التطبيق مباشرة مع دعم كامل للتوجيه (`SPA Rewrites`) والتزامن اللحظي مع Cloud Firestore!

---

## 🔒 الأمان وقواعد البيانات (Security & Firestore Persistence)

- **التزامن السحابي الرباعي:**
  1. **Cloud Firestore:** كتابة مباشرة ومزامنة لحظية عبر `onSnapshot` مع حفظ محلي في حال انقطاع الإنترنت.
  2. **LocalStorage Sync:** تخزين احتياطي فوري متزامن على جهاز المتصفح.
  3. **BeforeUnload Beacon:** حماية ضد فقدان أي بيانات أثناء إغلاق الصفحة.
  4. **Server DB Backup:** نسخة احتياطية في مسار الخادم.
- **قواعد أمان فايربيس (`firestore.rules`):**
  - حماية مسارات المدراء `/admins/` والمستخدمين `/users/` بصلاحيات RBAC صارمة.
  - قصر صلاحيات الماستر أدمن على البريد المعتمد في المنظومة.
- **حماية مفاتيح الـ API:**
  - يتم استدعاء نماذج الذكاء الاصطناعي حصرياً من جانب الخادم (`server.ts` أو `api/ai-summary.ts`) ولا يتم تسريب أي مفاتيح سرية في كود الواجهة.

---

## 📁 هيكلية المشروع (Project Directory Structure)

```
playfit-system/
├── api/
│   └── ai-summary.ts         # Vercel Serverless Function لخدمة الذكاء الاصطناعي
├── data/                     # مسار التخزين الاحتياطي المحلي (مستثنى في .gitignore)
├── src/
│   ├── components/
│   │   ├── DashboardView.tsx           # الداشبورد المركزي ومخطط Recharts
│   │   ├── PlayFitSubscribersView.tsx  # إدارة الفروع والمشتركين واللاعبين
│   │   ├── BrandPortalView.tsx         # صفقات الشركات ومبيعات B2B
│   │   ├── TransactionsView.tsx        # الدفتر المالي العام والخزينة
│   │   ├── ReportsView.tsx             # التقارير والقوائم الختامية
│   │   ├── EnterpriseView.tsx          # نظام ERP (موظفين، عقود، فواتير)
│   │   ├── AISummaryView.tsx           # واجهة المحلل المالي الذكي
│   │   ├── DiagnosticAuditView.tsx     # فاحص التزامن وجودة السجلات الحي
│   │   ├── TabLoginView.tsx            # حماية الأقسام وتحديد الصلاحيات
│   │   └── AuthBar.tsx                 # شريط تسجيل الدخول وإدارة الفريق
│   ├── services/
│   │   └── firestoreSync.ts            # خدمات المزامنة مع Cloud Firestore
│   ├── firebase.ts                     # تهيئة Firebase ومصادقة Google
│   ├── types.ts                        # تعريفات TypeScript لكافة البيانات
│   ├── i18n.tsx                        # الترجمة ودعم اللغتين العربية والإنجليزية
│   ├── imageUtils.ts                   # خوارزمية ضغط صور وبطاقات المشتركين
│   ├── App.tsx                         # التطبيق الرئيسي وإدارة الحالة
│   └── main.tsx                        # نقطة الدخول في React
├── firebase-applet-config.json         # إعدادات مشروع فايربيس المعتمد
├── firebase-applet-config.example.json # نموذج توضيحي لإعدادات فايربيس
├── firebase-blueprint.json             # المخطط الهيكلي لقاعدة البيانات
├── firestore.rules                     # قواعد أمان Cloud Firestore
├── vercel.json                         # إعدادات النشر على Vercel و SPA Rewrites
├── server.ts                           # خادم Node.js / Express المتكامل
├── vite.config.ts                      # إعدادات Vite
├── package.json                        # التبعيات وأوامر التشغيل
└── README.md                           # دليل تشغيل ونشر المنظومة
```

---

## 👥 المساهمة والدعم (Support & License)

- **المالك والمشرف العام:** Ayman Ali (`playfiteg2024@gmail.com`)
- **المنظومة:** Play Fit Management System © 2026. All rights reserved.
