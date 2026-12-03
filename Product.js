const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 160 },
  category: { type: String, required: true, trim: true, maxlength: 80 },
  price: { type: Number, required: true, min: 0 },
  oldPrice: { type: Number, default: 0, min: 0 },
  badge: { type: String, default: "", trim: true, maxlength: 40 },
  image: { type: String, required: true, trim: true }
}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);
