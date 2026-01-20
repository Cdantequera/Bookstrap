const express = require("express");
const router = express.Router();
const {verifyAuth, verifyAdmin} = require("../middlewares/auth");

const { createProduct, getAllProducts, updateProduct, deleteProduct, searchProduct, getProductById } = require("../controllers/product.controller");
const { validateProduct, validateMongoID, validateUpdateProduct } = require("../middlewares/validator");
const { uploadProductImages } = require("../config/multer");




//rutas publicas para todos los usuarios 
router.get (`/`, getAllProducts) 
router.get(`/search`,searchProduct) 
router.get(`/:id`, getProductById)

//rutas privadas para usuarios autenticados admin o super admin
router.post(`/`,
    verifyAuth,//middleware de autenticacion
    verifyAdmin,//middleware de autorizacion
    uploadProductImages,//multer
    validateProduct,//middleware de validacion
    createProduct)

router.put(`/:id`, 
    verifyAuth,
    verifyAdmin,
    validateMongoID,
    uploadProductImages,//multer
    validateUpdateProduct,
    updateProduct
) 
router.delete(`/:id`,
    verifyAuth,
    verifyAdmin,
    validateMongoID,
    deleteProduct
)


module.exports = router;