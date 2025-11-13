export class Item {
    constructor(id, name, category, totalStock) {
        this.id = id;
        this.name = name;
        this.category = category;
        this.totalStock = totalStock;
        this.availableStock = totalStock;
        this.checkedOutStock = 0;
        this.condition = "good";
    }
    
    canCheckout(quantity) {
    // CHECK 1: Positive quantity?
    if (quantity <= 0) {
        return { success: false, message: "..." };
    }

    // CHECK 2: Item working?
    if (this.condition !== "good") {
        return { success: false, message: "..." };
    }

    // CHECK 3: Enough stock?
    if (this.availableStock < quantity) {
        return { success: false, message: "..." };
    }

    // All good!
    return { success: true };
   }


    // PROFESSIONAL checkout with validation
    checkout(quantity) {
        // Validation 1: Positive quantity?
        if (quantity <= 0) {
            return {
                success: false,
                message: "❌ Quantity must be positive"
            };
        }

        // Validation 2: Is item working?
        if (this.condition !== "good") {
            return {
                success: false,
                message: `❌ ${this.name} is under maintenance`
            };
        }

        // Validation 3: Enough stock?
        if (this.availableStock < quantity) {
            return {
                success: false,
                message: `❌ Only ${this.availableStock} ${this.name}(s) available`
            };
        }

        // All checks passed! Process checkout
        this.availableStock -= quantity;
        this.checkedOutStock += quantity;

        return {
            success: true,
            message: `✅ Checked out ${quantity} ${this.name}(s)`
        };
    }

    // PROFESSIONAL return with validation
    returnItem(quantity) {
        // Validation 1: Positive quantity?
        if (quantity <= 0) {
            return {
                success: false,
                message: "❌ Quantity must be positive"
            };
        }

        // Validation 2: Can't return more than checked out
        if (quantity > this.checkedOutStock) {
            return {
                success: false,
                message: `❌ Only ${this.checkedOutStock} items are checked out`
            };
        }

        // All checks passed! Process return
        this.availableStock += quantity;
        this.checkedOutStock -= quantity;

        return {
            success: true,
            message: `✅ Returned ${quantity} ${this.name}(s)`
        };
    }

    // This stays the same
    isAvailable() {
        return this.availableStock > 0 && this.condition === "good";
    }

    // This stays the same
    setMaintenance() {
        this.condition = "maintenance";
    }

    // This stays the same
    markFixed() {
        this.condition = "good";
    }
}

const laptop = new Item("L001", "Dell Laptop", "laptop", 2);

const result1 = laptop.checkout(0);
// Question 1: What does result1 contain?

const result2 = laptop.checkout(3);
// Question 2: What does result2 contain?

const result3 = laptop.checkout(1);
// Question 3: What does result3 contain? What is laptop.availableStock now?

laptop.setMaintenance();
const result4 = laptop.checkout(1);
// Question 4: What does result4 contain?