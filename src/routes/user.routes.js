const express = require("express");
const router = express.Router();
const { getAllUsers, updateUserRole, deleteUser, getUserById } = require("../controllers/user.controller");
const { verifyAuth } = require("../middlewares/auth");
const { verifyAdmin } = require("../middlewares/auth");
const { validateMongoID, validateUpdateRole, validateUserId } = require("../middlewares/validator");

//Todas las rutas requieren autenticacion y permiso de admin
router.use(verifyAuth, verifyAdmin
); // yo le indico al entutador que por defecto use mi middleware de autenticacion y verificacion de admin

//rutas privadas para administracion de usuarios
router.get("/", getAllUsers);
router.put("/:id/role", validateMongoID, validateUpdateRole, updateUserRole);

router.get("/:id",validateUserId, getUserById);

router.delete("/:id", validateMongoID, deleteUser);

module.exports = router;