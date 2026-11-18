# eLIB — Your Library, Your World

eLIB is a React + TypeScript web application built with Vite, Tailwind CSS,
Lucide React, and Framer Motion.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Getting started

### Firebase sozlamasi

eLIB autentifikatsiya va kutubxona metama’lumotlarini Firebase Authentication
hamda Cloud Firestore’da saqlaydi. Muqova rasmlari Cloud Storage’da, PDF/EPUB
kitob fayllari esa shu brauzerning IndexedDB xotirasida saqlanadi.

1. Firebase Console’da loyiha va Web App yarating.
2. Authentication’da Email/Password provayderini yoqing.
3. Firestore Database yarating. Muqova rasmlarini yuklash uchun Storage ham sozlang.
4. Repository root’ida `.env.local` yarating va `.env.example` dagi besh
   `VITE_FIREBASE_*` qiymatni Web App konfiguratsiyasidan to‘ldiring.
5. Firebase Console’dagi Firestore Rules bo‘limiga `firestore.rules`, muqova
   rasmlari uchun Storage Rules bo‘limiga `storage.rules` mazmunini joylang va
   e’lon qiling. Storage qoidalari kitob fayllari yuklanishini bloklaydi.

`.env.local` git orqali ulashilmaydi. Firebase Web konfiguratsiyasi ilova
brauzerida foydalanish uchun mo‘ljallangan; Firestore va Storage rules
ma’lumotlarga kirishni autentifikatsiyalangan foydalanuvchi UID’i bilan
cheklaydi. Ishga tushirishdan oldin rules’ni deploy qiling.

```powershell
npm.cmd install
npm.cmd run dev
```

The `.cmd` form works in PowerShell when script execution policy blocks
`npm.ps1`. In Command Prompt, use `npm install` and `npm run dev`. Open the
local URL printed by Vite. Run `npm.cmd run build` to type-check and create a
production build, or `npm.cmd run lint` to check the code with ESLint.

## Mutolaa vositalari

- Kitob javonida alohida javonlar orasida almashing. To‘rtta CSS materialidan
  birini tanlang, inline SVG yodgorliklarini bo‘sh joylarga qo‘ying va tanlangan
  kitobning yon panelida mutolaani davom ettiring. Javon dizayni va bezaklari
  foydalanuvchining joriy brauzeridagi localStorage’da saqlanadi; kitoblar va
  javonlarning metama’lumotlari Firestore’da saqlanadi.
- Kitobni tahrirlashda PDF (50 MB gacha) yoki EPUB (30 MB gacha) fayl biriktiring.
  Fayl IndexedDB’da foydalanuvchi va kitob bo‘yicha saqlanadi; Firebase Storage
  yuklashi ishlatilmaydi. Fayl shu brauzer/profil va qurilmada qoladi, boshqa
  qurilmaga avtomatik sinxronlanmaydi. Brauzer ma’lumotlari tozalansa faylni
  qayta biriktirish kerak. PDF o‘quvchisi brauzerning PDF ko‘ruvchisidan
  foydalanadi; EPUB ilova ichida ochiladi.
- Dashboard taymeri 10–60 daqiqalik sessiya boshlaydi. Taymer tugagach, sahifa
  soni va ixtiyoriy qaydni so‘rab, mutolaani kundalik va kitob jarayoniga yozadi.
  Taymer holati joriy browser tab’ining session storage’ida saqlanadi.
- O‘qish kundaligida iqtibos, kitob, muallif va shaxsiy izohni saqlang;
  pergament, zumrad, qahrabo yoki tun fonida kartochka yarating, nusxalang,
  ulashing yoki SVG sifatida yuklab oling.
