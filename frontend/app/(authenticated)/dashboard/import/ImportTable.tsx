"use client";

import { useState, useEffect } from "react";
import * as XLSX from "xlsx";

export default function ImportTable({ records }: { records: any[] }) {
  const [searchLC, setSearchLC] = useState("");
  const [filtered, setFiltered] = useState(records);
  const [editingRecord, setEditingRecord] = useState<any>(null);
  const [editForm, setEditForm] = useState({
    lcNumber: "",
    importDate: "",
    deliveryDate: "",
    lcCost: 0,
    tt: 0,
    freight: 0,
    customs: 0,
    other: 0,
    totalCost: 0,
  });

  useEffect(() => {
    const data = records.filter((r: any) =>
      (r.lcNumber || "")
        .toString()
        .toLowerCase()
        .includes(searchLC.toLowerCase())
    );
    setFiltered(data);
  }, [searchLC, records]);

  // Auto-calculate total cost when cost fields change
  useEffect(() => {
    const totalCost =
      editForm.lcCost +
      editForm.tt +
      editForm.freight +
      editForm.customs +
      editForm.other;
    setEditForm((prev) => ({ ...prev, totalCost }));
  }, [
    editForm.lcCost,
    editForm.tt,
    editForm.freight,
    editForm.customs,
    editForm.other,
  ]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this import record?")) return;
    try {
      const response = await fetch(`http://localhost:5000/api/import/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to delete record");
      }

      window.location.reload();
    } catch (error) {
      console.error("Delete failed:", error);
      alert("Failed to delete import record");
    }
  };

  const handleEdit = (record: any) => {
    setEditingRecord(record);
    setEditForm({
      lcNumber: record.lcNumber,
      importDate: record.importDate
        ? new Date(record.importDate).toISOString().split("T")[0]
        : "",
      deliveryDate: record.deliveryDate
        ? new Date(record.deliveryDate).toISOString().split("T")[0]
        : "",
      lcCost: record.costs?.lcCost || 0,
      tt: record.costs?.tt || 0,
      freight: record.costs?.freight || 0,
      customs: record.costs?.customs || 0,
      other: record.costs?.other || 0,
      totalCost: record.totalCost || 0,
    });
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        lcNumber: editForm.lcNumber,
        importDate: editForm.importDate,
        deliveryDate: editForm.deliveryDate,
        costs: {
          lcCost: editForm.lcCost,
          tt: editForm.tt,
          freight: editForm.freight,
          customs: editForm.customs,
          other: editForm.other,
        },
      };

      const response = await fetch(
        `http://localhost:5000/api/import/${editingRecord._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
          credentials: "include",
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to update record");
      }

      setEditingRecord(null);
      window.location.reload();
    } catch (error: any) {
      console.error("Update failed:", error);
      alert(error.message || "Failed to update import record");
    }
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({
      ...prev,
      [name]:
        name.includes("Cost") ||
        name === "tt" ||
        name === "freight" ||
        name === "customs" ||
        name === "other"
          ? Number(value)
          : value,
    }));
  };

  const handleExportToExcel = () => {
    const exportData = records.map((r: any) => ({
      ID: r._id,
      "User ID": r.userId,
      "LC Number": r.lcNumber,
      "Import Date": r.importDate
        ? new Date(r.importDate).toLocaleDateString()
        : "N/A",
      "Delivery Date": r.deliveryDate
        ? new Date(r.deliveryDate).toLocaleDateString()
        : "N/A",
      "LC Cost": r.costs?.lcCost ?? 0,
      TT: r.costs?.tt ?? 0,
      Freight: r.costs?.freight ?? 0,
      Customs: r.costs?.customs ?? 0,
      "Other Costs": r.costs?.other ?? 0,
      "Total Cost": r.totalCost ?? 0,
      CreatedAt: r.createdAt ? new Date(r.createdAt).toLocaleString() : "N/A",
      UpdatedAt: r.updatedAt ? new Date(r.updatedAt).toLocaleString() : "N/A",
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "ImportRecords");
    XLSX.writeFile(wb, "ImportRecords.xlsx");
  };

  return (
    <div className="overflow-x-auto">
      {/* Edit Modal */}
      {editingRecord && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-md bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-2xl w-full mx-4">
            <h2 className="text-xl font-bold mb-4">Edit Import Record</h2>
            <form
              onSubmit={handleEditSubmit}
              className="grid grid-cols-2 gap-4"
            >
              <div>
                <label className="block text-sm font-medium mb-1">
                  LC Number *
                </label>
                <input
                  name="lcNumber"
                  value={editForm.lcNumber}
                  onChange={handleEditChange}
                  className="input w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Import Date *
                </label>
                <input
                  name="importDate"
                  type="date"
                  value={editForm.importDate}
                  onChange={handleEditChange}
                  className="input w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Delivery Date *
                </label>
                <input
                  name="deliveryDate"
                  type="date"
                  value={editForm.deliveryDate}
                  onChange={handleEditChange}
                  className="input w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  LC Cost
                </label>
                <input
                  name="lcCost"
                  type="number"
                  value={editForm.lcCost}
                  onChange={handleEditChange}
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  TT Charges
                </label>
                <input
                  name="tt"
                  type="number"
                  value={editForm.tt}
                  onChange={handleEditChange}
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Freight
                </label>
                <input
                  name="freight"
                  type="number"
                  value={editForm.freight}
                  onChange={handleEditChange}
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Customs
                </label>
                <input
                  name="customs"
                  type="number"
                  value={editForm.customs}
                  onChange={handleEditChange}
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Other Costs
                </label>
                <input
                  name="other"
                  type="number"
                  value={editForm.other}
                  onChange={handleEditChange}
                  className="input w-full"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1">
                  Total Cost
                </label>
                <input
                  type="number"
                  value={editForm.totalCost}
                  disabled
                  className="input w-full bg-gray-100"
                />
              </div>
              <div className="col-span-2 flex gap-4">
                <button
                  type="button"
                  onClick={() => setEditingRecord(null)}
                  className="btn bg-gray-600 hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn bg-blue-600 hover:bg-blue-700"
                >
                  Update Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 🔍 Filters */}
      <div className="flex flex-wrap items-center gap-4 mb-4">
        <input
          type="text"
          placeholder="Filter by LC Number"
          value={searchLC}
          onChange={(e) => setSearchLC(e.target.value)}
          className="border px-3 py-2 rounded"
        />
        <button
          onClick={handleExportToExcel}
          className="ml-auto bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          Export to Excel
        </button>
      </div>

      {/* 📊 Table */}
      <table className="table-auto w-full border">
        <thead>
          <tr className="bg-gray-100">
            <th className="border px-4 py-2">SL</th>
            <th className="border px-4 py-2">LC Number</th>
            <th className="border px-4 py-2">Import Date</th>
            <th className="border px-4 py-2">Delivery Date</th>
            <th className="border px-4 py-2">LC Cost</th>
            <th className="border px-4 py-2">TT</th>
            <th className="border px-4 py-2">Freight</th>
            <th className="border px-4 py-2">Customs</th>
            <th className="border px-4 py-2">Others</th>
            <th className="border px-4 py-2">Total Cost</th>
            <th className="border px-4 py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.length === 0 ? (
            <tr>
              <td colSpan={11} className="text-center py-6 text-gray-500">
                No records found.
              </td>
            </tr>
          ) : (
            filtered.map((r: any, index: number) => (
              <tr key={r._id}>
                <td className="border px-4 py-2">{index + 1}</td>
                <td className="border px-4 py-2">{r.lcNumber}</td>
                <td className="border px-4 py-2">
                  {r.importDate
                    ? new Date(r.importDate).toLocaleDateString()
                    : "N/A"}
                </td>
                <td className="border px-4 py-2">
                  {r.deliveryDate
                    ? new Date(r.deliveryDate).toLocaleDateString()
                    : "N/A"}
                </td>
                <td className="border px-4 py-2">{r.costs?.lcCost ?? 0}</td>
                <td className="border px-4 py-2">{r.costs?.tt ?? 0}</td>
                <td className="border px-4 py-2">{r.costs?.freight ?? 0}</td>
                <td className="border px-4 py-2">{r.costs?.customs ?? 0}</td>
                <td className="border px-4 py-2">{r.costs?.other ?? 0}</td>
                <td className="border px-4 py-2 font-bold">
                  {r.totalCost ?? 0}
                </td>
                <td className="border px-4 py-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleEdit(r)}
                      className="text-blue-600 hover:underline cursor-pointer text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(r._id)}
                      className="text-red-600 hover:underline cursor-pointer text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
