const fs = require("fs");
const path = require("path");

//funcion para eliminar archivos

const deleteOneFile = (filePath) => {
    try {
        if(fs.existsSync(filePath)){
            fs.unlinkSync(filePath);
            console.log(`Archivo ${filePath} eliminado exitosamente`);
        }
    } catch (error) {
        console.error(`Error al eliminar el archivo ${filePath} : ${error.message}`);
    }
};


//Funcion para eliminar archivos subidos por multer (req.file  o req.files)
const cleanUploadsFiles = (req) => {
    if(req.files){
        deleteOneFile(req.file.path);
    }
    if(req.file && Array.isArray(req.file)){
        req.files.forEach(file => deleteOneFile(file.path));
    }
}


module.exports = {
    deleteOneFile,
    cleanUploadsFiles
};
