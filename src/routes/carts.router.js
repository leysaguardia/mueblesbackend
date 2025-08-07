import { Router } from "express";
import CartModel from "../models/cart.model.js";
import ProductModel from "../models/product.model.js";

const router = Router();

router.post("/", async (req, res) => {
  try {
    const nuevoCarrito = await CartModel.create({ products: [] });
    res.status(201).json({ status: "success", payload: nuevoCarrito });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});


router.get("/:cid", async (req, res) => {
  try {
    const { cid } = req.params;
    const carrito = await CartModel.findById(cid).populate("products.product");

    if (!carrito) {
      return res.status(404).json({ status: "error", message: "Carrito no encontrado" });
    }

    res.status(200).json({ status: "success", payload: carrito });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});


router.post("/:cid/product/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;

    const carrito = await CartModel.findById(cid);
    if (!carrito) {
      return res.status(404).json({ status: "error", message: "Carrito no encontrado" });
    }

    const producto = await ProductModel.findById(pid);
    if (!producto) {
      return res.status(404).json({ status: "error", message: "Producto no encontrado" });
    }

    const productoExistente = carrito.products.find(p => p.product.toString() === pid);

    if (productoExistente) {
      productoExistente.quantity += 1;
    } else {
      carrito.products.push({ product: pid, quantity: 1 });
    }

    await carrito.save();

    res.status(200).json({ status: "success", payload: carrito });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});


router.put("/:cid/product/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const { quantity } = req.body;

    const carrito = await CartModel.findById(cid);
    if (!carrito) {
      return res.status(404).json({ status: "error", message: "Carrito no encontrado" });
    }

    const productoEnCarrito = carrito.products.find(p => p.product.toString() === pid);
    if (!productoEnCarrito) {
      return res.status(404).json({ status: "error", message: "Producto no encontrado en el carrito" });
    }

    productoEnCarrito.quantity = quantity;
    await carrito.save();

    res.status(200).json({ status: "success", payload: carrito });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});


router.delete("/:cid/product/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;

    const carrito = await CartModel.findById(cid);
    if (!carrito) {
      return res.status(404).json({ status: "error", message: "Carrito no encontrado" });
    }

    carrito.products = carrito.products.filter(p => p.product.toString() !== pid);
    await carrito.save();

    res.status(200).json({ status: "success", message: "Producto eliminado del carrito", payload: carrito });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

export default router;
