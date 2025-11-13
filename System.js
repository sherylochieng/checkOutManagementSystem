// Import all the classes we'll use to create objects
import { Item } from './Item.js';
import { User } from './User.js';
import { Checkout } from './Checkout.js';

export class System {
    // Constructor: Initialize the system with empty storage
    constructor() {
        this.items = [];          // Array to store all equipment
        this.users = [];          // Array to store all registered users
        this.checkouts = [];      // Array to store all checkout records (history)
        this.nextCheckoutId = 1;  // Counter for auto-incrementing checkout IDs
    }

    // ==========================================
    // ITEM MANAGEMENT METHODS
    // ==========================================

    // Add new equipment to inventory
    addItem(id, name, category, totalStock) {
        // Create new Item object
        const item = new Item(id, name, category, totalStock);
        
        // Add to items array
        this.items.push(item);
        
        // Return success message
        return {
            success: true,
            message: `✅ ${name} added to inventory`,
            item: item
        };
    }

    // Find an item by its ID
    findItem(itemId) {
        // Use .find() to search items array
        // Returns the item object if found, undefined if not found
        return this.items.find(item => item.id === itemId);
    }

    // Get all items in inventory
    getAllItems() {
        return this.items;
    }

    // Get only available items (in stock and working)
    getAvailableItems() {
        // Use .filter() to get items where isAvailable() returns true
        return this.items.filter(item => item.isAvailable());
    }

    // Get items by category (laptops, cameras, microphones)
    getItemsByCategory(category) {
        // Filter items array by category
        return this.items.filter(item => item.category === category);
    }

    // ==========================================
    // USER MANAGEMENT METHODS
    // ==========================================

    // Register a new user
    addUser(name, role) {
        // Check if user already exists (prevent duplicates)
        const existingUser = this.findUser(name);
        
        if (existingUser) {
            return {
                success: false,
                message: `❌ User ${name} already exists`
            };
        }

        // Create new User object
        const user = new User(name, role);
        
        // Add to users array
        this.users.push(user);
        
        // Return success message
        return {
            success: true,
            message: `✅ ${name} registered as ${role}`,
            user: user
        };
    }

    // Find a user by name
    findUser(userName) {
        // Search users array for matching name
        return this.users.find(user => user.name === userName);
    }

    // Get all registered users
    getAllUsers() {
        return this.users;
    }

    // ==========================================
    // CHECKOUT MANAGEMENT (THE MAIN LOGIC!)
    // ==========================================

    // Process a checkout - THE MOST IMPORTANT METHOD!
    checkoutItem(userName, itemId, quantity = 1) {
        // STEP 1: Find the user and item objects
        const user = this.findUser(userName);
        const item = this.findItem(itemId);

        // STEP 2: Validate - Does user exist?
        if (!user) {
            return {
                success: false,
                message: `❌ User "${userName}" not found. Please register first.`
            };
        }

        // STEP 3: Validate - Does item exist?
        if (!item) {
            return {
                success: false,
                message: `❌ Item "${itemId}" not found in inventory.`
            };
        }

        // STEP 4: Can user borrow more? (Check their limit)
        const userCheck = user.canBorrow(quantity);
        if (!userCheck.success) {
            return userCheck;  // Return the error message from User class
        }

        // STEP 5: Is item available in sufficient quantity?
        const itemCheck = item.canCheckout(quantity);
        if (!itemCheck.success) {
            return itemCheck;  // Return the error message from Item class
        }

        // STEP 6: ALL CHECKS PASSED! Create checkout record
        const checkout = new Checkout(
            this.nextCheckoutId++,  // Use current ID, then increment for next time
            user,                    // Pass the entire user object
            item,                    // Pass the entire item object
            quantity                 // How many items
        );
        
        // STEP 7: Store the checkout record in history
        this.checkouts.push(checkout);

        // STEP 8: Update item stock (decrease available, increase checked out)
        item.checkout(quantity);

        // STEP 9: Update user's borrowed list (add item ID)
        user.addItem(itemId, quantity);

        // STEP 10: Return success with checkout details
        return {
            success: true,
            message: `✅ ${user.name} checked out ${quantity} ${item.name}(s). Due: ${checkout.dueDate.toDateString()}`,
            checkout: checkout
        };
    }

    // Process a return
    returnItem(checkoutId) {
        // STEP 1: Find the active checkout by ID
        const checkout = this.checkouts.find(
            c => c.id === checkoutId && c.returnDate === null
        );

        // STEP 2: Validate - Does checkout exist and is it active?
        if (!checkout) {
            return {
                success: false,
                message: `❌ Active checkout #${checkoutId} not found`
            };
        }

        // STEP 3: Find the item and user
        const item = this.findItem(checkout.itemId);
        const user = this.findUser(checkout.userName);

        // STEP 4: Process the return in Checkout object (calculates fee)
        const returnResult = checkout.processReturn();

        // STEP 5: Update item stock (add back to available)
        item.returnItem(checkout.quantity);

        // STEP 6: Remove from user's borrowed list
        user.removeItem(checkout.itemId, checkout.quantity);

        // STEP 7: Return result with fee information
        return {
            success: true,
            message: returnResult.message,
            fee: returnResult.fee,
            onTime: returnResult.onTime,
            checkout: checkout
        };
    }

    // ==========================================
    // SEARCH & FILTER METHODS
    // ==========================================

    // Get all active checkouts (not yet returned)
    getActiveCheckouts() {
        // Filter for checkouts where returnDate is null
        return this.checkouts.filter(c => c.returnDate === null);
    }

    // Get all completed checkouts (already returned)
    getCompletedCheckouts() {
        // Filter for checkouts where returnDate is NOT null
        return this.checkouts.filter(c => c.returnDate !== null);
    }

    // Get all overdue checkouts (late and not yet returned)
    getOverdueCheckouts() {
        // Filter for checkouts that are both overdue AND not returned
        return this.checkouts.filter(c => c.isOverdue() && c.returnDate === null);
    }

    // Get all checkouts for a specific user
    getUserCheckouts(userName) {
        // Filter checkouts by user name
        return this.checkouts.filter(c => c.userName === userName);
    }

    // ==========================================
    // BUSINESS REPORTS
    // ==========================================

    // Calculate total revenue from all late fees
    getTotalRevenue() {
        // Use .reduce() to sum up all fees
        return this.checkouts.reduce((total, checkout) => {
            return total + checkout.calculateFee();
        }, 0);  // Start with 0
    }

    // Calculate percentage of on-time returns
    getOnTimePercentage() {
        const completed = this.getCompletedCheckouts();
        
        // If no completed checkouts, return 0%
        if (completed.length === 0) return 0;
        
        // Count how many were returned on time
        const onTimeCount = completed.filter(c => c.returnedOnTime).length;
        
        // Calculate percentage and round
        return Math.round((onTimeCount / completed.length) * 100);
    }

    // Get most borrowed items with counts
    getMostBorrowedItems() {
        const itemCounts = {};  // Object to store counts
        
        // Count each item
        this.checkouts.forEach(checkout => {
            if (!itemCounts[checkout.itemId]) {
                // First time seeing this item
                itemCounts[checkout.itemId] = {
                    id: checkout.itemId,
                    name: checkout.itemName,
                    count: 0
                };
            }
            // Increment the count
            itemCounts[checkout.itemId].count++;
        });
        
        // Convert object to array and sort by count (highest first)
        return Object.values(itemCounts).sort((a, b) => b.count - a.count);
    }

    // Generate complete system report
    generateReport() {
        return {
            totalItems: this.items.length,
            availableItems: this.getAvailableItems().length,
            totalUsers: this.users.length,
            activeCheckouts: this.getActiveCheckouts().length,
            overdueCheckouts: this.getOverdueCheckouts().length,
            completedCheckouts: this.getCompletedCheckouts().length,
            totalRevenue: this.getTotalRevenue(),
            onTimePercentage: this.getOnTimePercentage()
        };
    }
}