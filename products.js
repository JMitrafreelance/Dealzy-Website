const router = require("express").Router();
const Product = require("../models/Product");
const requireAdmin = require("../middleware/auth");

function validateProduct(body) {
  const { name, category, price, oldPrice, badge, image } = body || {};
  if (typeof name !== "string" || !name.trim()) return "Product name is required";
  if (typeof category !== "string" || !category.trim()) return "Category is required";
  if (price === "" || price === null || !Number.isFinite(Number(price)) || Number(price) < 0)
    return "A valid non-negative price is required";
  if (oldPrice !== undefined && oldPrice !== "" &&
      (!Number.isFinite(Number(oldPrice)) || Number(oldPrice) < 0))
    return "Old price must be a non-negative number";
  if (typeof image !== "string" || !/^https?:\/\/\S+$/i.test(image.trim()))
    return "A valid image URL is required";
  if (badge !== undefined && typeof badge !== "string") return "Badge must be text";
  return null;
}

function clean(body) {
  return {
    name: body.name.trim(),
    category: body.category.trim(),
    price: Number(body.price),
    oldPrice: Number(body.oldPrice) || 0,
    badge: String(body.badge || "").trim(),
    image: body.image.trim()
  };
}

// Public catalogue
router.get("/", async (req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 }).lean();
    res.json({ products: products.map(p => ({ ...p, id: p._id.toString(), _id: undefined })) });
  } catch (err) { next(err); }
});

// All write operations require a valid admin JWT
router.post("/", requireAdmin, async (req, res, next) => {
  try {
    const error = validateProduct(req.body);
    if (error) return res.status(400).json({ message: error });
    const product = await Product.create(clean(req.body));
    res.status(201).json({ ...product.toObject(), id: product._id.toString() });
  } catch (err) { next(err); }
});

router.put("/:id", requireAdmin, async (req, res, next) => {
  try {
    const error = validateProduct(req.body);
    if (error) return res.status(400).json({ message: error });
    const product = await Product.findByIdAndUpdate(
      req.params.id, clean(req.body), { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ ...product.toObject(), id: product._id.toString() });
  } catch (err) { next(err); }
});

router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.status(204).end();
  } catch (err) { next(err); }
});

module.exports = router;
