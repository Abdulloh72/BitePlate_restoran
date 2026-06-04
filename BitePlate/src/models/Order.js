class Order {
    constructor(orderId, table, staff) {
        this.orderId = orderId;
        this.table = table;
        this.staff = staff;
        this.items = [];
        this.status = "Placed";
        this.timestamp = new Date();
    }

    addItem(item) {
        this.items.push(item);
    }

    customizeItem(itemName, extras) {
        const item = this.items.find(i => i.name === itemName);
        if (!item) throw new Error("Buyurtmada bunday taom topilmadi!");
        item.extras = extras;
    }

    total(strategy) {
        return strategy.calculateTotal(this);
    }
}

module.exports = Order;
