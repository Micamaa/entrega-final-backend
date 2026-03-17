import { Router } from "express";
import Product from "../models/product.model.js";
import Cart from "../models/cart.model.js";

const router = Router();


router.get("/products", async (req, res) => {
    try {
        const { page = 1, limit = 10, sort, query } = req.query;
        
        let filter = {};
        if (query) {
            filter = { category: { $regex: query, $options: "i" } };
        }

        let options = {
            page: parseInt(page),
            limit: parseInt(limit),
            lean: true
        };

        if (sort) {
            options.sort = { price: sort === "asc" ? 1 : -1 };
        }

        const result = await Product.paginate(filter, options);
        
        res.render("products", {
            products: result.docs,
            hasPrevPage: result.hasPrevPage,
            hasNextPage: result.hasNextPage,
            prevPage: result.prevPage,
            nextPage: result.nextPage,
            currentPage: result.page,
            sort,
            query 
        });
    } catch (error) {
        console.error("Error en vista productos:", error);
        res.status(500).send("Error al cargar los productos");
    }
});


router.get("/products/:pid", async (req, res) => {
    try {
        const product = await Product.findById(req.params.pid).lean();
        if (!product) return res.status(404).send("Producto no encontrado");
        res.render("productDetail", { product });
    } catch (error) {
        res.status(500).send("Error al cargar el detalle");
    }
});


router.get("/carts/:cid", async (req, res) => {
    try {
        
        const cartData = await Cart.findById(req.params.cid).populate("products.product").lean();
        
        if (!cartData) {
            return res.status(404).send("Carrito no encontrado");
        }

       
        const cart = JSON.parse(JSON.stringify(cartData));

        console.log("Productos en el carrito:", cart.products); 
        res.render("cart", { cart }); 
    } catch (error) {
        console.error(error);
        res.status(500).send("Error al cargar el carrito");
    }
});

export default router;