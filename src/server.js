const express = require("express");
require("dotenv").config();
const morgan = require("morgan");


// --- IMPORTAMOS LAS RUTAS ---
const productRoutes = require("./routes/product.routes");
const authRoutes = require("./routes/auth.routes");       
const userRoutes = require("./routes/user.routes");       
const cartRoutes = require("./routes/cart.routes");       
const favoritesRoutes = require("./routes/favorites.routes"); 

const app = express();

// MIDDLEWARES
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));// para que express pueda leer los datos de formularios

// --- ENDPOINTS  ---
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/auth", authRoutes);           
app.use("/api/v1/users", userRoutes);          
app.use("/api/v1/cart", cartRoutes);           
app.use("/api/v1/favorites", favoritesRoutes); 

// PUERTO
const port = process.env.PORT || 3000;

app.listen(port, () => {
    console.log(`servidor corriendo en http://localhost:${port}`);
});