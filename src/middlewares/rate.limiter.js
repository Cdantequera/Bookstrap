const rateLimit = require("express-rate-limit");

//lomitador Global
const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100, // Limita cada IP a 2 peticiones por ventana (windowMs)
    message:{
        success: false,
        message: "Demasiadas peticiones desde esta IP ❌, por favor intenta de nuevo en 15 minutos⏰"
    }, 
    standardHeaders: true,// retornar info del limite en los headers "RateLimit-*"
    legacyHeaders: false,//desactivar los headaer "X-RateLimit-*"
    
});

//limitador para el auth
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 2, // Limita cada IP a 2 peticiones por ventana (windowMs)
    message:{
        success: false,
        message: "Demasiadas intentos de acceso, por favor intenta de nuevo en 15 minutos⏰"
    }, 
    standardHeaders: true,// retornar info del limite en los headers "RateLimit-*"
    legacyHeaders: false,//desactivar los headaer "X-RateLimit-*"
    
});

module.exports = {
    globalLimiter, 
    authLimiter
};


