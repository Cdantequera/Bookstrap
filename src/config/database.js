//connexion a la base de datos 
//paso 1: importar mongoose
const mongoose = require("mongoose");

//paso 2 crear una funcion que hace la conexion

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("🌎 Conectado a MongoDB exitosamente");
    } catch (error) {
        console.error("✖️Error al conectar a MongoDB", error.message);
        process.exit(1);
    }
};

//paso 3 exportar la funcion
module.exports = connectDB;