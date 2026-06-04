class Table {
    constructor(tableNumber) {
        this.tableNumber = tableNumber;
        this.status = "Free"; // States: Free, Reserved, Occupied, Awaiting Bill, Cleared
        this.reservationDetails = null;
    }

    seatCustomer() {
        if (this.status !== "Free" && this.status !== "Reserved") {
            throw new Error("Ushbu stol band yoki tayyor emas!");
        }
        this.status = "Occupied";
        this.reservationDetails = null; // Clear reservation if seated
    }

    reserveTable(time, customerDetails) {
        if (this.status !== "Free") {
            throw new Error("Ushbu stolni band qilib bo'lmaydi, u bo'sh emas!");
        }
        this.status = "Reserved";
        this.reservationDetails = { time, customerDetails };
    }

    updateTableStatus(status) {
        const validStatuses = ["Free", "Reserved", "Occupied", "Awaiting Bill", "Cleared"];
        if (!validStatuses.includes(status)) {
            throw new Error("Noto'g'ri stol holati kiritildi!");
        }
        
        // Mantiqiy tekshiruvlar:
        if (status === "Reserved" && this.status !== "Free") {
            throw new Error("Ushbu stol allaqachon band yoki unda mijoz bor!");
        }
        if (status === "Occupied" && this.status !== "Free" && this.status !== "Reserved") {
            throw new Error("Ushbu stol band qilingan!");
        }

        this.status = status;
        if (status === "Free" || status === "Cleared") {
            this.reservationDetails = null;
        }
    }

    clearTable() {
        this.status = "Free";
        this.reservationDetails = null;
    }
}

module.exports = Table;
