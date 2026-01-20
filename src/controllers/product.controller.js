const Product = require("../models/Product");
const { deleteFiles, cleanUploadsFiles, getCompleteRoute} = require("../utils/filesCleanup")

//obtener los productos 

const getAllProducts = async (req, res, next) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });//traemos los productos ordenados por los mas nuevos a los mas viejos

        if (!products || products.length === 0) {
            return res.status(404).json({
                ok: false,
                message: "No se encontraron libros en stock "
            });
        }
        return res.status(200).json({
            ok: true,
            message: "Libros encontrados exitosamente",
            data: products
        });
    } catch (error) {
        next(error);
    }
}
// buscar un producto 
const searchProduct = async (req, res, next) => {
    try {
        //capturar los parametros de busqueda de la query
        const {genre, author, title} = req.query;
        //incializar variable para filtros
        let filter ={}; //por que mongoose espera un objeto en los filtros
        //añadir filtros al objeto pero de manera condicional 
        if (genre) {
            filter.genre = { $regex: genre, $options: "i" };
        };
        if (author) {
            filter.author = { $regex: author, $options: "i" };
        };
        if (title) {
            filter.title = { $regex: title, $options: "i" };
        };
        //aplico los filtros directamente en el metodo find de mongoose
        const products = await Product.find(filter).sort({ createdAt: -1 });
        //si no encontro productos doy una respuesta
        if (!products || products.length === 0) {
            return res.status(404).json({
                ok: false,
                message: "No se encontraron libros"
            });
        }
        //respuesta al cliente con mensaje del exito 
        return res.status(200).json({
            ok: true,
            message: "Libros encontrados exitosamente",
            length: products.length,
            data: products
        });
    } catch (error) {
        next(error);
    }
}


//obtener un producto por si id

const getProductById = async (req, res, next) => {
    try {
        //buscar el producto en mongoose
        const product = await Product.findById(req.params.id);
        //verificar que el producto exista 
        if (!product) {
            return res.status(404).json({
                ok: false,
                message: "Producto no encontrado"
            });
        }
        //respuesta al cliente con mensaje del exito 
        return res.status(200).json({
            ok: true,
            message: "Producto encontrado exitosamente",
            data: product   
        });
    } catch (error) {
        next(error);
    }
}

const createProduct = async (req, res, next) => {
    try {
        //capturo la info
        const {title, author, price, description, genre, publisher, stock} = req.body;
        //veirificar que hayan subidoo img
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                ok: false,
                message: "Debe subir al menos una imagen"
            });
        }

        //verificar que se exceda el limite de 3 imagnes 
        if (req.files.length > 3) {
            return res.status(400).json({
                ok: false,
                message: "Se excedio el limite de 3 imagenes"
            });
        }

        //mapear el array de imagenes para darle un formato que sea mas comodo de guardar en mongo
        const images = req.files.map(file => file.filename);

        const newProduct = new product({
            title,
            author,
            price,
            description,
            genre,
            publisher,
            stock,
            images
        });

        //guarddar en mongo 
        await newProduct.save();

        //respuesta al cliente con mensaje del exito 
        res.status(201).json({
            ok: true,
            message: "Producto creado exitosamente",
            product: newProduct
        });


    } catch (error) {
        next(error);
    }
}

//actualizar productos (solo admin o super admin )

const updateProduct = async (req, res, next) => {
    try {
        //capturamos la info necesaria
        const {id} = req.params;//id del libro a actualizar 
        const {title, author, price, description, genre, publisher, stock} = req.body;//info del libro a actualizar

        //buscar el producto por su id

        const productToUpdate = await product.findById(id);

        //verificar que el producto exista 
        if (!productToUpdate) {
            cleanUploadsFiles(req);
            return res.status(404).json({
                ok: false,
                message: "Producto no encontrado"
            });
        }
        //actualizamos la info del producto 
        if (title) productToUpdate.title = title;
        if (author) productToUpdate.author = author;
        if (price !== undefined) productToUpdate.price = price;
        if (description) productToUpdate.description = description;
        if (genre) productToUpdate.genre = genre;
        if (publisher) productToUpdate.publisher = publisher;
        if (stock !== undefined) productToUpdate.stock = stock;

        //actualizamos las imagenes si el usuario subio nuevas imagenes 
        if (req.files && req.files.length > 0) {
            //verificar que no se exceda el limite de 3 imagenes 
            if (req.files.length > 3) {
                cleanUploadsFiles(req);
                return res.status(400).json({
                    ok: false,
                    message: "maximo 3 imagenes por producto"
                });
            }
            //Buscamos las rutas de las imagenes y la guardamos en una variable  
            const oldImages = productToUpdate.images.map(img => 
                getCompleteRoute(img, "products")
            );
            //eliminamos las imagenes anteriores usando las rutas queguaramos antes
            deleteFiles(oldImages);

            //asignar las imagenes nuevas
            productToUpdate.images = req.files.map(file => file.filename);
            
        }

        //guardamos los cambios en la base de datos 
        await productToUpdate.save();

        //respuesta al cliente con mensaje del exito 
        res.status(200).json({
            ok: true,
            message: "Producto actualizado exitosamente",
            data: productToUpdate
        });
    } catch (error) {
        cleanUploadsFiles(req);
        next(error);
    }
} 

//eliminar un producto 
const deleteProduct = async (req, res, next) => {
    try {
        //capturar el id del prodcuto 
        const {id} = req.params;
        //buscamos el producto en Mongo
        const product = await Product.findById(id);
        //validamos que exista
        if (!product) {
            return res.status(404).json({
                ok: false,
                message: "Producto no encontrado"
            });
        }
        //ubicar las rutas de todas las imagenes del producto 
        const imagesRoutes = product.images.map(img => 
            getCompleteRoute(img, "products")
        );
        //eliminamos las imagenes del producto 
        deleteFiles(imagesRoutes);
        //eliminar el producto 
        await Product.findByIdAndDelete(id);
        
        res.status(200).json({
            ok: true,
            message: "Producto eliminado exitosamente"
        });

    

    } catch (error) {
        next(error);
    }
}
module.exports = { 
    createProduct, 
    getAllProducts,
    updateProduct,
    deleteProduct,
    searchProduct,
    getProductById
 };
