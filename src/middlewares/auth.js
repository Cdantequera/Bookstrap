const jwt = require("jsonwebtoken");
const User = require("../models/User");

//Verificar si el usuario esta autenticado
const verifyAuth = async (req, res, next) => {
    try {
        //capturamos el token
        const token = req.cookies.token;
        //Validamos que venga el token 
        if (!token) {
            return res.status(401).json({
                ok: false,
                message: "No autorizado. Token no encontrado"
            });
        }
        //decodificamos 
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id). select("-password");

        //Validamos que el usuario exista

        if (!user) {
            return res.status(401).json({
                ok: false,
                message: "Usuario no encontrado"
            });
        }

        //guardar la info del usuario en req.user
        req.user = user;  //seteo en el objeto req la info del usuario autenticado

        next();

    } catch (error) {
        console.log(error);
        return res.status(401).json({
            ok: false,
            message: "Token invalido o expirado"
        });
    }
}

//verificar si el usuario es admin o super admin

const verifyAdmin = (req, res, next) => {
    if(req.user.role !== process.env.ADMIN_ROLE && req.user.role !== process.env.SUPER_ADMIN_ROLE) {
        return res.status(403).json({
            ok: false,
            message: "Acesso denegado. Se requiere ser admin o superadmin"
        });
    }
    next();
}

//Verificar si el usuario es un super admin
const verifySuperAdmin = (req, res, next) => {
    if(req.user.role !== process.env.SUPER_ADMIN_ROLE) {
        return res.status(403).json({
            ok: false,
            message: "Acesso denegado⛔. Se requiere ser super administrador"
        });
    }
    next();
}

module.exports = {
    verifyAuth,
    verifyAdmin,
    verifySuperAdmin
};

