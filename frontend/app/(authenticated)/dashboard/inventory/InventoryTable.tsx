"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import * as XLSX from "xlsx";

export default function InventoryTable({ items }: { items: any[] }) {
  const [searchName, setSearchName] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [filtered, setFiltered] = useState(items);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [editForm, setEditForm] = useState({
    itemName: "",
    category: "",
    sku: "",
    totalQuantity: 0,
    sold: 0,
    unitPrice: 0,
    notes: "",
    lcNumber: "",
  });

  useEffect(() => {
    const filteredData = items.filter((item) => {
      const nameMatch = item.itemName
        .toLowerCase()
        .includes(searchName.toLowerCase());

      const categoryMatch =
        !categoryFilter ||
        item.category.toLowerCase().includes(categoryFilter.toLowerCase());

      return nameMatch && categoryMatch;
    });

    setFiltered(filteredData);
  }, [searchName, categoryFilter, items]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this item?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/inventory/${id}`, {
        withCredentials: true,
      });
      window.location.reload();
    } catch (error) {
      console.error("Delete failed:", error);
      alert("Failed to delete item");
    }
  };

  const handleEdit = (item: any) => {
    setEditingItem(item);
    setEditForm({
      itemName: item.itemName,
      category: item.category,
      sku: item.sku,
      totalQuantity: item.totalQuantity,
      sold: item.sold,
      unitPrice: item.unitPrice,
      notes: item.notes,
      lcNumber: item.lcNumber,
    });
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.put(
        `http://localhost:5000/api/inventory/${editingItem._id}`,
        editForm,
        {
          withCredentials: true,
        }
      );
      setEditingItem(null);
      window.location.reload();
    } catch (error: any) {
      console.error("Update failed:", error);
      alert(error.response?.data?.error || "Failed to update item");
    }
  };

  const handleEditChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({
      ...prev,
      [name]:
        name === "totalQuantity" || name === "sold" || name === "unitPrice"
          ? Number(value)
          : value,
    }));
  };

  const handleExportToExcel = () => {
    const exportData = filtered.map((item) => ({
      "Item Name": item.itemName,
      Category: item.category,
      "LC Number": item.lcNumber || "N/A",
      "Total Quantity": item.totalQuantity,
      "Sold Quantity": item.sold,
      "Remaining Quantity": item.remaining,
      "Unit Price": item.unitPrice,
      "Total Value": item.totalValue,
      Notes: item.notes || "",
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Inventory");
    XLSX.writeFile(workbook, "Inventory.xlsx");
  };

  return (
    <div className="overflow-x-auto">
      {/* 🔍 Filters */}
      <div className="flex flex-wrap items-center gap-4 mb-4">
        <input
          type="text"
          placeholder="Filter by Item Name"
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
          className="border px-3 py-2 rounded"
        />
        <input
          type="text"
          placeholder="Filter by Category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="border px-3 py-2 rounded"
        />
        <button
          onClick={handleExportToExcel}
          className="ml-auto bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 cursor-pointer"
        >
          Export to Excel
        </button>
      </div>

      {/* Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 backdrop-blur-md bg-black/50 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-2xl w-full mx-4">
            <h2 className="text-xl font-bold mb-4">Edit Inventory Item</h2>
            <form
              onSubmit={handleEditSubmit}
              className="grid grid-cols-2 gap-4"
            >
              <div>
                <label className="block text-sm font-medium mb-1">
                  Item Name *
                </label>
                <input
                  name="itemName"
                  value={editForm.itemName}
                  onChange={handleEditChange}
                  className="input w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Category
                </label>
                <input
                  name="category"
                  value={editForm.category}
                  onChange={handleEditChange}
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">SKU</label>
                <input
                  name="sku"
                  value={editForm.sku}
                  onChange={handleEditChange}
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  LC Number
                </label>
                <input
                  name="lcNumber"
                  value={editForm.lcNumber}
                  onChange={handleEditChange}
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Total Quantity *
                </label>
                <input
                  name="totalQuantity"
                  type="number"
                  value={editForm.totalQuantity}
                  onChange={handleEditChange}
                  className="input w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Sold</label>
                <input
                  name="sold"
                  type="number"
                  value={editForm.sold}
                  onChange={handleEditChange}
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Unit Price *
                </label>
                <input
                  name="unitPrice"
                  type="number"
                  value={editForm.unitPrice}
                  onChange={handleEditChange}
                  className="input w-full"
                  required
                />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1">Notes</label>
                <textarea
                  name="notes"
                  value={editForm.notes}
                  onChange={handleEditChange}
                  className="border p-2 rounded w-full"
                  rows={3}
                />
              </div>
              <div className="col-span-2 flex gap-4">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="btn bg-gray-600 hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn bg-blue-600 hover:bg-blue-700"
                >
                  Update Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 📊 Table */}
      <table className="table-auto w-full border">
        <thead>
          <tr className="bg-gray-100">
            <th className="border px-4 py-2">SL</th>
            <th className="border px-4 py-2">Item</th>
            <th className="border px-4 py-2">Category</th>
            <th className="border px-4 py-2">LC Number</th>
            <th className="border px-4 py-2">Total Qty</th>
            <th className="border px-4 py-2">Sold</th>
            <th className="border px-4 py-2">Remaining</th>
            <th className="border px-4 py-2">Unit Price</th>
            <th className="border px-4 py-2">Total Value</th>
            <th className="border px-4 py-2">Notes</th>
            <th className="border px-4 py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((item, index) => (
            <tr key={item._id}>
              <td className="border px-4 py-2 text-center">{index + 1}</td>
              <td className="border px-4 py-2">{item.itemName}</td>
              <td className="border px-4 py-2">{item.category}</td>
              <td className="border px-4 py-2 text-center">
                {item.lcNumber ? item.lcNumber : "—"}
              </td>
              <td className="border px-4 py-2 text-center">
                {item.totalQuantity}
              </td>
              <td className="border px-4 py-2 text-center text-red-600 font-medium">
                {item.sold}
              </td>
              <td className="border px-4 py-2 text-center text-green-600 font-medium">
                {item.remaining}
              </td>
              <td className="border px-4 py-2 text-center">{item.unitPrice}</td>
              <td className="border px-4 py-2 text-center">
                {item.totalValue}
              </td>
              <td className="border px-4 py-2 max-w-xs">{item.notes || "—"}</td>
              <td className="border px-4 py-2 text-center">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleEdit(item)}
                    className="text-blue-600 hover:underline cursor-pointer text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="text-red-600 hover:underline cursor-pointer text-sm"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
          {!filtered.length && (
            <tr>
              <td
                colSpan={11}
                className="border px-4 py-4 text-center text-gray-500"
              >
                No inventory items found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
