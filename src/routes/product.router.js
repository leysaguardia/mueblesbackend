

import { Router } from "express";
import ProductModel from "../models/product.model.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { limit = 10, page = 1, sort, query } = req.query;

    const filtro = {};

    
    if (query) {
      if (query === "disponibles") {
        filtro.stock = { $gt: 0 };
      } else {
        filtro.$or = [
          { marca: { $regex: query, $options: "i" } },
          { materiales: { $regex: query, $options: "i" } }
        ];
      }
    }

    
    let sortOptions = {};
    if (sort === "asc") sortOptions.precio = 1;
    if (sort === "desc") sortOptions.precio = -1;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const totalDocs = await ProductModel.countDocuments(filtro);
    const totalPages = Math.ceil(totalDocs / limit);
    const productos = await ProductModel.find(filtro)
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const baseUrl = `${req.protocol}://${req.get("host")}${req.baseUrl}${req.path}`;
    const buildLink = (targetPage) => {
      const params = new URLSearchParams({ ...req.query, page: targetPage });
      return `${baseUrl}?${params.toString()}`;
    };

    res.json({
      status: "success",
      payload: productos,
      totalPages,
      page: parseInt(page),
      hasPrevPage: page > 1,
      hasNextPage: page < totalPages,
      prevPage: page > 1 ? page - 1 : null,
      nextPage: page < totalPages ? parseInt(page) + 1 : null,
      prevLink: page > 1 ? buildLink(page - 1) : null,
      nextLink: page < totalPages ? buildLink(parseInt(page) + 1) : null
    });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

export default router;