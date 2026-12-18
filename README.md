# sedap-client

Mijozlar taom buyurtma qiladigan sayt. [Umumiy arxitektura](https://github.com/3146sedap) · [API](https://github.com/3146sedap/sedap-backend#api)

> Bu loyiha rejasi. Kod hali yo'q, uni guruh o'zi yozadi.

**Stek:** React, Vite, React Router, Tailwind CSS, Lucide. **Port:** 5174.
**Dizayn:** maketda yo'q, o'zimiz qilamiz. Ranglar, shrift va dumaloq likoplar [admin panel](https://github.com/3146sedap/sedap-admin) bilan bir xil. Avval telefon uchun chiziladi.

## Boshlash

```bash
git clone https://github.com/3146sedap/sedap-client.git
cd sedap-client
git checkout -b ism/vazifa
npm create vite@latest . -- --template react --overwrite --no-interactive
git checkout README.md .gitignore
npm install react-router-dom lucide-react
npm install tailwindcss @tailwindcss/vite
```

`--overwrite` README'ni ham almashtiradi, `git checkout` bizning arxitekturani qaytaradi. Bu buyruqlarni faqat karkasni yaratadigan kishi **bir marta** ishlatadi. Qolganlar karkas `main` ga tushgandan keyin `git clone`, `npm install` va `npm run dev` qiladi. Backend tayyor bo'lguncha sahifani vaqtinchalik JSON bilan qilish mumkin.

## Papkalar

```
src/
  main.jsx, App.jsx    ishga tushirish va sahifa manzillari
  context/             AuthContext, CartContext
  hooks/               useApi, useCartFoods
  lib/                 api.js, pul va sana formati, holat nomlari
  components/          Layout, FoodCard, Quantity, RequireAuth, ui
  pages/               har bir sahifa alohida fayl
```

## Sahifalar

| Manzil | Sahifa | Nimalar bor | Kirish kerakmi |
|---|---|---|---|
| `/` | Bosh sahifa | turkumlar, menyudan bir nechta taom | yo'q |
| `/menu` | Menyu | qidiruv, turkum filtri, kartochkalar | yo'q |
| `/menu/:id` | Taom | rasm, tarkibi, narxi, sharhlar, savatga qo'shish | yo'q |
| `/cart` | Savat | soni, o'chirish, jami | yo'q |
| `/login`, `/register` | Kirish, ro'yxatdan o'tish | email va parol | yo'q |
| `/checkout` | Rasmiylashtirish | manzil, telefon, izoh, to'lov turi | ha |
| `/orders` | Buyurtmalarim | ro'yxat va holat | ha |
| `/orders/:id` | Buyurtmani kuzatish | bosqichlar, kuryer, bekor qilish, sharh qoldirish | ha |
| `/favorites` | Sevimlilar | yurakcha bosilgan taomlar | ha |
| `/chat` | Chat | restoran bilan yozishuv | ha |
| `/profile` | Profil | ism, telefon, parol, chiqish | ha |

## Mijoz yo'li

```mermaid
flowchart LR
  A[Bosh sahifa] --> B[Menyu] --> C[Savat] --> D{Kirganmi?}
  D -->|yo'q| E[Kirish] --> F[Rasmiylashtirish]
  D -->|ha| F --> G[Kuzatish] --> H[Sharh]
```

## Qoidalar

1. **Savat `localStorage` da, faqat `{ taomId: soni }`.** Nom va narx har doim backenddan yangi olinadi.
2. **Jami summa saytda faqat ko'rsatish uchun.** Yakuniy narxni backend hisoblaydi.
3. Kirish so'ralganda savat yo'qolmaydi, kirgandan keyin mijoz o'sha joyga qaytadi.
4. Buyurtmani mijoz faqat `NEW` holatida bekor qiladi.
5. Kuzatish sahifasi holatni har 10 soniyada yangilaydi.
6. To'lov kuryerga: naqd yoki karta. Onlayn to'lov birinchi versiyada yo'q.
7. Har bir sahifada to'rtta holat bor: yuklanmoqda, xato, bo'sh, ma'lumot bor.
