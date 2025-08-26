"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import * as XLSX from "xlsx";

export default function SellTable({ records }: { records: any[] }) {
  const [searchLC, setSearchLC] = useState("");
  const [searchBuyer, setSearchBuyer] = useState("");
  const [filtered, setFiltered] = useState(records);

  useEffect(() => {
    const filteredData = records.filter((record) => {
      const lcMatch = record.lcNumber
        .toLowerCase()
        .includes(searchLC.toLowerCase());

      const buyerMatch = record.buyerName
        .toLowerCase()
        .includes(searchBuyer.toLowerCase());

      return lcMatch && buyerMatch;
    });

    setFiltered(filteredData);
  }, [searchLC, searchBuyer, records]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this sell record?")) return;
    await axios.delete(`http://localhost:5000/api/sell/${id}`, {
      withCredentials: true,
    });
    window.location.reload();
  };

  const handleExportToExcel = () => {
    const exportData = filtered.map((record) => ({
      "LC Number": record.lcNumber,
      "Buyer Name": record.buyerName,
      "Product Name": record.productName,
      Variety: record.variety,
      Rate: record.rate,
      Quantity: record.quantity,
      "Total Amount": record.totalAmount,
      "Profit/Loss": record.profitLoss,
      "Sell Date": record.sellDate
        ? new Date(record.sellDate).toLocaleDateString()
        : "N/A",
      Notes: record.notes || "",
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sell Records");

    XLSX.writeFile(workbook, "SellRecords.xlsx");
  };

  return (
    <div className="overflow-x-auto">
      {/* 🔍 Filters */}
      <div className="flex flex-wrap items-center gap-4 mb-4">
        <input
          type="text"
          placeholder="Filter by LC Number"
          value={searchLC}
          onChange={(e) => setSearchLC(e.target.value)}
          className="border px-3 py-2 rounded"
        />
        <input
          type="text"
          placeholder="Filter by Buyer Name"
          value={searchBuyer}
          onChange={(e) => setSearchBuyer(e.target.value)}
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
            <th className="border px-4 py-2">Buyer Name</th>
            <th className="border px-4 py-2">Product</th>
            <th className="border px-4 py-2">Variety</th>
            <th className="border px-4 py-2">Rate</th>
            <th className="border px-4 py-2">Quantity</th>
            <th className="border px-4 py-2">Total Amount</th>
            <th className="border px-4 py-2">Note</th>
            <th className="border px-4 py-2">Sell Date</th>
            <th className="border px-4 py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((record, index) => (
            <tr key={record._id}>
              <td className="border px-4 py-2">{index + 1}</td>
              <td className="border px-4 py-2">{record.lcNumber}</td>
              <td className="border px-4 py-2">{record.buyerName}</td>
              <td className="border px-4 py-2">{record.productName}</td>
              <td className="border px-4 py-2">{record.variety}</td>
              <td className="border px-4 py-2">{record.rate}</td>
              <td className="border px-4 py-2">{record.quantity}</td>
              <td className="border px-4 py-2">{record.totalAmount}</td>
              <td className="border px-4 py-2">{record.notes}</td>
              {/* <td
                className={`border px-4 py-2 font-bold ${
                  record.profitLoss >= 0 ? "text-green-600" : "text-red-600"
                }`}
              >
                {record.profitLoss.toFixed(2)}
              </td> */}
              <td className="border px-4 py-2">
                {record.sellDate
                  ? new Date(record.sellDate).toLocaleDateString()
                  : "N/A"}
              </td>
              <td className="border px-4 py-2">
                <button
                  onClick={() => handleDelete(record._id)}
                  className="text-red-600 hover:underline cursor-pointer"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {!filtered.length && (
            <tr>
              <td
                colSpan={11}
                className="border px-4 py-4 text-center text-gray-500"
              >
                No sell records found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
