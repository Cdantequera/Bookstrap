const express = require("express");
const { register, login,  verifyEmail, logout, getUserProfile, updateProfilePhoto } = require("../controllers/auth.controller");
const {
    validateRegister, 
    validateLogin, 
    validateVerifyEmail, 
    
    

} = require("../middlewares/validator"); 
const { uploadProfile } = require("../config/multer");
const { verifyAuth } = require("../middlewares/auth");
const { authLimiter } = require("../middlewares/rate.limiter");

const router = express.Router();
//Endpoint publicos
router.post("/register",authLimiter, uploadProfile, validateRegister, register);
router.post("/verify",authLimiter, validateVerifyEmail, verifyEmail);
router.post("/login",authLimiter, validateLogin, login);

//Endpoint privados

router.post ("/logout", verifyAuth, logout);
router.get("/profile", verifyAuth, getUserProfile);
router.put("/profile/photo", verifyAuth, uploadProfile, updateProfilePhoto);

/* router.get("/users", getAllUsers); */
/* router.delete("/users/:id", validateUserId, deleteUser);
router.patch("/users/:id", validateSuperAdmin, validateUserId, validateUpdateRole, changeUserRole); */

module.exports = router;