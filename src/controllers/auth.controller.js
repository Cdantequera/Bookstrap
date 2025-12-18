const User = require("../models/User");

const getAllUsers = async (req, res) => {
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
    console.log(error);
    return res.status(500).json({
      ok: false,
      message: error.message
    });
  }
}

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const newUser = await User.create({
        name,
        email,
        password, 
        profilePic: req.file ? req.file.filename : null
    });

    return res.status(201).json({
        ok: true,
        message: "Usuario registrado con éxito",
        user:{
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          photo: newUser.profilePic
        }
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      ok: false,
      message: error.message
    });
  }
}


const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    return res.status(200).json({
        ok: true,
        message: "Login funcionando (falta lógica de JWT)"
    });
  } catch (error) {
    return res.status(500).json({ ok: false, message: error.message });
  }
}

const deleteUser = async (req, res) => {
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
    console.log(error);
    return res.status(500).json({ ok: false, message: error.message });
  }
}

const changeUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const updatedUser = await User.findByIdAndUpdate(id, { role }, { new: true }).select("-password");

    return res.status(200).json({
      ok: true,
      data: updatedUser
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({ ok: false, message: error.message });
  }
}


module.exports = {
    getAllUsers,
    register,
    login,
    deleteUser,
    changeUserRole
};