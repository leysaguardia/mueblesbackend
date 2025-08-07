
import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  nombre: String,
  marca: String,
  precio: Number,
  stock: Number,
  materiales: String,
});

const ProductModel = mongoose.model("Product", productSchema);



export default ProductModel;
