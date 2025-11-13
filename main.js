// ==========================================
// IMPORTS
// ==========================================
import { System } from '/js/System.js';

// ==========================================
// CREATE SYSTEM INSTANCE
// ==========================================
const system = new System();
window.system = system;

// ==========================================
// USER REGISTRATION
// ==========================================
window.registerUser = function() {
    console.log('🔵 registerUser() called');
    
    const name = document.getElementById('userName').value;
    const role = document.getElementById('userRole').value;
    
    console.log('📝 Name:', name, 'Role:', role);
    
    if (!name || name.trim() === '') {
        alert('❌ Please enter a name!');
        return;
    }
    
    const result = system.addUser(name.trim(), role);
    console.log('📊 Result:', result);
    
    if (result.success) {
        alert(result.message);
        document.getElementById('userName').value = '';
        updateUsersTable();
        populateUserDropdown();  // ← ADD THIS LINE
        updateReports();  // ← ADD THIS LINE

    } else {
        alert(result.message);
    }
}

// ==========================================
// UPDATE USERS TABLE
// ==========================================
function updateUsersTable() {
    console.log('🔄 Updating users table...');
    
    const tbody = document.getElementById('usersTableBody');
    tbody.innerHTML = '';
    
    const users = system.getAllUsers();
    console.log('👥 Total users:', users.length);
    
    if (users.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: #999;">
                    No users registered yet
                </td>
            </tr>
        `;
        return;
    }
    
    users.forEach(user => {
        const currentItems = user.getTotalItems();
        const limit = user.borrowLimit;
        const atLimit = currentItems >= limit;
        const status = atLimit ? '⚠️ At Limit' : '✅ Can Borrow';
        const statusClass = atLimit ? 'status-warning' : 'status-available';
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${user.name}</strong></td>
            <td>${user.role}</td>
            <td>${currentItems}/${limit}</td>
            <td>${limit} items</td>
            <td><span class="${statusClass}">${status}</span></td>
        `;
        
        tbody.appendChild(row);
    });
    
    console.log('✅ Users table updated!');
}


// ==========================================
// EQUIPMENT MANAGEMENT
// ==========================================

// Add equipment function
window.addEquipment = function() {
    console.log('🔵 addEquipment() called');
    
    // STEP 1: GET input values from HTML
    const id = document.getElementById('itemId').value;
    const name = document.getElementById('itemName').value;
    const category = document.getElementById('itemCategory').value;
    const stock = parseInt(document.getElementById('itemStock').value);
    
    console.log('📝 ID:', id, 'Name:', name, 'Category:', category, 'Stock:', stock);
    
    // STEP 2: VALIDATE inputs
    if (!id || id.trim() === '') {
        alert('❌ Please enter Item ID!');
        return;
    }
    
    if (!name || name.trim() === '') {
        alert('❌ Please enter Equipment Name!');
        return;
    }
    
    if (!category) {
        alert('❌ Please select a Category!');
        return;
    }
    
    if (!stock || stock < 1) {
        alert('❌ Please enter valid stock quantity (at least 1)!');
        return;
    }
    
    // STEP 3: CALL System.js method
    const result = system.addItem(id.trim(), name.trim(), category, stock);
    
    console.log('📊 Result:', result);
    
    // STEP 4: UPDATE HTML based on result
    if (result.success) {
        alert(result.message);
        
        // Clear all input fields
        document.getElementById('itemId').value = '';
        document.getElementById('itemName').value = '';
        document.getElementById('itemCategory').value = '';
        document.getElementById('itemStock').value = '1';
        
        // Update the equipment table
        updateItemsTable();
        populateItemDropdown();  // ← ADD THIS LINE
        updateReports();  // ← ADD THIS LINE

    } else {
        alert(result.message);
    }
}

// Update equipment table function
function updateItemsTable() {
    console.log('🔄 Updating items table...');
    
    // STEP 1: GET table body element
    const tbody = document.getElementById('itemsTableBody');
    
    // STEP 2: CLEAR existing rows
    tbody.innerHTML = '';
    
    // STEP 3: GET all items from System
    const items = system.getAllItems();
    
    console.log('📦 Total items:', items.length);
    
    // STEP 4: If no items, show empty message
    if (items.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; color: #999;">
                    No equipment added yet
                </td>
            </tr>
        `;
        return;
    }
    
    // STEP 5: Loop through items and create rows
    items.forEach(item => {
        console.log('➕ Adding item to table:', item.name);
        
        // Determine status
        let statusText, statusClass;
        
        if (item.condition === 'maintenance') {
            statusText = '🔧 Maintenance';
            statusClass = 'status-maintenance';
        } else if (item.availableStock === 0) {
            statusText = '❌ Out of Stock';
            statusClass = 'status-out';
        } else if (item.availableStock < item.totalStock * 0.3) {
            statusText = '⚠️ Low Stock';
            statusClass = 'status-warning';
        } else {
            statusText = '✅ Available';
            statusClass = 'status-available';
        }
        
        // Create row
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${item.id}</strong></td>
            <td>${item.name}</td>
            <td>${item.category}</td>
            <td>${item.totalStock}</td>
            <td><strong>${item.availableStock}</strong></td>
            <td>${item.checkedOutStock}</td>
            <td><span class="${statusClass}">${statusText}</span></td>
        `;
        
        tbody.appendChild(row);
    });
    
    console.log('✅ Items table updated!');
}

// ==========================================
// CHECKOUT MANAGEMENT
// ==========================================

// Process checkout function
window.processCheckout = function() {
    console.log('🔵 processCheckout() called');
    
    // STEP 1: GET input values
    const userName = document.getElementById('checkoutUser').value;
    const itemId = document.getElementById('checkoutItem').value;
    const quantity = parseInt(document.getElementById('checkoutQuantity').value);
    
    console.log('📝 User:', userName, 'Item:', itemId, 'Qty:', quantity);
    
    // STEP 2: VALIDATE inputs
    if (!userName) {
        alert('❌ Please select a user!');
        return;
    }
    
    if (!itemId) {
        alert('❌ Please select an item!');
        return;
    }
    
    if (!quantity || quantity < 1) {
        alert('❌ Please enter valid quantity!');
        return;
    }
    
    // STEP 3: CALL System.js method
    const result = system.checkoutItem(userName, itemId, quantity);
    
    console.log('📊 Result:', result);
    
    // STEP 4: UPDATE HTML based on result
    if (result.success) {
        alert(result.message);
        
        // Reset form
        document.getElementById('checkoutUser').value = '';
        document.getElementById('checkoutItem').value = '';
        document.getElementById('checkoutQuantity').value = '1';
        
        // Update all tables (users, items, checkouts)
        updateUsersTable();
        updateItemsTable();
        updateActiveCheckoutsTable();
        updateHistoryTable();  // ← ADD THIS LINE
        updateReports();  // ← ADD THIS LINE

    } else {
        alert(result.message);
    }
}

// Populate user dropdown
function populateUserDropdown() {
    const select = document.getElementById('checkoutUser');
    
    // Clear existing options (except first one)
    select.innerHTML = '<option value="">-- Select User --</option>';
    
    // Get all users
    const users = system.getAllUsers();
    
    // Add each user as an option
    users.forEach(user => {
        const option = document.createElement('option');
        option.value = user.name;
        option.textContent = `${user.name} (${user.role}) - ${user.getTotalItems()}/${user.borrowLimit} items`;
        select.appendChild(option);
    });
}

// Populate item dropdown
function populateItemDropdown() {
    const select = document.getElementById('checkoutItem');
    
    // Clear existing options (except first one)
    select.innerHTML = '<option value="">-- Select Item --</option>';
    
    // Get available items
    const items = system.getAvailableItems();
    
    // Add each available item as an option
    items.forEach(item => {
        const option = document.createElement('option');
        option.value = item.id;
        option.textContent = `${item.name} (${item.id}) - ${item.availableStock} available`;
        select.appendChild(option);
    });
}

// Update active checkouts table
function updateActiveCheckoutsTable() {
    console.log('🔄 Updating active checkouts table...');
    
    const tbody = document.getElementById('activeCheckoutsTableBody');
    tbody.innerHTML = '';
    
    // Get active checkouts from System
    const checkouts = system.getActiveCheckouts();
    
    console.log('📋 Active checkouts:', checkouts.length);
    
    if (checkouts.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="11" style="text-align: center; color: #999;">
                    No active checkouts
                </td>
            </tr>
        `;
        return;
    }
    
    // Loop through checkouts
    checkouts.forEach(checkout => {
        // Calculate days until due
        const today = new Date();
        const daysUntilDue = Math.ceil((checkout.dueDate - today) / (1000 * 60 * 60 * 24));
        
        // Determine status
        const isOverdue = checkout.isOverdue();
        const statusText = isOverdue ? '🔴 OVERDUE' : '🟢 Active';
        const statusClass = isOverdue ? 'status-overdue' : 'status-active';
        
        // Current fee
        const currentFee = checkout.calculateFee();
        
        // Create row
        const row = document.createElement('tr');
        
        // Highlight overdue rows
        if (isOverdue) {
            row.style.backgroundColor = '#fff5f5';
        }
        
        row.innerHTML = `
            <td><strong>#${checkout.id}</strong></td>
            <td>${checkout.userName}</td>
            <td>${checkout.userRole}</td>
            <td>${checkout.itemId}</td>
            <td>${checkout.itemName}</td>
            <td>${checkout.quantity}</td>
            <td>${checkout.checkoutDate.toLocaleDateString()}</td>
            <td>${checkout.dueDate.toLocaleDateString()}</td>
            <td>${daysUntilDue} days</td>
            <td><span class="${statusClass}">${statusText}</span></td>
            <td><strong>$${currentFee}</strong></td>
        `;
        
        tbody.appendChild(row);
    });
    
    console.log('✅ Active checkouts table updated!');
}

// ==========================================
// RETURN MANAGEMENT
// ==========================================

// Process return function
window.processReturn = function() {
    console.log('🔵 processReturn() called');
    
    // STEP 1: GET checkout ID from input
    const checkoutId = parseInt(document.getElementById('returnCheckoutId').value);
    
    console.log('📝 Checkout ID:', checkoutId);
    
    // STEP 2: VALIDATE input
    if (!checkoutId || checkoutId < 1) {
        showReturnMessage('❌ Please enter a valid Checkout ID!', 'error');
        return;
    }
    
    // STEP 3: CALL System.js method
    const result = system.returnItem(checkoutId);
    
    console.log('📊 Result:', result);
    
    // STEP 4: UPDATE HTML based on result
    if (result.success) {
        // Build detailed message
        let message = result.message;
        
        if (result.fee > 0) {
            message += `\n\n💰 Late Fee: $${result.fee}`;
            message += `\n📅 Item was due: ${result.checkout.dueDate.toLocaleDateString()}`;
            message += `\n📅 Returned: ${result.checkout.returnDate.toLocaleDateString()}`;
            
            showReturnMessage(message, 'warning');
        } else {
            showReturnMessage(message, 'success');
        }
        
        // Show alert too
        alert(result.message + (result.fee > 0 ? `\n\nLate Fee: $${result.fee}` : ''));
        
        // Clear input
        document.getElementById('returnCheckoutId').value = '';
        
        // Update all tables
        updateUsersTable();
        updateItemsTable();
        updateActiveCheckoutsTable();
        updateHistoryTable();
        updateReports();  // ← ADD THIS LINE
        
    } else {
        showReturnMessage(result.message, 'error');
        alert(result.message);
    }
}

// Helper function to show return messages
function showReturnMessage(message, type) {
    const messageDiv = document.getElementById('returnMessage');
    messageDiv.textContent = message;
    messageDiv.className = `message ${type}`;
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        messageDiv.className = 'message';
        messageDiv.textContent = '';
    }, 5000);
}

// Update checkout history table (ALL checkouts)
function updateHistoryTable() {
    console.log('🔄 Updating history table...');
    
    const tbody = document.getElementById('historyTableBody');
    tbody.innerHTML = '';
    
    // Get ALL checkouts (not just active)
    const allCheckouts = system.checkouts;
    
    console.log('📚 Total checkouts:', allCheckouts.length);
    
    if (allCheckouts.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="11" style="text-align: center; color: #999;">
                    No checkout history
                </td>
            </tr>
        `;
        return;
    }
    
    // Loop through all checkouts
    allCheckouts.forEach(checkout => {
        // Determine on-time status
        let onTimeText, onTimeClass;
        
        if (checkout.returnDate === null) {
            // Not returned yet
            onTimeText = '⏳ Pending';
            onTimeClass = 'status-pending';
        } else if (checkout.returnedOnTime) {
            // Returned on time
            onTimeText = '✅ On Time';
            onTimeClass = 'status-ontime';
        } else {
            // Returned late
            onTimeText = '❌ Late';
            onTimeClass = 'status-late';
        }
        
        // Format return date
        const returnDateText = checkout.returnDate 
            ? checkout.returnDate.toLocaleDateString() 
            : '⏳ Not returned';
        
        // Create row
        const row = document.createElement('tr');
        
        // Highlight if late
        if (checkout.returnedOnTime === false) {
            row.style.backgroundColor = '#fff5f5';
        }
        
        row.innerHTML = `
            <td><strong>#${checkout.id}</strong></td>
            <td>${checkout.userName}</td>
            <td>${checkout.userRole}</td>
            <td>${checkout.itemId}</td>
            <td>${checkout.itemName}</td>
            <td>${checkout.quantity}</td>
            <td>${checkout.checkoutDate.toLocaleDateString()}</td>
            <td>${checkout.dueDate.toLocaleDateString()}</td>
            <td>${returnDateText}</td>
            <td><span class="${onTimeClass}">${onTimeText}</span></td>
            <td><strong ${checkout.fee > 0 ? 'style="color: #dc3545;"' : ''}>$${checkout.fee}</strong></td>
        `;
        
        tbody.appendChild(row);
    });
    
    console.log('✅ History table updated!');
}

// ==========================================
// REPORTS & STATISTICS
// ==========================================

// Update all reports
function updateReports() {
    console.log('🔄 Updating reports...');
    
    // Generate report from System
    const report = system.generateReport();
    
    console.log('📊 Report data:', report);
    
    // Update report cards
    document.getElementById('totalRevenue').textContent = `$${report.totalRevenue}`;
    document.getElementById('totalItems').textContent = report.totalItems;
    document.getElementById('availableItems').textContent = report.availableItems;
    document.getElementById('totalUsers').textContent = report.totalUsers;
    document.getElementById('activeCheckoutsCount').textContent = report.activeCheckouts;
    document.getElementById('overdueCount').textContent = report.overdueCheckouts;
    document.getElementById('completedCount').textContent = report.completedCheckouts;
    document.getElementById('onTimePercentage').textContent = `${report.onTimePercentage}%`;
    
    // Update popular items
    updatePopularItems();
    
    console.log('✅ Reports updated!');
}

// Update popular items list
function updatePopularItems() {
    const container = document.getElementById('popularItemsList');
    
    // Get most borrowed items from System
    const popularItems = system.getMostBorrowedItems();
    
    if (popularItems.length === 0) {
        container.innerHTML = '<p style="color: #999; text-align: center;">No borrowing history yet</p>';
        return;
    }
    
    // Clear container
    container.innerHTML = '';
    
    // Show top 5 items
    popularItems.slice(0, 5).forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'popular-item';
        
        // Medal emoji for top 3
        let rankEmoji = '';
        if (index === 0) rankEmoji = '🥇';
        else if (index === 1) rankEmoji = '🥈';
        else if (index === 2) rankEmoji = '🥉';
        else rankEmoji = `${index + 1}.`;
        
        div.innerHTML = `
            <span class="popular-item-rank">${rankEmoji}</span>
            <span class="popular-item-name">${item.name} (${item.id})</span>
            <span class="popular-item-count">${item.count} ${item.count === 1 ? 'time' : 'times'}</span>
        `;
        
        container.appendChild(div);
    });
}
// ==========================================
// INITIALIZE ON PAGE LOAD
// ==========================================
window.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Page loaded! Initializing...');
    
    // Sample data
    system.addUser('Alice Johnson', 'student');
    system.addUser('Bob Smith', 'staff');
    system.addUser('Charlie Brown', 'student');
    
    system.addItem('C001', 'Canon EOS R5', 'camera', 3);
    system.addItem('L001', 'MacBook Pro', 'laptop', 5);
    system.addItem('M001', 'Blue Yeti Mic', 'microphone', 4);
    
    updateUsersTable();
    updateItemsTable();
    updateActiveCheckoutsTable();
    updateHistoryTable();  // ← ADD THIS LINE
    updateReports();  // ← ADD THIS LINE
    
    // Populate dropdowns
    populateUserDropdown();
    populateItemDropdown();
    

    
    console.log('✅ Initialized!');
});