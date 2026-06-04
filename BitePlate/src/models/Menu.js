class MenuItem {
    constructor(name, price) {
        if (this.constructor === MenuItem) {
            throw new Error("Abstract classes can't be instantiated.");
        }
        this.name = name;
        this.price = price;
    }
}

class Starter extends MenuItem {}
class MainCourse extends MenuItem {}
class Dessert extends MenuItem {}
class Beverage extends MenuItem {}

module.exports = { MenuItem, Starter, MainCourse, Dessert, Beverage };
