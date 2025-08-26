"use client";

import { useState, useEffect } from "react";
import axios from "axios";

export default function InventoryForm({ userId }: { userId: string }) {
  const [form, setForm] = useState({
    itemName: "",
    category: "",
    sku: "",
    totalQuantity: 0,
    sold: 0,
    unitPrice: 0,
    notes: "",
    lcNumber: "",
    totalValue: 0,
    remaining: 0,
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [touched, setTouched] = useState<{ [key: string]: boolean }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);

  // Fetch existing categories on component mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/inventory/categories", {
          withCredentials: true,
        });
        setCategories(response.data);
      } catch (err) {
        console.error("Failed to fetch categories:", err);
      }
    };
    
    fetchCategories();
  }, []);

  // Auto-calculate total value and remaining quantity
  useEffect(() => {
    const totalValue = form.totalQuantity * form.unitPrice;
    const remaining = form.totalQuantity - form.sold;
    setForm((prev) => ({ ...prev, totalValue, remaining }));
  }, [form.totalQuantity, form.unitPrice, form.sold]);

  // Auto-adjust sold to not exceed totalQuantity
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    let updatedForm = { ...form, [name]: value };

    if (name === "totalQuantity" || name === "sold") {
      let total = +updatedForm.totalQuantity;
      let sold = +updatedForm.sold;

      // Prevent sold > totalQuantity
      if (sold > total) {
        sold = total;
        updatedForm.sold = total;
      }
    }

    setForm(updatedForm);
    setTouched({ ...touched, [name]: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    // Enhanced validation
    if (!form.itemName.trim()) {
      setError("Item Name is required.");
      setIsLoading(false);
      return;
    }
    
    if (form.totalQuantity <= 0) {
      setError("Total Quantity must be greater than 0.");
      setIsLoading(false);
      return;
    }
    
    if (form.unitPrice <= 0) {
      setError("Unit Price must be greater than 0.");
      setIsLoading(false);
      return;
    }

    try {
      const payload = {
        userId,
        itemName: form.itemName.trim(),
        category: form.category.trim(),
        sku: form.sku.trim(),
        totalQuantity: +form.totalQuantity,
        sold: +form.sold,
        unitPrice: +form.unitPrice,
        notes: form.notes.trim(),
        lcNumber: form.lcNumber.trim(),
      };

      await axios.post("http://localhost:5000/api/inventory", payload, {
        withCredentials: true,
      });

      setSuccess("Inventory item added successfully!");
      
      // Reset form
      setForm({
        itemName: "",
        category: "",
        sku: "",
        totalQuantity: 0,
        sold: 0,
        unitPrice: 0,
        notes: "",
        lcNumber: "",
        totalValue: 0,
        remaining: 0,
      });
      setTouched({});
      
      // Refresh the page after a short delay
      // setTimeout(() => {
      //   window.location.reload();
      // }, 1500);
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to add inventory item.");
    } finally {
      setIsLoading(false);
    }
  };

  const isInvalid = (field: string) => {
    if (field === "itemName") {
      return touched[field] && !form[field].trim();
    }
    return touched[field] && (!form[field] || +form[field] <= 0);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">      
      {error && (
        <div className="mb-4 p-3 text-red-700 bg-red-100 border border-red-300 rounded-md">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 p-3 text-green-700 bg-green-100 border border-green-300 rounded-md">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* ✅ Item Name */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-2 text-gray-700">Item Name *</label>
          <input
            name="itemName"
            value={form.itemName}
            onChange={handleChange}
            placeholder="e.g., Laptop Dell XPS 13"
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              isInvalid("itemName") ? "border-red-500" : "border-gray-300"
            }`}
          />
        </div>

        {/* ✅ Category with dropdown and option to add new */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">Variety</label>
          <div className="flex">
            <input
              type="text"
              name="category"
              value={form.category}
              onChange={handleChange}
              placeholder="e.g., Electronics"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* ✅ SKU */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">SKU</label>
          <input
            name="sku"
            value={form.sku}
            onChange={handleChange}
            placeholder="e.g., SKU-12345"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* ✅ LC Number */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">LC Number</label>
          <input
            name="lcNumber"
            value={form.lcNumber}
            onChange={handleChange}
            placeholder="e.g., LC-56789"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* ✅ Total Quantity */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">Total Quantity *</label>
          <input
            name="totalQuantity"
            type="number"
            min="0"
            value={form.totalQuantity}
            onChange={handleChange}
            placeholder="e.g., 100"
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              isInvalid("totalQuantity") ? "border-red-500" : "border-gray-300"
            }`}
          />
        </div>

        {/* ✅ Sold */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">Sold</label>
          <input
            name="sold"
            type="number"
            min="0"
            max={form.totalQuantity}
            value={form.sold}
            onChange={handleChange}
            placeholder="e.g., 20"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* ✅ Unit Price */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">Unit Price *</label>
          <div className="relative">
            <span className="absolute left-3 top-2 text-gray-500">$</span>
            <input
              name="unitPrice"
              type="number"
              min="0"
              step="0.01"
              value={form.unitPrice}
              onChange={handleChange}
              placeholder="e.g., 500.00"
              className={`w-full pl-7 pr-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                isInvalid("unitPrice") ? "border-red-500" : "border-gray-300"
              }`}
            />
          </div>
        </div>

        {/* ✅ Remaining (Calculated) */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">Remaining</label>
          <input
            name="remaining"
            type="number"
            value={form.remaining}
            disabled
            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-green-600 font-medium"
          />
        </div>

        {/* ✅ Total Value (Calculated) */}
        <div className="">
          <label className="block text-sm font-medium mb-2 text-gray-700">Total Value</label>
          <div className="relative">
            <span className="absolute left-3 top-2 text-gray-500">$</span>
            <input
              name="totalValue"
              type="number"
              value={form.totalValue.toFixed(2)}
              disabled
              className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-md bg-gray-100 font-medium"
            />
          </div>
        </div>

        {/* ✅ Notes */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-2 text-gray-700">Notes</label>
          <textarea
            name="notes"
            value={form.notes}
            onChange={handleChange}
            placeholder="Additional details about the item"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={3}
          />
        </div>

        <div className="md:col-span-2 flex justify-end space-x-3 mt-2">
          {/* <button 
            type="button" 
            onClick={() => {
              setForm({
                itemName: "",
                category: "",
                sku: "",
                totalQuantity: 0,
                sold: 0,
                unitPrice: 0,
                notes: "",
                lcNumber: "",
                totalValue: 0,
                remaining: 0,
              });
              setTouched({});
              setError("");
              setSuccess("");
            }}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Reset Form
          </button> */}
          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center cursor-pointer"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Creating...
              </>
            ) : (
              'Create Inventory Record'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}