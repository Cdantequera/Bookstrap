const {body, param, validationResult} = require("express-validator");
const User = require("../models/User")
const ROLE_SUPER_ADMIN = "superadmin"; 
const { deleteOneFile } = require("../utils/filesCleanup");
const fs = require("fs");

//middlewares para manejar los errores de validacion
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        
        if (req.file) {
            deleteOneFile(req.file.path);
        }
        return res.status(400).json({
            ok: false,
            message: "Error de validacion",
            errors: errors.mapped()
        });
    }
    next();
};

const handleValidationErrorsWhitFiles = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        //si hay error y se subio archivo, necesito eliminarlo
        if (req.file) {
            deleteOneFile(req.file.path);
        }
        return res.status(400).json({
            ok: false,
            message: "Error de validacion",
            errors: errors.mapped()
        });
    }
    next();
};

//validaciones para el registro de usuarios

const validateRegister = [
    body("name")
        .notEmpty()
        .withMessage("El nombre es obligatorio")
        .isLength({ min: 3 })
        .withMessage("El nombre debe tener al menos 3 caracteres")
        .isString()
        .withMessage("El nombre debe ser un string")
        .trim(),
    body("surname")
        .notEmpty()
        .withMessage("El apellido es obligatorio")
        .isLength({ min: 3 })
        .withMessage("El apellido debe tener al menos 3 caracteres")
        .isString()
        .withMessage("El apellido debe ser un string")
        .trim(),
    body("email")
        .notEmpty()
        .withMessage("El email es obligatorio")
        .isEmail()
        .withMessage("El email debe ser valido")
        .normalizeEmail()
        .custom(async (email) => {
            const user = await User.findOne({ email });
            if (user) {
                throw new Error("El email ya esta en uso");
            }
        }),
    body("password")
        .notEmpty().withMessage("El password es obligatorio")
        .isLength({ min: 6 }).withMessage("El password debe tener al menos 6 caracteres"),
    handleValidationErrorsWhitFiles
]

const validateLogin = [
    body("email")
        .notEmpty()
        .withMessage("El email es requerido")
        .isEmail()
        .withMessage("El email debe ser valido")
        .normalizeEmail()
        .custom(async (email) => {
            const user = await User.findOne({ email });
            if (!user) {
                throw new Error("Credenciales invalidas");
            }
        }),

    body("password")
        .notEmpty().withMessage("El password es obligatorio")
        .isLength({ min: 6 }).withMessage("El password debe tener al menos 6 caracteres"),

    handleValidationErrors
];

//ValidateuserId
const validateUserId = [
    param("id")
    .isMongoId().withMessage("El id proporcionado no es valido")
    .custom(async(id) => {
        const user = await User.findById(id);
        if(!user){
            throw new Error("El usuario no existe");
        }
    }),
    handleValidationErrors
];


//ValidateUpdateRole
const validateUpdateRole = [
   param("id")
   .isMongoId().withMessage("El id proporcionado no es valido"),
   

    body("role")
    .notEmpty().withMessage("El rol es obligatorio")
    .isIn(["user", "admin", "superadmin"]).withMessage("El rol proporcionado no es valido"),

    handleValidationErrors
];

const validateSuperAdmin = [
    param("id")
    .isMongoId().withMessage("El id proporcionado no es valido")
    .custom(async(id) => {
        const user = await User.findById(id);
        if(user.role !== "superadmin"){
            throw new Error("El usuario no es superadmin");
        }
    }),

    handleValidationErrors
];

const validateVerifyEmail = [
    body("email")
    .isEmail().withMessage("Email invalido")
    .normalizeEmail()
    .custom(async (email) => {
            const user = await User.findOne({ email });
            if (!user) {
                throw new Error("Usuario no encontrado");
            }
            return true;
        }),
    body("code")
        .notEmpty().withMessage("El codigo es obligatorio")
        .isLength({ min: 6 }).withMessage("El codigo debe tener al menos 6 caracteres")
        .isNumeric().withMessage("El codigo debe ser un numero"),
    handleValidationErrors
];

const validateMongoID = [
    param("id")
    .isMongoId().withMessage("El id proporcionado no es valido"),
    handleValidationErrors
];


module.exports = {
    validateRegister,
    validateLogin,
    validateUserId,
    validateUpdateRole,
    validateSuperAdmin,
    validateVerifyEmail,
    validateMongoID
};