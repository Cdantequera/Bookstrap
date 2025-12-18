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
        const uniqueSuffix = Date.now() + "- profile -" + crypto.randomUUID() + path.extname(file.originalname);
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

//esportar la funcion
module.exports = { uploadProfile }