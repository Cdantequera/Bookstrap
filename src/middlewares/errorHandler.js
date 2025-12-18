const { cleanUploadsFiles } = require("../utils/filesCleanup");

//Middleware para manejar errores
    const errorHandler = (err, req, res, next) => {
        console.error("Error:", err);
        
        //limpiar archivos subidos si hay error
        cleanUploadsFiles(req);
        //error de validacion de mongoose
        if(err.name === "ValidationError"){
            const errors = Object.values(err.errors).map(error => error.message);
            return res.status(400).json({
                success: false,
                message: `Error de validacion`,
                errors
            });
        }

        //error personalizado de multer (tipo de archivo)
        if (err.message && err.message.includes("Solo se permiten imagenes")){
            return res.status(400).json({
                ok: false,
                message: err.message,
            });
        }

        //error personalizado de multer (tamaño de archivo)
        if (err.message === `MulterError`){
            if(err.code === "LIMIT_FILE_SIZE"){
                return res.status(400).json({
                    ok: false,
                    message: "El archivo es demasiado grande",
                });
            }
            //Que pasa si hay un error en el cual se subieron mas archivos de los permitidos
        }

         //error generico
         res.status(err.statusCode || 500).json({
            ok: false,
            message: err.message || "Error interno del servidor"
         })

    };

    module.exports = errorHandler;