import express from "express";
import mongoose from "mongoose";
import handlebars from "express-handlebars";
import productsRouter from "./routes/products.router.js";
import cartsRouter from "./routes/carts.router.js";
import viewsRouter from "./routes/views.router.js";

const app = express();

app.use(express.static("public"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.engine('handlebars', handlebars.engine({
    runtimeOptions: {
        allowProtoPropertiesByDefault: true,
        allowProtoMethodsByDefault: true,
    },
}));
app.set("view engine", "handlebars");
app.set("views", "./src/views"); 


app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);
app.use("/", viewsRouter);


mongoose.connect("mongodb://127.0.0.1:27017/loDeVivi")
.then(() => {
    console.log("✅ Conectado a MongoDB");
    app.listen(8080, () => {
        console.log("🚀 Servidor funcionando en puerto 8080");
    });
})
.catch(error => {
    console.log("❌ Error conectando a MongoDB:", error);
});