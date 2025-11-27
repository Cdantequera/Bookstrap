const express = require("express");
const router = express.Router();

// GET: Ver el carrito
router.get("/", (req, res) => {
    return res.send("Aquí se verán los productos del carrito");
});

// POST: Agregar producto al carrito
router.post("/add", (req, res) => {
    return res.send("Producto agregado al carrito");
});

module.exports = router;