//Este va a ser el modelo de usuarios.
//Paso 1
const mongoose = require("mongoose");

//Paso 2 - vamos a crear el schema
const userSchema = new mongoose.Schema({
    // --- PRIMER OBJETO: Definición de campos ---
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    profilePic: {
        type: String,
        default: "https://png.pngtree.com/png-clipart/20250108/original/pngtree-gold-user-circle-icon-profile-person-vector-png-image_18928697.png"
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ["user", "admin", "superadmin"],
        default: "user"
    }
}, { 

    timestamps: true 
});

//paso 3 - exportar el modelo
module.exports = mongoose.model("User", userSchema);