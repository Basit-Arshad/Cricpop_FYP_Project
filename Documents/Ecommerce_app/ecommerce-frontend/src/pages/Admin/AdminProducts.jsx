import { useEffect, useState } from "react";
import api from "../../api/axios";

const clothingCategories = ["Casual", "Smart Casual", "Business Casual", "Formal Wear", "Streetwear", "Athleisure", "Vintage / Classic"];

function AdminProducts() {
  const emptyForm = {
    name: "",
    description: "",
    price: "",
    stock: "",
    category: "",
    brand: "",
    image: "",
    sku: "",
    material: "",
    fit: "Regular",
    careInstructions: "",
    variants: [],
  };

  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingProductId, setEditingProductId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [actionLoadingProductId, setActionLoadingProductId] = useState(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [photoSearch, setPhotoSearch] = useState("men's fashion shirt");
  const [photos, setPhotos] = useState([]);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState("");

  async function fetchProducts() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/products/admin/all");
      setProducts(response.data.products || []);
    } catch (error) {
      console.log("FETCH PRODUCTS ERROR:", error);
      setError(error.response?.data?.message || "Failed to fetch products");
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  function addVariant() {
    setFormData((current) => ({ ...current, variants: [...current.variants, { size: "M", color: "", stock: "", sku: "", image: "" }] }));
  }

  function updateVariant(index, field, value) {
    setFormData((current) => ({ ...current, variants: current.variants.map((variant, position) => position === index ? { ...variant, [field]: value } : variant) }));
  }

  function removeVariant(index) {
    setFormData((current) => ({ ...current, variants: current.variants.filter((_, position) => position !== index) }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      const payload = {
        name: formData.name,
        description: formData.description,
        price: Number(formData.price),
        stock: Number(formData.stock),
        category: formData.category,
        brand: formData.brand,
        image: formData.image,
        sku: formData.sku,
        material: formData.material,
        fit: formData.fit,
        careInstructions: formData.careInstructions,
        variants: formData.variants.filter((variant) => variant.size && variant.color).map((variant) => ({ ...variant, stock: Number(variant.stock) })),
      };

      if (editingProductId) {
        await api.patch(`/products/${editingProductId}`, payload);
        setMessage("Product updated successfully");
      } else {
        await api.post("/products", payload);
        setMessage("Product created successfully");
      }

      setFormData(emptyForm);
      setEditingProductId(null);
      await fetchProducts();
    } catch (error) {
      console.log("SAVE PRODUCT ERROR:", error);
      setError(error.response?.data?.message || "Failed to save product");
    } finally {
      setSubmitting(false);
    }
  }

  function handleEdit(product) {
    setEditingProductId(product._id);

    setFormData({
      name: product.name || "",
      description: product.description || "",
      price: product.price || "",
      stock: product.stock || "",
      category: product.category || "",
      brand: product.brand || "",
      image: product.image || "",
      sku: product.sku || "",
      material: product.material || "",
      fit: product.fit || "Regular",
      careInstructions: product.careInstructions || "",
      variants: product.variants?.map((variant) => ({ ...variant, stock: String(variant.stock) })) || [],
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleCancelEdit() {
    setEditingProductId(null);
    setFormData(emptyForm);
    setError("");
    setMessage("");
  }

  async function handleDeleteProduct(productId) {
    try {
      setError("");
      setMessage("");
      setActionLoadingProductId(productId);

      await api.delete(`/products/${productId}`);

      setMessage("Product deactivated successfully");
      await fetchProducts();
    } catch (error) {
      console.log("DELETE PRODUCT ERROR:", error);
      setError(error.response?.data?.message || "Failed to deactivate product");
    } finally {
      setActionLoadingProductId(null);
    }
  }

  async function searchPexels() {
    try {
      setPhotoLoading(true); setPhotoError("");
      const { data } = await api.get("/media/pexels", { params: { query: photoSearch } });
      setPhotos(data.photos || []);
      if (!data.photos?.length) setPhotoError("No matching photos found. Try a simpler search.");
    } catch (requestError) {
      setPhotoError(requestError.response?.data?.message || "Could not search Pexels.");
    } finally { setPhotoLoading(false); }
  }

  function choosePhoto(photo) {
    setFormData((current) => ({ ...current, image: photo.image }));
    setMessage(`Photo by ${photo.photographer} selected. Save the product to apply it.`);
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-8">
        <h2 className="text-xl font-semibold">Loading products...</h2>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900">Admin Products</h1>
        <p className="mt-2 text-gray-600">
          Create, update, and manage store products.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="mb-4 rounded-lg bg-green-50 px-4 py-3 text-green-700">
          {message}
        </div>
      )}

      <div className="mb-10 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-6 text-2xl font-bold text-gray-900">
          {editingProductId ? "Edit Product" : "Create Product"}
        </h2>

        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Product Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Premium Cotton T-Shirt"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              SKU
            </label>
            <input
              type="text"
              name="sku"
              value={formData.sku}
              onChange={handleChange}
              placeholder="TEE-CLASSIC-001"
              className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Price
            </label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              placeholder="250000"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Stock
            </label>
            <input
              type="number"
              name="stock"
              value={formData.stock}
              onChange={handleChange}
              placeholder="Calculated from variants"
              className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Category
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500"
            ><option value="">Select a category</option>{clothingCategories.map((category) => <option key={category} value={category}>{category}</option>)}</select>
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Brand
            </label>
            <input
              type="text"
              name="brand"
              value={formData.brand}
              onChange={handleChange}
              placeholder="Your clothing label"
              className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">Material</label>
            <input name="material" value={formData.material} onChange={handleChange} placeholder="100% Cotton" className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500" />
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">Fit</label>
            <select name="fit" value={formData.fit} onChange={handleChange} className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500"><option>Regular</option><option>Slim</option><option>Relaxed</option><option>Oversized</option></select>
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block font-medium text-gray-700">Care instructions</label>
            <input name="careInstructions" value={formData.careInstructions} onChange={handleChange} placeholder="Machine wash cold, wash similar colors together" className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500" />
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 md:col-span-2">
            <div className="flex items-center justify-between"><div><h3 className="font-bold text-gray-900">Size and color inventory</h3><p className="text-sm text-gray-500">Stock is calculated from these variants.</p></div><button type="button" onClick={addVariant} className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-bold text-white">+ Add variant</button></div>
            <div className="mt-4 space-y-3">{formData.variants.map((variant, index) => <div key={index} className="grid gap-2 rounded-lg border border-gray-200 bg-white p-3 sm:grid-cols-[90px_1fr_90px_1fr_auto]"><select value={variant.size} onChange={(event) => updateVariant(index, "size", event.target.value)} className="rounded-lg border border-gray-300 px-3 py-2"><option>S</option><option>M</option><option>L</option><option>XL</option><option>XXL</option></select><input value={variant.color} onChange={(event) => updateVariant(index, "color", event.target.value)} placeholder="Color" className="rounded-lg border border-gray-300 px-3 py-2" /><input type="number" min="0" value={variant.stock} onChange={(event) => updateVariant(index, "stock", event.target.value)} placeholder="Stock" className="rounded-lg border border-gray-300 px-3 py-2" /><input value={variant.sku} onChange={(event) => updateVariant(index, "sku", event.target.value)} placeholder="Variant SKU" className="rounded-lg border border-gray-300 px-3 py-2" /><button type="button" onClick={() => removeVariant(index)} className="rounded-lg px-3 py-2 font-bold text-red-600 hover:bg-red-50">×</button></div>)}</div>
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block font-medium text-gray-700">
              Image URL
            </label>
            <input
              type="text"
              name="image"
              value={formData.image}
              onChange={handleChange}
              placeholder="https://example.com/product.jpg"
              className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500"
            />
            <p className="mt-1 text-sm text-gray-500">
              Paste your own product image or choose a free lifestyle photo below.
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 md:col-span-2">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h3 className="font-bold text-gray-900">Find a photo on Pexels</h3><p className="text-sm text-gray-500">Use stock photography as a temporary lifestyle image—not as proof of the exact garment.</p></div><a href="https://www.pexels.com" target="_blank" rel="noreferrer" className="text-xs font-bold text-blue-600 hover:underline">Photos provided by Pexels ↗</a></div>
            <div className="mt-4 flex gap-2"><input value={photoSearch} onChange={(event) => setPhotoSearch(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); searchPexels(); } }} placeholder="e.g. men's black oversized T-shirt" className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2.5 outline-none focus:border-blue-500" /><button type="button" onClick={searchPexels} disabled={photoLoading || photoSearch.trim().length < 2} className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-bold text-white disabled:bg-gray-300">{photoLoading ? "Searching..." : "Search"}</button></div>
            {photoError && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{photoError}</p>}
            {photos.length > 0 && <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{photos.map((photo) => <figure key={photo.id} className={`overflow-hidden rounded-xl border-2 bg-white ${formData.image === photo.image ? "border-blue-600" : "border-transparent"}`}><button type="button" onClick={() => choosePhoto(photo)} className="block w-full text-left"><img src={photo.thumbnail} alt={photo.alt} className="aspect-[4/5] w-full object-cover" /><span className="block truncate px-2 pt-2 text-xs font-bold text-gray-700">Use this photo</span></button><figcaption className="px-2 pb-2 text-[10px] text-gray-500">Photo by <a href={photo.photographerUrl} target="_blank" rel="noreferrer" className="underline">{photo.photographer}</a> on <a href={photo.pexelsUrl} target="_blank" rel="noreferrer" className="underline">Pexels</a></figcaption></figure>)}</div>}
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block font-medium text-gray-700">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Product description..."
              required
              rows="4"
              className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex gap-3 md:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {submitting
                ? "Saving..."
                : editingProductId
                ? "Update Product"
                : "Create Product"}
            </button>

            {editingProductId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="rounded-lg border border-gray-300 px-6 py-3 font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-6 text-2xl font-bold text-gray-900">
          Product List
        </h2>

        {products.length === 0 ? (
          <p className="text-gray-600">No products found.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <div
                key={product._id}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
              >
                <img
                  src={
                    product.image?.startsWith("http")
                      ? product.image
                      : "https://placehold.co/400x300?text=Product"
                  }
                  alt={product.name}
                  className="h-44 w-full object-cover"
                />

                <div className="p-4">
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <h3 className="text-lg font-bold text-gray-900">
                      {product.name}
                    </h3>

                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        product.stock > 0
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {product.stock > 0 ? "In Stock" : "Out of Stock"}
                    </span>
                  </div>

                  <p className="mb-3 line-clamp-2 text-sm text-gray-600">
                    {product.description}
                  </p>

                  <div className="space-y-1 text-sm text-gray-700">
                    <p>
                      <strong>Price:</strong> Rs {product.price}
                    </p>
                    <p>
                      <strong>Stock:</strong> {product.stock}
                    </p>
                    <p>
                      <strong>Category:</strong> {product.category}
                    </p>
                    <p>
                      <strong>Brand:</strong> {product.brand || "N/A"}
                    </p>
                    <p>
                      <strong>SKU:</strong> {product.sku || "N/A"}
                    </p>
                    <p><strong>Fit:</strong> {product.fit || "N/A"}</p>
                    <p><strong>Variants:</strong> {product.variants?.length || 0}</p>
                  </div>

                  <div className="mt-5 flex gap-3">
                    <button
                      onClick={() => handleEdit(product)}
                      className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDeleteProduct(product._id)}
                      disabled={actionLoadingProductId === product._id}
                      className="flex-1 rounded-lg border border-red-500 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:border-gray-300 disabled:text-gray-400"
                    >
                      {actionLoadingProductId === product._id
                        ? "Removing..."
                        : "Deactivate"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminProducts;
