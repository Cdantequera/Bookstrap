const express = require("express");
const { register, login, getAllUsers, deleteUser } = require("../controllers/auth.controller");
const router = express.Router();

router.post("/register",register);
router.post("/login",login);
router.get("/users", getAllUsers);
router.delete("/users/:id", deleteUser); //ruta parametrizada

module.exports = router;