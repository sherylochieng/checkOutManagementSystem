export class User {
    constructor(name, role) {
        this.name = name;
        this.role = role;
        this.borrowLimit = role === "student" ? 2 : 4;
        this.currentItems = [];  // Empty array - stores item IDs
    }

    // Get total items user currently has
    getTotalItems() {
        return this.currentItems.length;
    }

    // Check if user can borrow more items
    canBorrow(quantity = 1) {
        const currentTotal = this.getTotalItems();
        const newTotal = currentTotal + quantity;

        if (newTotal > this.borrowLimit) {
            return {
                success: false,
                message: `❌ ${this.name} has ${currentTotal}/${this.borrowLimit} items. Cannot add ${quantity} more.`
            };
        }

        return { success: true };
    }

   // Add item to user's list (with quantity tracking)
    addItem(itemId, quantity) {
        // Check if user already has this item
        const existingItem = this.currentItems.find(i => i.itemId === itemId);
        
        if (existingItem) {
            // Already has this item - increase quantity
            existingItem.quantity += quantity;
        } else {
            // New item - add to array
            this.currentItems.push({
                itemId: itemId,
                quantity: quantity
            });
        }
        
        return {
            success: true,
            message: `✅ Added ${quantity} of item ${itemId} to ${this.name}'s list`
        };
    }

    // Remove item from user's list (with quantity tracking)
    removeItem(itemId, quantity) {
        // Find the item in user's list
        const existingItem = this.currentItems.find(i => i.itemId === itemId);
        
        if (!existingItem) {
            return {
                success: false,
                message: `❌ Item ${itemId} not found in ${this.name}'s list`
            };
        }
        
        // Decrease quantity
        existingItem.quantity -= quantity;
        
        // If quantity reaches 0, remove from array
        if (existingItem.quantity <= 0) {
            const index = this.currentItems.indexOf(existingItem);
            this.currentItems.splice(index, 1);
        }
        
        return {
            success: true,
            message: `✅ Removed ${quantity} of item ${itemId} from ${this.name}'s list`
        };
    }

    // Get total items user currently has
    getTotalItems() {
        // Sum up all quantities
        return this.currentItems.reduce((total, item) => {
            return total + item.quantity;
        }, 0);
    }

}

const alice = new User("Alice", "student");

// Check initial state
console.log(alice.getTotalItems());  // 0

// Try to borrow 1
const check1 = alice.canBorrow(1);
console.log(check1);
// { success: true }

// Add camera
alice.addItem("C001");
console.log(alice.currentItems);  // ["C001"]
console.log(alice.getTotalItems());  // 1

// Add laptop
alice.addItem("L001");
console.log(alice.currentItems);  // ["C001", "L001"]
console.log(alice.getTotalItems());  // 2

// Try to borrow more (at limit!)
const check2 = alice.canBorrow(1);
console.log(check2);
// { success: false, message: "❌ Alice has 2/2 items..." }

// Remove camera
alice.removeItem("C001");
console.log(alice.currentItems);  // ["L001"]
console.log(alice.getTotalItems());  // 1

// Now can borrow again
const check3 = alice.canBorrow(1);
console.log(check3);
// { success: true }