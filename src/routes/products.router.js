import { Router } from "express";
import Product from "../models/product.model.js";

const router = Router();


router.get("/", async (req, res) => {
    const { limit = 10, page = 1, sort, query } = req.query;

    let filter = {};
    if (query) {
        filter = { 
            $or: [
                { category: query },
                { status: query === "true" ? true : query === "false" ? false : undefined }
            ]
        };
        if (filter.$or[1] && filter.$or[1].status === undefined) filter.$or.pop();
    }

    let options = {
        limit: parseInt(limit),
        page: parseInt(page),
        lean: true 
    };

    if (sort) {
        options.sort = { price: sort === "asc" ? 1 : -1 };
    }

    try {
        const result = await Product.paginate(filter, options);
        res.json({
            status: "success",
            payload: result.docs,
            totalPages: result.totalPages,
            prevPage: result.prevPage,
            nextPage: result.nextPage,
            page: result.page,
            hasPrevPage: result.hasPrevPage,
            hasNextPage: result.hasNextPage,
            prevLink: result.hasPrevPage ? `/api/products?page=${result.prevPage}` : null,
            nextLink: result.hasNextPage ? `/api/products?page=${result.nextPage}` : null
        });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});


router.post("/", async (req, res) => {
    try {
        const newProduct = await Product.create(req.body);
        res.status(201).json({ status: "success", payload: newProduct });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});


router.put("/:pid", async (req, res) => {
    try {
        const updated = await Product.findByIdAndUpdate(req.params.pid, req.body, { new: true });
        res.json({ status: "success", payload: updated });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});


router.delete("/:pid", async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.pid);
        res.json({ status: "success", message: "Producto eliminado" });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});

export default router;