import express from "express";
import CartModel from "../models/cart.model.js";
import ProductModel from "../models/product.model.js";


const router = express.Router();

router.get("/", async (req, res) => {
  try {
    let { limit = 2, page = 1, sort } = req.query;
    limit = parseInt(limit);
    page = parseInt(page);

    const skip = (page - 1) * limit;
    const sortOption = sort === "asc" ? { precio: 1 } : sort === "desc" ? { precio: -1 } : {};

    const total = await ProductModel.countDocuments();
    const totalPages = Math.ceil(total / limit);

    const productos = await ProductModel.find()
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .lean();

    res.render("home", {
      products: productos,
      hasPrevPage: page > 1,
      hasNextPage: page < totalPages,
      prevPage: page - 1,
      nextPage: page + 1,
      page,
      limit,
      sort
    });
  } catch (error) {
    console.error("Error al cargar los productos:", error.message);
    res.status(500).send("Error al cargar los productos");
  }
});

router.get("/carts/:cid", async (req, res) => {
  try {
    const { cid } = req.params;
    const carrito = await CartModel.findById(cid).populate("products.product").lean();

    if (!carrito) {
      return res.status(404).send("Carrito no encontrado");
    }

    res.render("cart", { products: carrito.products, _id: carrito._id });
  } catch (error) {
    console.error("Error al cargar el carrito:", error.message);
    res.status(500).send("Error al cargar el carrito");
  }
});

router.delete("/carts/:cid/products/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;

    const cart = await CartModel.findById(cid);
    if (!cart) return res.status(404).send("Carrito no encontrado");

    cart.products = cart.products.filter(p => p.product.toString() !== pid);
    await cart.save();

    res.redirect(`/carts/${cid}`);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error al eliminar producto del carrito");
  }
});

router.post("/carts/:cid/products/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const quantity = parseInt(req.body.quantity) || 1;

    const cart = await CartModel.findById(cid);
    if (!cart) return res.status(404).send("Carrito no encontrado");

    const productIndex = cart.products.findIndex(p => p.product.toString() === pid);

    if (productIndex !== -1) {
      cart.products[productIndex].quantity += quantity;
    } else {
      cart.products.push({ product: pid, quantity });
    }

    await cart.save();
    res.redirect("/"); 
  } catch (err) {
    console.error(err);
    res.status(500).send("Error al agregar producto al carrito");
  }
});


export default router;
