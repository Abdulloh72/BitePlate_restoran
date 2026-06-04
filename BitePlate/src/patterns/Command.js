class Command {
    execute() {
        throw new Error("Method 'execute()' must be implemented.");
    }
    undo() {
        throw new Error("Method 'undo()' must be implemented.");
    }
}

class PrepareOrderCommand extends Command {
    constructor(order) {
        super();
        this.order = order;
        this.previousStatus = order.status;
    }

    execute() {
        this.order.status = "Preparing";
    }

    undo() {
        this.order.status = this.previousStatus;
    }
}

class CancelOrderCommand extends Command {
    constructor(order) {
        super();
        this.order = order;
        this.previousStatus = order.status;
    }

    execute() {
        this.order.status = "Cancelled";
    }

    undo() {
        this.order.status = this.previousStatus;
    }
}

class KitchenQueue {
    constructor() {
        this.queue = [];
        this.history = [];
    }

    addCommand(command) {
        this.queue.push(command);
    }

    processNext() {
        if (this.queue.length > 0) {
            const cmd = this.queue.shift();
            cmd.execute();
            this.history.push(cmd);
            return cmd.order;
        }
        return null;
    }

    // Yagona qadam bilan buyruqni berish (addCommand + processNext)
    executeCommand(command) {
        this.addCommand(command);
        return this.processNext();
    }

    undoLast() {
        if (this.history.length > 0) {
            const cmd = this.history.pop();
            cmd.undo();
            return cmd.order;
        }
        return null;
    }

    undoLastAction() {
        return this.undoLast();
    }

    viewKitchenQueue() {
        return this.queue.map(cmd => ({
            commandType: cmd.constructor.name,
            orderId: cmd.order.orderId,
            status: cmd.order.status
        }));
    }
}

module.exports = { Command, PrepareOrderCommand, CancelOrderCommand, KitchenQueue };
