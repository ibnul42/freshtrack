"use client";

import { useState } from "react";
import axios from "axios";

export default function DocumentUploadForm({ userId }: { userId: string }) {
  const [lcNumber, setLcNumber] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setError("");

    if (!lcNumber || !file) {
      setError("Please fill LC Number and choose a file.");
      return;
    }

    const formData = new FormData();
    formData.append("lcNumber", lcNumber);
    formData.append("document", file);

    try {
      await axios.post("http://localhost:5000/api/documents", formData, {
        withCredentials: true,
      });
      window.location.reload();
    } catch(err) {
      console.log(err)
      alert(err?.response?.data?.error || "Please try again")
      setError("Failed to upload document.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-4 items-center mb-6">
      <input
        type="text"
        value={lcNumber}
        onChange={(e) => setLcNumber(e.target.value)}
        placeholder="LC Number"
        className="border px-3 py-2 rounded"
      />
      <input
        type="file"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
        className="border px-3 py-2 rounded"
      />
      <button className="bg-blue-600 text-white px-4 py-2 rounded">
        Upload
      </button>
      {error && <p className="text-red-500 text-sm">{error}</p>}
    </form>
  );
}
