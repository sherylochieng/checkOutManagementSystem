
# 📦 Campus Equipment Checkout System

A comprehensive web-based inventory management system for tracking equipment loans in educational institutions. Built with vanilla JavaScript, HTML, and CSS.

![System Status](https://img.shields.io/badge/status-complete-success)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-yellow)
![HTML5](https://img.shields.io/badge/HTML-5-orange)
![CSS3](https://img.shields.io/badge/CSS-3-blue)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [Project Structure](#project-structure)
- [Installation & Setup](#installation--setup)
- [Usage Guide](#usage-guide)
- [Business Rules](#business-rules)
- [Learning Outcomes](#learning-outcomes)
- [Future Enhancements](#future-enhancements)
- [Author](#author)

---

## 🎯 Overview

This system manages the borrowing and returning of media lab equipment (laptops, cameras, microphones) for students and staff. It tracks inventory, enforces borrowing limits, calculates late fees, and generates business reports.

**Built as a learning project to demonstrate:**
- Object-Oriented Programming (OOP) in JavaScript
- Class-based architecture
- DOM manipulation
- State management
- Business logic implementation

---

## ✨ Features

### 👥 User Management
- Register new users (students or staff)
- Role-based borrowing limits
  - Students: 2 items, 3-day loan period
  - Staff: 4 items, 7-day loan period
- Track current borrowed items per user

### 📦 Equipment Management
- Add new equipment with unique IDs
- Track inventory levels (total, available, checked out)
- Support multiple categories (laptop, camera, microphone)


### 📤 Checkout Process
- Select user and equipment from dropdowns
- Real-time availability checking
- Automatic due date calculation
- Prevent over-limit borrowing
- Prevent out-of-stock checkouts

### 📥 Return Process
- Process returns by checkout ID
- Automatic late fee calculation ($2 per day per item)
- On-time vs late status tracking
- Update inventory and user records

### 📊 Business Reports
- Total revenue from late fees
- Inventory statistics
- Active vs completed checkouts
- Overdue items tracking
- On-time return percentage
- Most borrowed equipment ranking

---

## 🛠 Technologies Used

### Core Technologies
- **JavaScript (ES6+)**: Classes, modules, arrow functions, template literals
- **HTML5**: Semantic markup, forms, tables
- **CSS3**: Flexbox, Grid, animations, responsive design

### Key JavaScript Concepts Demonstrated
- ✅ Object-Oriented Programming (OOP)
- ✅ ES6 Classes and Modules
- ✅ Array methods (map, filter, reduce, forEach, find)
- ✅ Date calculations
- ✅ Validation patterns
- ✅ DOM manipulation
- ✅ Event handling

---

## 📁 Project Structure
```
campus-checkout-system/
│
├── index.html              # Main HTML structure
├── style.css               # All styling and layout
├── main.js                 # UI controller and event handlers
│
└── js/                # Business logic (ES6 modules)
    ├── Item.js             # Equipment class
    ├── User.js             # Borrower class
    ├── Checkout.js         # Transaction record class
    └── System.js           # Main coordinator class
```

### Class Architecture
```
System (Coordinator)
├── manages → Item[] (Equipment inventory)
├── manages → User[] (Registered borrowers)
└── manages → Checkout[] (Transaction history)