const express = require("express");
const router = express.Router();

// GET: Ver favoritos
router.get("/", (req, res) => {
    return res.send("Lista de productos favoritos");
});

// POST: Agregar a favoritos
router.post("/add", (req, res) => {
    return res.send("Producto agregado a favoritos");
});

module.exports = router;