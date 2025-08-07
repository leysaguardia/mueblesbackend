
import express from "express";
import productRouter from "./routes/product.router.js";
import cartRouter from "./routes/carts.router.js";
import viewsRouter from "./routes/views.router.js";
import "./database.js";

import { engine } from "express-handlebars";
import path from "path";
import methodOverride from "method-override";
import { __dirname } from "./utils.js";

const app = express(); 
const PUERTO = 8080;

app.use(methodOverride("_method"));

app.engine("handlebars", engine({
  helpers: {
    calculateTotal: (products) => {
      let total = 0;
      products.forEach(p => {
        total += p.product.precio * p.quantity;
      });
      return total;
    }
  }
}));


app.set("view engine", "handlebars");
app.set("views", path.join(__dirname, "/views"));

app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "/public")));  

app.use("/api/product", productRouter);
app.use("/api/carts", cartRouter);
app.use("/", viewsRouter);

app.listen(PUERTO, () => {
  console.log(`Servidor escuchando en http://localhost:${PUERTO}`);
});
