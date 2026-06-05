const express = require('express');
const router = express.Router();

const Table = require('../models/Table');
const Order = require('../models/Order');
const { Starter, MainCourse, Dessert, Beverage } = require('../models/Menu');
const { PrepareOrderCommand, CancelOrderCommand, KitchenQueue } = require('../patterns/Command');
const { StandardPricing, HappyHourPricing, LoyaltyCardPricing } = require('../patterns/Strategy');
const historyLog = require('../patterns/Singleton'); // Returns instance

// Global Instances for this Prototype
const kitchen = new KitchenQueue();
const tables = [new Table(1), new Table(2), new Table(3)];
let activeOrders = [];

// API: Get all tables
router.get('/tables', (req, res) => {
    res.json({ tables: tables.map(t => ({ id: t.tableNumber, status: t.status })) });
});

// API: Seat a customer at a table
router.post('/tables/:id/seat', (req, res) => {
    const tableId = parseInt(req.params.id);
    const table = tables.find(t => t.tableNumber === tableId);
    if (!table) return res.status(404).json({ error: "Stol topilmadi." });
    
    try {
        table.seatCustomer();
        res.json({ message: `Stol ${tableId} band qilindi (Occupied).`, table });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// API: Reserve a table
router.post('/tables/:id/reserve', (req, res) => {
    const tableId = parseInt(req.params.id);
    const { time, customerDetails } = req.body;
    const table = tables.find(t => t.tableNumber === tableId);
    if (!table) return res.status(404).json({ error: "Stol topilmadi." });
    
    try {
        table.reserveTable(time, customerDetails);
        res.json({ message: `Stol ${tableId} oldindan band qilindi (Reserved).`, table });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// API: Update table status directly
router.patch('/tables/:id/status', (req, res) => {
    const tableId = parseInt(req.params.id);
    const { status } = req.body;
    const table = tables.find(t => t.tableNumber === tableId);
    if (!table) return res.status(404).json({ error: "Stol topilmadi." });
    
    try {
        table.updateTableStatus(status);
        res.json({ message: `Stol ${tableId} holati '${status}' ga o'zgartirildi.`, table });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

/**
 * @swagger
 * /api/orders:
 *   get:
 *     summary: Barcha faol buyurtmalarni olish
 *     tags: [Orders]
 *     responses:
 *       200:
 *         description: Faol buyurtmalar ro'yxati
 */
// API: Get all active orders
router.get('/orders', (req, res) => {
    res.json({ orders: activeOrders });
});

/**
 * @swagger
 * /api/orders/create:
 *   post:
 *     summary: Yangi bo'sh buyurtma yaratish
 *     tags: [Orders]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               orderId:
 *                 type: string
 *               tableId:
 *                 type: integer
 *               staff:
 *                 type: string
 *     responses:
 *       200:
 *         description: Buyurtma yaratildi
 *       400:
 *         description: Xatolik
 */
// API: Create a new empty order (createOrder)
router.post('/orders/create', (req, res) => {
    const { orderId, tableId, staff } = req.body;
    if (!orderId || !tableId || !staff) {
        return res.status(400).json({ error: "Ma'lumotlar to'liq emas! (orderId, tableId, staff)" });
    }
    
    const table = tables.find(t => t.tableNumber === tableId);
    if (!table) return res.status(404).json({ error: "Stol topilmadi." });
    
    if (table.status !== "Occupied") {
        return res.status(400).json({ error: "Buyurtma yaratish uchun stol mijoz bilan band (Occupied) bo'lishi kerak!" });
    }

    const order = new Order(orderId, table, staff);
    activeOrders.push(order);
    res.json({ message: "Yangi bo'sh buyurtma yaratildi.", order });
});

/**
 * @swagger
 * /api/orders/{id}/items:
 *   post:
 *     summary: Mavjud buyurtmaga yangi taom qo'shish
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               menuItem:
 *                 type: object
 *                 properties:
 *                   type:
 *                     type: string
 *                   name:
 *                     type: string
 *                   price:
 *                     type: number
 *     responses:
 *       200:
 *         description: Taom qo'shildi
 */
// API: Add a menu item to an existing order (addMenuItem)
router.post('/orders/:id/items', (req, res) => {
    const orderId = req.params.id;
    const { menuItem } = req.body;
    
    const order = activeOrders.find(o => o.orderId === orderId);
    if (!order) return res.status(404).json({ error: "Buyurtma topilmadi." });
    
    if (!menuItem || !menuItem.name || !menuItem.price) {
        return res.status(400).json({ error: "Taom ma'lumotlari (name, price) to'liq emas." });
    }

    let newItem;
    if (menuItem.type === 'Starter') newItem = new Starter(menuItem.name, menuItem.price);
    else if (menuItem.type === 'Main') newItem = new MainCourse(menuItem.name, menuItem.price);
    else if (menuItem.type === 'Beverage') newItem = new Beverage(menuItem.name, menuItem.price);
    else if (menuItem.type === 'Dessert') newItem = new Dessert(menuItem.name, menuItem.price);
    else newItem = { name: menuItem.name, getPrice: () => menuItem.price }; // Fallback
    
    order.addItem(newItem);
    res.json({ message: "Taom buyurtmaga qo'shildi.", order });
});

/**
 * @swagger
 * /api/orders/{id}/items/{itemName}/customize:
 *   patch:
 *     summary: Taomga izoh qo'shish
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: itemName
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               extras:
 *                 type: string
 *     responses:
 *       200:
 *         description: Izoh qo'shildi
 */
// API: Customize a menu item (customizeItem)
router.patch('/orders/:id/items/:itemName/customize', (req, res) => {
    const orderId = req.params.id;
    const itemName = req.params.itemName;
    const { extras } = req.body; // masalan: "Allergiya: Yong'oq, Ko'proq sous"
    
    const order = activeOrders.find(o => o.orderId === orderId);
    if (!order) return res.status(404).json({ error: "Buyurtma topilmadi." });

    try {
        order.customizeItem(itemName, extras);
        res.json({ message: `Taom '${itemName}' uchun izoh qo'shildi.`, order });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// API: Place a new order (Bulk insert - existing pattern)
router.post('/orders', (req, res) => {
    const { orderId, tableId, staff, items } = req.body;
    
    // 1-Xavfsizlik: Barcha maydonlar to'ldirilganligini tekshirish
    if (!orderId || !tableId || !staff || !items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: "Ma'lumotlar to'liq emas! (orderId, tableId, staff va kamida 1 ta item yuborilishi shart)" });
    }

    const table = tables.find(t => t.tableNumber === tableId);
    if (!table) return res.status(404).json({ error: "Stol topilmadi." });
    
    // 2-Xavfsizlik: Stol aynan band qilinganligini tekshirish
    if (table.status !== "Occupied") {
        return res.status(400).json({ error: "Buyurtma berish uchun stol avval band qilingan bo'lishi kerak!" });
    }

    // 3-Xavfsizlik: Bitta stolda 2 ta faol buyurtma bo'lmasligini ta'minlash
    const existingOrder = activeOrders.find(o => o.table.tableNumber === tableId && o.status !== "Completed");
    if (existingOrder) {
        return res.status(400).json({ error: "Bu stolda allaqachon faol buyurtma mavjud! Avval uni yoping." });
    }

    // 4-Xavfsizlik: Order ID takrorlanmasligini tekshirish
    if (activeOrders.some(o => o.orderId === orderId)) {
        return res.status(400).json({ error: "Bu Order ID allaqachon mavjud, boshqa ID ishlating." });
    }

    const newOrder = new Order(orderId, table, staff);
    
    // Add items (simplified mapping)
    items.forEach(item => {
        if (!item.type || !item.name || !item.price) return;
        if (item.type === 'Starter') newOrder.addItem(new Starter(item.name, item.price));
        else if (item.type === 'Main') newOrder.addItem(new MainCourse(item.name, item.price));
        else if (item.type === 'Beverage') newOrder.addItem(new Beverage(item.name, item.price));
        else if (item.type === 'Dessert') newOrder.addItem(new Dessert(item.name, item.price));
    });

    if (newOrder.items.length === 0) {
        return res.status(400).json({ error: "Kamida bitta to'g'ri turdagi taom kiritilishi shart!" });
    }

    activeOrders.push(newOrder);
    res.status(201).json({ message: "Buyurtma muvaffaqiyatli qabul qilindi.", order: newOrder });
});

// API: Send order to kitchen (Command: Prepare)
router.post('/kitchen/prepare/:orderId', (req, res) => {
    const order = activeOrders.find(o => o.orderId === req.params.orderId);
    if (!order) return res.status(404).json({ error: "Buyurtma topilmadi." });
    
    // 5-Xavfsizlik: Tayyorlanayotgan yoki yopilgan buyurtmalarni bloklash
    if (order.status === "Preparing") {
        return res.status(400).json({ error: "Ushbu buyurtma allaqachon oshxonada tayyorlanmoqda!" });
    }
    if (order.status === "Completed") {
        return res.status(400).json({ error: "Yopilgan buyurtmani oshxonaga yuborib bo'lmaydi!" });
    }

    const prepCmd = new PrepareOrderCommand(order);
    kitchen.executeCommand(prepCmd);
    
    res.json({ message: `Buyurtma ${order.orderId} oshxonaga tayyorlashga yuborildi.`, order });
});

// API: Cancel order in kitchen (Command: Cancel)
router.post('/kitchen/cancel/:orderId', (req, res) => {
    const order = activeOrders.find(o => o.orderId === req.params.orderId);
    if (!order) return res.status(404).json({ error: "Buyurtma topilmadi." });

    // 6-Xavfsizlik: Bekor qilingan yoki To'langan buyurtmani himoyalash
    if (order.status === "Cancelled") {
        return res.status(400).json({ error: "Ushbu buyurtma allaqachon bekor qilingan!" });
    }
    if (order.status === "Completed") {
        return res.status(400).json({ error: "Yopilgan (to'langan) buyurtmani bekor qilib bo'lmaydi!" });
    }

    const cancelCmd = new CancelOrderCommand(order);
    kitchen.executeCommand(cancelCmd);

    res.json({ message: `Buyurtma ${order.orderId} bekor qilindi.`, order });
});

// API: Undo last kitchen action (Command: Undo)
router.post('/kitchen/undo', (req, res) => {
    const affectedOrder = kitchen.undoLastAction();
    // 7-Xavfsizlik: Undo qilinadigan tarix qolmagan bo'lsa
    if (!affectedOrder) return res.status(400).json({ error: "Oshxona tarixida orqaga qaytarish uchun hech qanday amal topilmadi." });
    
    res.json({ message: `Oxirgi oshxona amali bekor qilindi (Undo).`, order: affectedOrder });
});

/**
 * @swagger
 * /api/kitchen/queue:
 *   get:
 *     summary: Oshxona navbatini ko'rish
 *     tags: [Kitchen]
 *     responses:
 *       200:
 *         description: Oshxona navbati ro'yxati
 */
// API: Get current kitchen queue
router.get('/kitchen/queue', (req, res) => {
    const queue = kitchen.viewKitchenQueue();
    res.json({ queue });
});

// API: Generate Bill (Strategy Pattern)
router.get('/orders/:orderId/bill', (req, res) => {
    const orderIndex = activeOrders.findIndex(o => o.orderId === req.params.orderId);
    
    // 8-Xavfsizlik: Faqat faol buyurtmalarga hisob chiqarish
    if (orderIndex === -1) return res.status(404).json({ error: "Buyurtma topilmadi yoki allaqachon yopilgan." });
    
    const order = activeOrders[orderIndex];

    // 9-Xavfsizlik: Bekor qilingan buyurtmaga pul to'lanmasligini ta'minlash
    if (order.status === "Cancelled") {
        return res.status(400).json({ error: "Bekor qilingan buyurtma uchun hisob chiqarib bo'lmaydi!" });
    }

    const strategyType = req.query.strategy || 'standard';
    let strategy;

    if (strategyType === 'happyhour') strategy = new HappyHourPricing();
    else if (strategyType === 'loyalty') strategy = new LoyaltyCardPricing();
    else strategy = new StandardPricing();

    const total = order.total(strategy);
    
    // Log it when billed
    const itemsSummary = order.items.map(i => i.name).join(', ');
    const displayId = `Stol ${order.table.tableNumber} - ${itemsSummary}`.slice(0, 250);
    
    order.status = "Completed";
    historyLog.addOrderToDB(displayId, order.table.tableNumber, total, strategyType);
    
    // 10-Xavfsizlik: Stolni tozalash va faol ro'yxatdan olib tashlash
    order.table.clearTable();
    activeOrders.splice(orderIndex, 1);

    res.json({ 
        message: "Hisob muvaffaqiyatli chiqarildi. Stol bo'shatildi.", 
        orderId: order.orderId,
        strategy: strategyType,
        total: parseFloat(total.toFixed(2))
    });
});

// API: Get Order History Log (Singleton)
router.get('/history', async (req, res) => {
    const dbHistory = await historyLog.getHistoryFromDB();
    res.json({ log: dbHistory });
});

module.exports = router;
