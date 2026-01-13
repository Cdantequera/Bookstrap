const User = require("../models/User");
const { deleteOneFile } = require("../utils/filesCleanup");

// ---  OBTENER UN USUARIO POR ID ---
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
    .select("-password --verificationCode --codeExpiration");

    if (!user) {
      return res.status(404).json({ ok: false, message: "Usuario no encontrado" });
    }

    return res.status(200).json({
      ok: true,
      message: "Usuario obtenido exitosamente",
      data: user
    });

  } catch (error) {
    next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("-password");
    return res.status(200).json({
      ok: true,
      data: users
    });
  } catch (error) {
    next(error);
  }
}

const updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    // Actualizamos el rol
    const updatedUser = await User.findByIdAndUpdate(id, { role }, { new: true }).select("-password");

    if (!updatedUser) return res.status(404).json({ok: false, message: "Usuario no encontrado"});

    return res.status(200).json({
      ok: true,
      data: updatedUser
    });

  } catch (error) {
    next(error);
  }
} 

// --- 2. ELIMINAR USUARIO CON PROTECCIÓN Y LIMPIEZA ---
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // PASO 1: Buscamos al usuario primero (sin borrarlo aún)
    const user = await User.findById(id);
    
    if (!user) {
      return res.status(404).json({ ok: false, message: "Usuario no encontrado" });
    }

    // PASO 2: Protección del Superadmin
    // Si el rol es superadmin, detenemos todo y devolvemos error 403 (Prohibido)
    if (user.role === 'superadmin') {
      return res.status(403).json({ 
        ok: false, 
        message: "No tienes permisos para eliminar al Super Admin." 
      });
    }

    // PASO 3: Eliminar foto del disco
    // Verificamos si el usuario tiene una imagen guardada y usamos tu utilidad
    
    if (user.profilePic) { 
      deleteOneFile(user.profilePic);
    }

    // PASO 4: Ahora eliminamos de la base de datos
    await User.findByIdAndDelete(id); 

    return res.status(200).json({
      ok: true,
      message: "Usuario eliminado y archivos limpiados exitosamente",
      data: user 
    });

  } catch (error) {
    next(error);
  }
}



module.exports = {
  deleteUser,
  updateUserRole,
  getAllUsers,
  getUserById 
}