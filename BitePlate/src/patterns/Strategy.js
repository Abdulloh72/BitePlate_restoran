const { Beverage } = require('../models/Menu');

class PricingStrategy {
    calculateTotal(order) {
        throw new Error("Method 'calculateTotal()' must be implemented.");
    }
}

class StandardPricing extends PricingStrategy {
    calculateTotal(order) {
        return order.items.reduce((sum, item) => sum + item.price, 0);
    }
}

class HappyHourPricing extends PricingStrategy {
    calculateTotal(order) {
        return order.items.reduce((sum, item) => sum + item.price, 0) * 0.8; // 20% off
    }
}

class LoyaltyCardPricing extends PricingStrategy {
    calculateTotal(order) {
        let total = order.items.reduce((sum, item) => sum + item.price, 0);
        let drink = order.items.find(item => item instanceof Beverage);
        if (drink) {
            total -= drink.price; // free first drink
        }
        return total * 0.9; // 10% off
    }
}

module.exports = { PricingStrategy, StandardPricing, HappyHourPricing, LoyaltyCardPricing };
