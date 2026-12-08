# 🍴 CanteenGo – Smart Canteen Management System

CanteenGo is a web-based Smart Canteen Management System that simplifies food ordering and order management in college canteens. Students can browse food items, add them to their cart, select pickup slots, and place orders online. Admins can manage food items and track order progress.

## 🚀 Features

### Student Module
- Browse available food items.
- Search and filter food by category.
- Add food items to cart.
- Increase, decrease, or remove cart items.
- View order summary and total price.
- Select a pickup time slot.
- Place food orders.
- Track order status.

### Admin Module
- Admin dashboard with order statistics.
- Add new food items.
- Edit and delete food items.
- Manage food availability.
- View student orders.
- Update order status:
  - Pending
  - Preparing
  - Ready
  - Collected
- View collected sales.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development server and build tool |
| JavaScript | Application logic |
| CSS / Inline Styling | User interface |
| Node.js | Backend runtime |
| Express.js | REST API |
| MongoDB Atlas | Database |
| Mongoose | Database modelling |

## 📁 Project Structure

```text
CanteenGo/
│
├── backend/
│   ├── config/
│   ├── models/
│   ├── routes/
│   ├── .env
│   ├── server.js
│   └── seedFoods.js
│
├── src/
│   ├── App.jsx
│   └── ...
│
├── public/
├── index.html
├── package.json
├── README.md
└── .gitignore
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd CanteenGo
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the backend folder.

```env
PORT=5000
MONGO_URI=YOUR_MONGODB_CONNECTION_STRING
```

Replace the placeholder with your own MongoDB Atlas connection string. Never upload your actual `.env` file to GitHub.

### 5. Start the Backend

From the backend folder:

```bash
npm run dev
```

### 6. Start the Frontend

Open another terminal in the main project folder:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

```text
http://localhost:5173/
```

## 🗄️ Database

CanteenGo uses MongoDB Atlas for storing application data.

**Collections:**
- `foods` – Stores food names, prices, categories, images and availability.
- `orders` – Stores student details, ordered items, quantities, pickup times, totals and order statuses.

## 🔄 Order Workflow

1. Student browses the menu.
2. Student adds food items to the cart.
3. Student selects a pickup time.
4. Student confirms the order.
5. Order details are saved in MongoDB.
6. Admin views and processes the order.
7. Admin updates the order status.
8. Student can view the updated order status.

## 🎯 Project Objective

To reduce manual ordering and waiting time in college canteens by providing a simple digital platform for food ordering, pickup scheduling and order management.

## 👩‍💻 Project Status

Developed as a Full Stack Development Internship Project.

---

**CanteenGo – Fresh Food • Easy Ordering • Better Experience** 🍴
