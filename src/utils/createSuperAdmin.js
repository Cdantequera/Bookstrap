const User = require("../models/User");

const createSuperAdmin = async () => {
    try {
        const superAdminEmail = process.env.ADMIN_EMAIL;
        //verificar siya existe el super admin
        const existingSuperAdmin = await User.findOne({ email: superAdminEmail });
        if (existingSuperAdmin) {
            console.log("Super admin ya existe");
            return;
        }
        //crear el super admin
        const superAdmin = new User({
            name: process.env.ADMIN_NAME,
            surname: process.env.ADMIN_SURNAME,
            email: superAdminEmail,
            password: process.env.ADMIN_PASSWORD,
            role: "superadmin",
            verifiedEmail: true,
        });

        await superAdmin.save();
        console.log("Super admin creado exitosamente!!!");

    } catch (error) {
        console.error(`Error al crear el super Admin` , error.message);
    }
}


module.exports = createSuperAdmin;
