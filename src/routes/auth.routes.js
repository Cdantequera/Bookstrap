const express = require("express");
const { register, login, getAllUsers, deleteUser, changeUserRole, verifyEmail } = require("../controllers/auth.controller");
const { 
    validateRegister, 
    validateLogin, 
    validateUserId, 
    validateUpdateRole, 
    validateSuperAdmin,
    validateVerifyEmail 
} = require("../middlewares/validator"); 
const { uploadProfile } = require("../config/multer");

const router = express.Router();

router.post("/register", uploadProfile, validateRegister, register);
router.post("/verify", validateVerifyEmail, verifyEmail);
router.post("/login", validateLogin, login);
router.get("/users", getAllUsers);
router.delete("/users/:id", validateUserId, deleteUser);
router.patch("/users/:id", validateSuperAdmin, validateUserId, validateUpdateRole, changeUserRole);

module.exports = router;