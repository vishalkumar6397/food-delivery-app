# 🍔 Food Delivery App

### Full-Stack Food Delivery Web Application

A modern and responsive food delivery platform built using React.js, Node.js, Express.js and MongoDB. Users can explore food items, browse categories, manage their shopping cart, place orders, and manage their personal profiles.

[![Live Demo](https://img.shields.io/badge/Live-Demo-orange?style=for-the-badge)](https://food-delivery-app-ten-lac.vercel.app/)

![React](https://img.shields.io/badge/React.js-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![JavaScript](https://img.shields.io/badge/JavaScript-323330?style=for-the-badge&logo=javascript&logoColor=F7DF1E)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose-880000?style=for-the-badge&logo=mongoose&logoColor=white)

---

# 📸 SCREENSHOTS

### 🏠 Home Page

![Home Page](screenshots/home.png)

### 🍕 Explore Food Menu

![Explore Menu](screenshots/food-menu.png)

### 🛠️ Admin Dashboard

![Admin Dashboard](screenshots/admin-panel.png)

### 🛒 Shopping Cart

![Shopping Cart](screenshots/cart.png)

### 📍 Delivery Information

![Delivery Information](screenshots/delivery-information.png)

### ✅ Order Successfully

![Order Success](screenshots/order-success.png)

### 🦶 Website Footer

![Footer](screenshots/footer.png)

---

# 📌 Overview

Food Delivery App is a full-stack web application designed to provide users with a convenient online food ordering experience.

Users can explore food items, browse different food categories, add products to their shopping cart, place orders, and manage their personal profiles and delivery information.

The project demonstrates practical full-stack development concepts, including:

- Component-based frontend development
- RESTful API development
- Backend and database integration
- User authentication
- Food image upload and management
- Shopping cart management
- Order processing
- User profile and address management
- Admin dashboard
- Cloud deployment

---

# ✨ Key Features

## 🔐 User Authentication
- User registration and login
- User account management
- Personalized user experience

## 🍕 Food Management
- Browse available food items
- Explore different food categories
- View food details and prices
- Admin food management
- Add and remove food items
- Upload food images

## 🛒 Shopping Cart
- Add food items to cart
- Remove food items
- Manage item quantities
- Automatic cart total calculation

## 👤 User Profile
- Upload profile picture
- View and edit personal information
- Update name, email and phone
- Manage saved addresses
- Add and manage delivery addresses

## 📦 Order Management
- Place food orders
- View previous orders
- Access order history
- View order details
- Delivery information management

## 🛠️ Admin Dashboard
- View dashboard statistics
- Manage food items
- Add new food products
- Upload food images
- View food listings
- Delete food items
- Manage orders

---

# 🧱 Tech Stack

## Frontend
- React.js
- JavaScript (ES6+)
- HTML5
- CSS3
- Vite
- React Context API

## Backend
- Node.js
- Express.js
- RESTful API
- Multer (File Upload)

## Database
- MongoDB Atlas
- Mongoose ODM

## Tools & Deployment
- Git & GitHub
- Postman (API Testing)
- Vercel (Frontend Hosting)
- Render (Backend Hosting)

---

# 🏗️ Architecture Overview

The application follows a client-server architecture where the React frontend communicates with the Express backend through REST APIs.

```text
              User / Browser
                     |
                     v
               React Frontend
                     |
                     v
                 REST APIs
                     |
                     v
             Node.js + Express
                     |
             +-------+-------+
             |               |
             v               v
          MongoDB         Multer
          Database      Image Upload
             |
             v
       User / Food / Order
             Data
```

### Production Architecture

```text
           User / Browser
                  |
                  v
            Vercel Hosting
           (React Frontend)
                  |
                  v
            Render Hosting
          (Express Backend)
                  |
                  v
            MongoDB Atlas
              Database
```

---

# 📂 Project Structure

```text
food-delivery-app/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── middleware/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── Components/
│   │   ├── pages/
│   │   ├── context/
│   │   └── assets/
│   └── package.json
│
├── screenshots/
│   ├── home.png
│   ├── food-menu.png
│   ├── admin-panel.png
│   ├── cart.png
│   ├── delivery-information.png
│   ├── order-success.png
│   └── footer.png
│
├── .gitignore
└── README.md
```

---

# 🚀 Local Development

## 1️⃣ Clone Repository

```bash
git clone https://github.com/vishalkumar6397/food-delivery-app.git

cd food-delivery-app
```

## 2️⃣ Backend Setup

Navigate to the backend directory:

```bash
cd backend

npm install
```

Create a `.env` file inside the backend folder and configure the required environment variables.

```env
PORT=4000
MONGODB_URI=your_mongodb_connection_string
```

Start the backend server:

```bash
npm run server
```

Backend URL:

```text
http://localhost:4000
```

## 3️⃣ Frontend Setup

Open a new terminal:

```bash
cd frontend

npm install

npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

# 🌍 Production Deployment

## Frontend – Vercel
- React + Vite production build
- Cloud-based frontend hosting
- Production API configuration

## Backend – Render
- Node.js and Express application
- REST API hosting
- MongoDB Atlas integration
- Environment-based configuration

## Database – MongoDB Atlas
- Cloud database hosting
- Food data storage
- User data storage
- Order data storage

---

# 🔌 API Integration

The application uses RESTful APIs for communication between the frontend and backend.

### Food APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/food/list` | Fetch food items |
| POST | `/api/food/add` | Add new food item |
| POST | `/api/food/remove` | Remove food item |

The application also integrates APIs for user management, cart operations and order processing.

---

# 🔒 Security & Configuration

- Environment-based configuration
- MongoDB connection through environment variables
- Backend request validation
- CORS configuration
- Image upload validation
- Separation of frontend and backend

---

# 🌐 Live Demo

**Food Delivery App:**

https://food-delivery-app-ten-lac.vercel.app/

**GitHub Repository:**

https://github.com/vishalkumar6397/food-delivery-app

---

# 👨‍💻 Author & Contact

**Vishal Kumar**

Full-Stack Developer

- GitHub: https://github.com/vishalkumar6397

---

# ⭐ Support

If you find this project useful:

- ⭐ Star this repository
- 🍴 Fork the repository
- 📚 Use it as a learning reference

Thank you for visiting! 🚀