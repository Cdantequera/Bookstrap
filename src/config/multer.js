const multer = require("multer");
const path = require("path");
const fs = require("fs");


//configuracion de alamcenamiento para las fotos de perfil
const profileStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path.join(__dirname, "../../uploads/profiles");
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },

    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + "-profile-" + crypto.randomUUID() + path.extname(file.originalname);
        cb(null, uniqueSuffix);
    }
});


//configuracion de alamcenamiento de las imagenes de los productos
const productStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path.join(__dirname, "../../uploads/products");
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },

    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + "-product-" + crypto.randomUUID() + path.extname(file.originalname);
        cb(null, uniqueSuffix);
    }
});

//filtros de archivos
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
        cb(null, true);
    } else {
        cb(new Error("solo se perimiten imagenes tipo jpeg, jpg, png, webp"));
    }
};

//configuracion para foto de perfil (1 archivo, de max 2Mb)
const uploadProfile = multer({
    storage: profileStorage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 2 * 1024 * 1024 //2MB
    }
}).single("profilePic");


//configuracion par ala subida de las imagene de los libro (1-3 maximo max de 2mb)
const uploadProductImages = multer({
    storage: productStorage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 2 * 1024 * 1024 //2MB
    }
}).array("productImages", 3); //array me permite subir hasta 3 archivos



//esportar la funcion
module.exports = { uploadProfile, uploadProductImages }