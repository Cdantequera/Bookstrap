const express = require("express");
const router = express.Router();

// GET: Ver perfil del usuario
router.get("/profile", (req, res) => {
    return res.send("Aquí se verá el perfil del usuario");
});

// PUT: Actualizar datos del usuario
router.put("/update", (req, res) => {
    return res.send("Aquí se actualizarán los datos del usuario");
});

module.exports = router;