# 🍽️ BitePlate - Smart Restaurant Management System

Ushbu hujjat loyihaning asosiy maqsadi, qilinishi kerak bo'lgan ishlar va dasturning ishlash mantig'i haqida to'liq ma'lumot beradi.

## 🎯 1. Loyihaning Maqsadi
"BitePlate" loyihasining asosiy maqsadi — qog'ozbozlik va eskirgan boshqaruv tizimlariga tayangan restoranni **zamonaviy, avtomatlashtirilgan va kengaytirilishga mos (scalable) backend API** tizimiga o'tkazishdir. Ushbu tizim ofitsiantlar, oshxona xodimlari va kassirlar uchun markazlashgan boshqaruvni ta'minlaydi.

## ⚙️ 2. Nima ishlar qilinishi kerak?
Loyiha asosan quyidagi 5 ta asosiy bo'limdan iborat va ularning har biri to'liq ishlaydigan API orqali amalga oshiriladi:

1. **Stollarni boshqarish (Table Management)**
   - Mijoz kelganda stol band qilinishi ("Occupied") va mijoz ketganda bo'shatilishi ("Free") kerak.

2. **Buyurtmalarni boshqarish (Order Management)**
   - Ofitsiantlar qaysi stolga nima taom (Starter, MainCourse, Dessert, Beverage) buyurtma qilinganini tizimga kiritishi kerak.

3. **Oshxona navbati (Kitchen Queue - Command Pattern)**
   - Kiritilgan buyurtmalar oshxona ekraniga tushishi kerak ("Preparing").
   - Zarur bo'lganda buyurtmani bekor qilish ("Cancelled") mumkin bo'lishi lozim.
   - Ofitsiant yoki oshpaz xatoga yo'l qo'ysa, amalni orqaga qaytarish (Undo) imkoniyati bo'lishi shart.

4. **Hisob-kitob va Chegirmalar (Pricing & Discount Engine - Strategy Pattern)**
   - Mijozga hisob (Bill) berishda dinamik chegirmalar ishlashi kerak:
     - **StandardPricing**: Oddiy narx.
     - **HappyHourPricing**: Barcha taomlarga 20% chegirma (masalan soat 15:00-17:00 orasi).
     - **LoyaltyCardPricing**: Soddiq mijozlarga 10% chegirma va 1 ta bepul ichimlik.

5. **Xaridlar tarixi va Hisobot (Order History & Audit Log - Singleton Pattern)**
   - Barcha to'langan va yopilgan buyurtmalar yagona markazlashgan "Tarix" (Log) ga yozib borilishi kerak. Bu kelajakda biznes analitikasi (qaysi taom ko'p sotilyapti va hokazo) uchun ishlatiladi.

## 🛠 3. Loyiha qanday amalga oshirildi (Arxitektura)
Loyiha quruq funksiyalardan iborat bo'lib qolmasligi uchun u **Obyektga Yo'naltirilgan Dasturlash (OOP)** qoidalari va xalqaro miqyosdagi **Design Pattern (Dizayn andozalari)** asosida qurildi:
- **Texnologiya:** Node.js va Express.js (Backend API).
- **Arxitektura tizimi:** MVC (Model, View, Controller) ga o'xshash alohida papkalarga bo'lingan (Models, Patterns, Routes).
- **Ma'lumotlar saqlanishi:** Hozirgi prototip uchun ma'lumotlar tezkor xotirada (in-memory arrays) saqlanmoqda. Katta masshtabda bu PostgreSQL yoki MongoDB ga ulanadi.

## 🚀 4. API lar bilan ishlash jarayoni (Workflow)
Restoranda tizim quyidagi zanjir bo'yicha ishlaydi:
1. `POST /api/tables/1/seat` -> Mijoz keldi, 1-stol band qilindi.
2. `POST /api/orders` -> Mijoz taomlarni tanladi, buyurtma yozildi.
3. `POST /api/kitchen/prepare/O-001` -> Buyurtma tayyorlash uchun oshxonaga ketdi.
4. `GET /api/orders/O-001/bill?strategy=happyhour` -> Mijoz ovqatlanib bo'ldi, "Happy Hour" chegirmasi bilan unga hisob chiqarildi. Stol bo'shatildi va ma'lumot Tarixga tushdi.
