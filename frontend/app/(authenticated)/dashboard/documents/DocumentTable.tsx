"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import * as XLSX from "xlsx";

export default function DocumentTable({ documents }: { documents: any[] }) {
  const [searchLC, setSearchLC] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [filtered, setFiltered] = useState(documents);

  useEffect(() => {
    const filteredData = documents.filter((doc) => {
      const lcMatch = doc.lcNumber
        .toLowerCase()
        .includes(searchLC.toLowerCase());

      const docDate = new Date(doc.uploadedAt);
      const from = dateFrom ? new Date(dateFrom) : null;
      const to = dateTo ? new Date(dateTo) : null;

      const dateMatch = (!from || docDate >= from) && (!to || docDate <= to);

      return lcMatch && dateMatch;
    });

    setFiltered(filteredData);
  }, [searchLC, dateFrom, dateTo, documents]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this document?")) return;
    await axios.delete(`http://localhost:5000/api/documents/${id}`, {
      withCredentials: true,
    });
    window.location.reload();
  };

  const handleExportToExcel = () => {
    const exportData = filtered.map((doc) => ({
      "LC Number": doc.lcNumber,
      "File Name": doc.fileName,
      Type: doc.fileType,
      "Uploaded Date": new Date(doc.uploadedAt).toLocaleDateString(),
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Documents");

    XLSX.writeFile(workbook, "Documents.xlsx");
  };

  const handleDownload = async (docId: string, fileName: string) => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/documents/download/${docId}`,
        {
          withCredentials: true,
          responseType: "blob", // Important for file downloads
        }
      );

      // Create blob from response
      const blob = new Blob([response.data], {
        type: response.headers["content-type"],
      });

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();

      // Clean up
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed:", error);
      alert("Download failed. Please try again.");
    }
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

        {/* 📤 Export Button */}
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
            <th className="border px-4 py-2">LC Number</th>
            <th className="border px-4 py-2">File</th>
            <th className="border px-4 py-2">Type</th>
            <th className="border px-4 py-2">Uploaded</th>
            <th className="border px-4 py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((doc) => (
            <tr key={doc._id}>
              <td className="border px-4 py-2">{doc.lcNumber}</td>
              <td className="border px-4 py-2">{doc.fileName}</td>
              <td className="border px-4 py-2">{doc.fileType}</td>
              <td className="border px-4 py-2">
                {new Date(doc.uploadedAt).toLocaleDateString()}
              </td>
              <td className="border h-full align-middle">
                <div className="flex items-center justify-center gap-2 h-full px-2">
                  <a
                    href={`http://localhost:5000/${doc.filePath}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    View
                  </a>
                  <button
                    onClick={() => handleDownload(doc._id, doc.fileName)}
                    className="text-green-600 hover:underline cursor-pointer"
                  >
                    Download
                  </button>
                  <button
                    onClick={() => handleDelete(doc._id)}
                    className="text-red-600 hover:underline cursor-pointer"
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
                colSpan={5}
                className="border px-4 py-4 text-center text-gray-500"
              >
                No documents found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
