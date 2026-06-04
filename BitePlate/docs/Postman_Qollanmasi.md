# 🚀 Postman uchun API Qo'llanmasi

Ushbu hujjat BitePlate loyihasida chiqarilgan jami **7 ta API** bilan qanday qilib Postman orqali ishlashni tushuntiradi. 

Barcha API lar `http://localhost:3000` portida ishlaydi. Amallarni aynan shu ketma-ketlikda bajarsangiz, tizim to'g'ri va xatosiz ishlaydi.

---

### 1. Stolni band qilish
Restoranga mijoz kirdi va bo'sh stollardan biriga (masalan, 1-stolga) o'tirdi.
* **Method:** `POST`
* **URL:** `http://localhost:3000/api/tables/1/seat`
* **Body yuborish:** *Hech narsa yuborilmaydi (None).*

### 2. Yangi buyurtma yaratish
Mijoz o'tirgan 1-stolga ofitsiant yaqinlashib, nima yeyishlarini so'rab, tizimga kiritadi.
* **Method:** `POST`
* **URL:** `http://localhost:3000/api/orders`
* **Body yuborish:** Postman'da `Body` bo'limiga kirib, `raw` va `JSON` ni tanlang. So'ng quyidagi ma'lumotni kiriting:
```json
{
    "orderId": "O-001",
    "tableId": 1,
    "staff": "Waiter John",
    "items": [
        { "type": "Starter", "name": "Bulocha", "price": 5.00 },
        { "type": "Main", "name": "Osh", "price": 25.00 },
        { "type": "Beverage", "name": "Kola", "price": 2.50 }
    ]
}
```

### 3. Buyurtmani oshxonaga jo'natish (Tayyorlashni boshlash)
Buyurtma tasdiqlandi va tayyorlash uchun oshxona ekraniga (Kitchen Queue) yuborildi. Holati "Preparing" ga o'zgaradi.
* **Method:** `POST`
* **URL:** `http://localhost:3000/api/kitchen/prepare/O-001`
* **Body yuborish:** *Hech narsa yuborilmaydi (None).*

### 4. Buyurtmani bekor qilish (Cancel)
Deylik, mijoz to'satdan shoshilib qoldi va buyurtmani bekor qildi. Oshxonaga "Cancel" buyrug'i ketadi.
* **Method:** `POST`
* **URL:** `http://localhost:3000/api/kitchen/cancel/O-001`
* **Body yuborish:** *Hech narsa yuborilmaydi (None).*

### 5. Oshxonadagi xatoni orqaga qaytarish (Undo)
Agar ofitsiant buyurtmani adashib bekor qilib (cancel) yuborgan bo'lsa, xatoni bitta orqaga qaytaradi. Tizim yana "Preparing" holatiga qaytadi.
* **Method:** `POST`
* **URL:** `http://localhost:3000/api/kitchen/undo`
* **Body yuborish:** *Hech narsa yuborilmaydi (None).*

### 6. Mijozga Hisob (Bill) chiqarib berish va Chegirma qilish
Mijoz ovqatlanib bo'ldi. Unga hisob chiqariladi. Bu joyda "Happy Hour" strategiyasi tanlansa, tizim umumiy narxdan 20% chegirma qilib beradi. Keyin stol tozalanadi ("Free").
* **Method:** `GET`
* **URL:** `http://localhost:3000/api/orders/O-001/bill?strategy=happyhour`
* **Body yuborish:** *Hech narsa yuborilmaydi (None).*
> **Eslatma:** Agar URL oxirida `?strategy=loyalty` deb yozsangiz, bitta ichimlik bepul bo'ladi va 10% chegirma beriladi. Agar hech narsa yozilmasa, standart chegirmasiz hisoblaydi.

### 7. Barcha buyurtmalar tarixini ko'rish (History Log)
Menejer kunning oxirida qilingan barcha tranzaksiyalarni ko'rmoqchi. Bu Singleton pattern orqali yozib borilgan loglarni o'qiydi.
* **Method:** `GET`
* **URL:** `http://localhost:3000/api/history`
* **Body yuborish:** *Hech narsa yuborilmaydi (None).*
