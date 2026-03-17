import { Router } from "express";
import Cart from "../models/cart.model.js";
import Product from "../models/product.model.js"; 

const router = Router();


router.post("/", async (req, res) => {
    try {
        const newCart = await Cart.create({ products: [] });
        res.json({ status: "success", payload: newCart });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});


router.get("/:cid", async (req, res) => {
    try {
        const cart = await Cart.findById(req.params.cid).populate("products.product").lean();
        res.json({ status: "success", payload: cart });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});


router.post("/:cid/products/:pid", async (req, res) => {
    try {
        const { cid, pid } = req.params;
        const cart = await Cart.findById(cid);
        const product = await Product.findById(pid);

        if (!product) return res.status(404).json({ status: "error", message: "Producto no encontrado" });
        
        if (product.stock <= 0) {
            return res.status(400).json({ status: "error", message: "Sin stock disponible en Lo de Vivi" });
        }

        const productIndex = cart.products.findIndex(p => p.product.toString() === pid);

        if (productIndex !== -1) {
            cart.products[productIndex].quantity += 1;
        } else {
            cart.products.push({ product: pid, quantity: 1 });
        }

        
        product.stock -= 1;
        
        await product.save();
        await cart.save();
        
        res.json({ status: "success", message: "Producto agregado y stock actualizado" });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});


router.delete("/:cid/products/:pid", async (req, res) => {
    try {
        const cart = await Cart.findById(req.params.cid);
        cart.products = cart.products.filter(p => p.product.toString() !== req.params.pid);
        await cart.save();
        res.json({ status: "success", message: "Producto eliminado del carrito" });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});

router.put("/:cid/products/:pid", async (req, res) => {
    try {
        const { quantity } = req.body;
        const cart = await Cart.findById(req.params.cid);
        const productInCart = cart.products.find(p => p.product.toString() === req.params.pid);
        if (productInCart) {
            productInCart.quantity = quantity;
            await cart.save();
        }
        res.json({ status: "success", payload: cart });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});


router.delete("/:cid", async (req, res) => {
    try {
        const cart = await Cart.findById(req.params.cid);
        cart.products = [];
        await cart.save();
        res.json({ status: "success", message: "Carrito vaciado" });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});

export default router;