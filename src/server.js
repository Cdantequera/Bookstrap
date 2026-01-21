const express = require("express");
require("dotenv").config();
const morgan = require("morgan");
const path = require("path"); 
const cookieParser = require("cookie-parser");

// --- IMPORTAMOS LAS RUTAS ---
const productRoutes = require("./routes/product.routes");
const authRoutes = require("./routes/auth.routes");       
const userRoutes = require("./routes/user.routes");       
const cartRoutes = require("./routes/cart.routes");       
const favoritesRoutes = require("./routes/favorites.routes"); 
const connectDB = require("./config/database");
const errorHandler = require("./middlewares/errorHandler");
const app = express();
const createSuperAdmin = require("./utils/createSuperAdmin");
const { globalLimiter, authLimiter } = require("./middlewares/rate.limiter");

// --- CONEXION A LA BASE DE DATOS ---
connectDB();

// --- CREAR SUPER ADMIN ---
createSuperAdmin();

// MIDDLEWARES
app.use(morgan("dev"));
app.use(globalLimiter);
app.use(express.json());
app.use(cookieParser());

// Servir archivos estáticos
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// --- ENDPOINTS ---
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/auth", authRoutes);           
app.use("/api/v1/users", userRoutes);          
app.use("/api/v1/cart", cartRoutes);           
app.use("/api/v1/favorites", favoritesRoutes); 

//middleware para manejar errores
app.use(errorHandler);




//puerto
const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`servidor corriendo en http://localhost:${port}`);
});