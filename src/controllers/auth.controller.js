const User = require("../models/User");
const fs = require("fs").promises; 
const { sendVerificationEmail } = require("../utils/emailService"); 
const jwt = require("jsonwebtoken");
const { deleteOneFile } = require("../utils/filesCleanup");

//funcion auxiliar para poder generar el token
const generateToken = (id) => {
  return jwt.sign({id}, process.env.JWT_SECRET, 
    { expiresIn: "1h" });
};

/* const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("-password");
    if (users.length === 0) {
      return res.status(404).json({
        ok: false,
        message: "No se encontraron usuarios"
      });
    }
    return res.status(200).json({
      ok: true,
      message: "Usuarios encontrados exitosamente",
      data: {
        length: users.length,
        users
      }
    }); 
  } catch (error) {
    next(error);
  }
} */

const register = async (req, res, next) => {
  try {
    const { name, email, password, surname } = req.body;

    // 1. Preparamos los datos del usuario
    const userData = {
        name,
        email,
        password,
        surname
        // No agregamos profilePic aquí todavía para evitar que sea null
    };

    // Si existe el archivo, entonces sí agregamos la propiedad
    if (req.file) {
        userData.profilePic = req.file.filename;
    }
    // Si NO existe req.file, no agregamos la propiedad y Mongoose usará el 'default' definido en tu Schema.

    const newUser = await User.create(userData);

    // 2. Generar código y guardar
    const code = newUser.generateVerificationCode();
    await newUser.save();

    // 3. Intentar enviar el email
    try {
      await sendVerificationEmail(email, name, code);
      
      return res.status(201).json({
        ok: true,
        message: "Usuario registrado con éxito. Por favor verifica tu email.",
        user:{
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          photo: newUser.profilePic
        }
      });

    } catch (emailError) {
      // SI EL EMAIL FALLA:
      
      // A. Borramos el usuario de la DB
      await User.findByIdAndDelete(newUser._id);
      
      // B. Borramos la imagen subida (si existe)
      if(req.file){
        await fs.unlink(req.file.path).catch(err => console.error("Error borrando archivo:", err)); 
      }

      // C. Devolvemos el error
      return res.status(500).json({
        ok: false,
        message: "Error al enviar el email de verificación. El usuario no fue creado. Verifica que el email sea real.",
        error: emailError.message
      });
    }

  } catch (error) {
    // Si falla algo ANTES de enviar el email
    if(req.file){
        await fs.unlink(req.file.path).catch(err => console.error("Error borrando archivo:", err));
    }
    next(error);
  }
}

const verifyEmail = async (req, res, next) => {
  try {
    const { email, code } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Usuario no encontrado"
      });
    }
    if (user.verifiedEmail) {
      return res.status(400).json({
        success: false,
        message: "Usuario ya verificado"
      });
    }

    //verificar el codigo y su expiracion
    if (user.verificationCode !== code) {
      return res.status(400).json({
        success: false,
        message: "Código de verificación incorrecto"
      });
    }
 
    if (new Date() > user.codeExpiration) {
      return res.status(400).json({
        success: false,
        message: "Código de verificación expiro"
      });
    }
    //marcar el email como verificado
    user.verifiedEmail = true;
    user.verificationCode = null;
    user.codeExpiration = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Email verificado exitosamente. Ahora podes iniciar sesión",
    });
    

 } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    // Aquí deberías implementar la lógica real de login con JWT
    const { email, password } = req.body;

    const user = await User.findOne({email});

// verificar la password
    const validPassword = await user.comparePassword(password);
    if (!validPassword) {
      return res.status(401).json({
        ok: false,
        message: "Contraseña incorrecta ✖️"
      });
    }

    //veirificar que el usuario este verificado 

    if (!user.verifiedEmail) {
      return res.status(403).json({
        ok: false,
        message: "Debes verificar tu email para iniciar sesión 💻"
      });
    }

    //generar el token 
    const token = generateToken(user._id);

    //enviar/responder una cookie con el token 
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      maxAge: 60 * 60 * 1000 // 1 hora
    });
    
    return res.status(200).json({
        ok: true,
        message: "Login Exitoso",
        token,
        data:{
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
        }
    });


  } catch (error) {
    next(error);
  }
}

const logout = async (req, res, next) => {
  try {
    res.clearCookie("token");
    return res.status(200).json({
      ok: true,
      message: "Logout exitoso"
    });
  } catch (error) {
    next(error);
  }
}

const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("-password -verificationCode -codeExpiration");
    return res.status(200).json({
      ok: true,
      message: "Perfil obtenido exitosamente",
      data: user
    });
  } catch (error) {
    next(error);
  }
}

const updateProfilePhoto = async (req, res, next) => {
  try {

    //validamso que el usuario suba una foto
    if (!req.file) {
      return res.status(400).json({
        ok: false,
        message: "No se subio una imagen"
      });
    }
    //actualizamos la foto del usuario
    const user = await User.findById(req.user.id).select("-password -verificationCode -codeExpiration");
    //eliminar la foto anterior si existe 
    if (user.profilePic) {
      const path = require("path");
      const previusPhoto = path.join(__dirname, "../../uploads/profiles", user.profilePic);
      deleteOneFile (previusPhoto);
    }
    //actualizamos con  la nueva foto 
    user.profilePic = req.file.filename;
    await user.save();
    //enviamos la respuesta
    return res.status(201).json({
      ok: true,
      message: "Perfil actualizado exitosamente",
      data: user.profilePic
    });
  } catch (error) {
    next(error);
  }
}

/* const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndDelete(id);
    
    if (!user) {
      return res.status(404).json({ ok: false, message: "Usuario no encontrado" });
    }

    return res.status(200).json({
      ok: true,
      message: "Usuario eliminado exitosamente",
      data: user 
    });

  } catch (error) {
    next(error);
  }
}

const changeUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const updatedUser = await User.findByIdAndUpdate(id, { role }, { new: true }).select("-password");

    return res.status(200).json({
      ok: true,
      data: updatedUser
    });

  } catch (error) {
    next(error);
  }
} */

module.exports = {
    /* getAllUsers, */
    register,
    login,
    logout,
    verifyEmail,
    getUserProfile,
    updateProfilePhoto
};