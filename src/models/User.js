//Este va a ser el modelo de usuarios.
//Paso 1
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

//Paso 2 - vamos a crear el schema
const userSchema = new mongoose.Schema({
    // --- PRIMER OBJETO: Definición de campos ---
    name: {
        type: String,
        required: true
    },
    surname: {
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
    },
    verifiedEmail: {
        type: Boolean,
        default: false
    },
    verificationCode: {
        type: String,
        default: null
    },
    codeExpiration: {
        type: Date,
        default: null
    }
}, { 

    timestamps: true 
});

//hash de la password antes de guardar el usuario
userSchema.pre("save", async function(){
    if(!this.isModified("password")){
        return;
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
}); 

//metodo para comparar contraseñas
userSchema.methods.comparePassword = async function(userPassword){
    return await bcrypt.compare(userPassword, this.password);
}

// Metodo para  generar codigo de verificacion (mail)
userSchema.methods.generateVerificationCode = function(){
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    this.verificationCode = code;
    this.codeExpiration = Date.now() + 15 * 60 * 1000;
    return code;
}



//paso 3 - exportar el modelo
module.exports = mongoose.model("User", userSchema);