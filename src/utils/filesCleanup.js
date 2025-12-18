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

module.exports = {
    deleteOneFile
};
