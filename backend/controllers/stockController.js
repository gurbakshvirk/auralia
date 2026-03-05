exports.getStockOverview = async (req, res) => {
  try {
    const settings = await Settings.findOne();
    const threshold = settings?.lowStockThreshold || 5;
    const allProducts = await Product.find();
    const lowStock = allProducts.filter(p => p.stock <= threshold && p.stock > 0);
    const outOfStock = allProducts.filter(p => p.stock === 0);
    res.json({
      totalProducts: allProducts.length,
      lowStock,
      outOfStock,
      allProducts,
      threshold
    });
  } catch (error) {
    console.log("Stock Overview Error:", error);
    res.status(500).json({ error: "Failed to fetch stock overview" });
  }
};
