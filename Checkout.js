export class Checkout {
    // Constructor: Creates a new checkout record when someone borrows equipment
    constructor(id, user, item, quantity) {
        // Checkout record ID (unique number: 1, 2, 3...)
        this.id = id;
        
        // User information (SNAPSHOT - extracted from user object)
        this.userName = user.name;        // e.g., "Alice"
        this.userRole = user.role;        // e.g., "student"
        
        // Item information (SNAPSHOT - extracted from item object)
        this.itemId = item.id;            // e.g., "C001"
        this.itemName = item.name;        // e.g., "Canon Camera"
        this.itemCategory = item.category; // e.g., "camera"
        
        // Transaction details
        this.quantity = quantity;                        // How many borrowed
        this.checkoutDate = new Date();                  // When borrowed (NOW)
        this.dueDate = this.calculateDueDate(user.role); // When due (calculated)
        this.returnDate = null;                          // When returned (null = not returned yet)
        
        // Financial information
        this.fee = 0;                // Late fee (starts at $0)
        this.returnedOnTime = null;  // Was it on time? (null = don't know yet)
    }

    // Calculate due date based on user role
    // Students: 3 days
    // Staff: 7 days
    calculateDueDate(role) {
        const dueDate = new Date();  // Start with today
        
        // Determine how many days to add based on role
        const daysToAdd = role === "student" ? 3 : 7;
        
        // Add the days to today's date
        // FIXED: Added () after getDate
        dueDate.setDate(dueDate.getDate() + daysToAdd);
        
        return dueDate;  // Return the calculated due date
    }

    // Check if this checkout is currently overdue
    isOverdue() {
        // If already returned, it's NOT currently overdue
        if (this.returnDate !== null) {
            return false;
        }
        
        // FIXED: Added the comparison logic
        // Check if today is past the due date
        const today = new Date();
        return today > this.dueDate;  // true if overdue, false if on time
    }

    // Calculate the current or final late fee
    // FIXED: Changed calculatefee to calculateFee (camelCase)
    calculateFee() {
        // If already returned, return the stored final fee
        if (this.returnDate !== null) {
            return this.fee;
        }

        // If not overdue yet, no fee
        if (!this.isOverdue()) {
            return 0;
        }

        // Calculate potential fee if returned today
        const today = new Date();
        
        // Calculate how late (in milliseconds)
        const millisecondsLate = today - this.dueDate;
        
        // Convert milliseconds to days (round up)
        // 1 day = 1000ms × 60sec × 60min × 24hr = 86,400,000 milliseconds
        const daysLate = Math.ceil(millisecondsLate / (1000 * 60 * 60 * 24));
        
        // Calculate fee: days late × $2 per day × quantity of items
        const fee = daysLate * 2 * this.quantity;
        
        return fee;
    }

    // Process the return of items
    processReturn() {
        // Record the return date as RIGHT NOW
        this.returnDate = new Date();
        
        // Check if returned on time (on or before due date)
        this.returnedOnTime = this.returnDate <= this.dueDate;

        // Calculate final fee
        if (!this.returnedOnTime) {
            // LATE - Calculate fee
            
            // How many milliseconds late?
            const millisecondsLate = this.returnDate - this.dueDate;
            
            // Convert to days (round up)
            const daysLate = Math.ceil(millisecondsLate / (1000 * 60 * 60 * 24));
            
            // Calculate final fee: days late × $2 × quantity
            this.fee = daysLate * 2 * this.quantity;
        } else {
            // ON TIME - No fee
            this.fee = 0;
        }

        // Return success object with details
        return {
            success: true,                // Operation succeeded
            fee: this.fee,                // Final fee amount
            onTime: this.returnedOnTime,  // Was it on time?
            message: this.returnedOnTime  // User-friendly message
                ? `✅ Returned on time! No fee.`
                : `⚠️ Returned late. Fee: $${this.fee}`
        };
    }
}

