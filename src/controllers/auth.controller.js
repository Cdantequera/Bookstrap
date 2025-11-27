const fs = require("fs");
const path = require('path');
const crypto = require("crypto");

const filePath = path.resolve(__dirname, "../data/user.json");

function readData() {
  try {
    // Intentamos leer el archivo
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    // Si el archivo no existe o está vacío, devolvemos un array vacío para que no falle
    console.log("No se pudo leer el archivo o está vacío, iniciando array nuevo.");
    return [];
  }
}

function writeData(data) {
  // Aquí usamos null, 2 para que el JSON se guarde ordenado y sea legible
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

const getAllUsers = (req, res) => {
  try {
    const users = readData();
    if (users.length === 0){
      return res.status(404).json({
        ok: false,
        msj: "No se encontraron usuarios"
      });
    }
    return res.status(200).json({
      ok: true,
      msj: "Lista de usuarios obtenida exitosamente",
      data:{
        length: users.length,
        users
      },
      
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      ok: false,
      msj: "Error al obtener los usuarios"
    });
  }
}

const register = (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        ok: false,
        msj: "Email y contraseña son obligatorios"
      });
    }

    const users = readData();
    const userExists = users.find(user => user.email === email);

    if (userExists) {
      return res.status(409).json({
        ok: false,
        msj: "El usuario ya existe"
      });
    }

    const newUser = {
      id: crypto.randomUUID(),
      email,
      password
    };

    users.push(newUser);
    writeData(users);

    return res.status(201).json({
      ok: true,
      msj: "Registro exitoso",
      user: {
        id: newUser.id,
        email: newUser.email
      }
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      ok: false,
      msj: "Error al registrar el usuario"
    });
  }
}; 

const login = (req, res) => {
  try {
    const { email, password } = req.body;

    // Validación básica de entrada
    if (!email || !password) {
      return res.status(400).json({
        ok: false,
        message: "Email y contraseña son obligatorios"
      });
    }

    // Leemos los usuarios
    const users = readData();
    const user = users.find(
      (u => u.email === email && u.password === password)
    );

    if (!user) {
      return res.status(401).json({
        ok: false,
        message: "Email o contraseña incorrectos"
      });
    }

    return res.status(200).json({
      ok: true,
      msj: "Login exitoso",
      user: {
        id: user.id,
        email: user.email
      }
    });

  } catch (error) {
    console.error("Error en login:", error);
    return res.status(500).json({
      ok: false,
      message: "Hubo un error en el servidor, intente más tarde"
    });
  }
};

const deleteUser = (req, res) => {
  try {
    const {id} = req.params; //capturamos el id que viaja en el parametro de la ruta 
    const users = readData();
    const exist = users.find((u) => u.id === id);


    if (!exist) {
      return res.status(404).json({
        ok: false,
        message: "El usuario no existe"
      });
    }

    const filteredUsers = users.filter((u) => u.id !== id);
    
    writeData(filteredUsers);


    return res.status(200).json({
      ok: true,
      message: "Usuario eliminado exitosamente",
      deletedUser: {
        id: exist.id,
        email: exist.email
      }
    });


  } catch (error) {
    console.log(error);
    return res.status(500).json({
      ok: false,
      msj: "Error al eliminar el usuario"
    });
  }
};





module.exports = {
  register,
  login,
  getAllUsers,
  deleteUser 
};