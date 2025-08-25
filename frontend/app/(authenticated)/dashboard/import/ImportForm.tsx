"use client";

import { useEffect, useState } from "react";
import axios from "axios";

export default function ImportForm({ userId }: { userId: string }) {
  const [form, setForm] = useState({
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

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [touched, setTouched] = useState<{ [key: string]: boolean }>({});
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{[key: string]: string}>({});

  useEffect(() => {
    const total = +form.lcCost + +form.tt + +form.freight + +form.customs + +form.other;
    setForm((prev) => ({ ...prev, totalCost: total }));
  }, [form.lcCost, form.tt, form.freight, form.customs, form.other]);

  const validateField = (name: string, value: any): string => {
    switch (name) {
      case 'lcNumber':
        return value.trim() === '' ? 'LC Number is required' : '';
      case 'importDate':
        if (!value) return 'Import Date is required';
        if (new Date(value) > new Date()) return 'Import date cannot be in the future';
        return '';
      case 'deliveryDate':
        if (!value) return 'Delivery Date is required';
        if (form.importDate && new Date(value) < new Date(form.importDate)) {
          return 'Delivery date cannot be before import date';
        }
        return '';
      case 'lcCost':
        return value <= 0 ? 'LC Cost must be greater than 0' : '';
      case 'tt':
        return value < 0 ? 'TT Charges cannot be negative' : '';
      case 'freight':
        return value < 0 ? 'Freight cost cannot be negative' : '';
      case 'customs':
        return value < 0 ? 'Customs cost cannot be negative' : '';
      case 'other':
        return value < 0 ? 'Other costs cannot be negative' : '';
      default:
        return '';
    }
  };

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    const newValue = ['lcCost', 'tt', 'freight', 'customs', 'other'].includes(name) 
      ? Number(value) 
      : value;
    
    setForm(prev => ({ ...prev, [name]: newValue }));
    setTouched(prev => ({ ...prev, [name]: true }));
    
    // Validate field in real-time
    const error = validateField(name, newValue);
    setFieldErrors(prev => ({ ...prev, [name]: error }));
  };

  const validateForm = (): boolean => {
    const errors: {[key: string]: string} = {};
    let isValid = true;

    const fieldsToValidate = ['lcNumber', 'importDate', 'deliveryDate', 'lcCost'];
    
    fieldsToValidate.forEach(field => {
      const error = validateField(field, form[field as keyof typeof form]);
      if (error) {
        errors[field] = error;
        isValid = false;
      }
    });

    // Additional validation for dates
    if (form.importDate && form.deliveryDate && new Date(form.deliveryDate) < new Date(form.importDate)) {
      errors.deliveryDate = 'Delivery date cannot be before import date';
      isValid = false;
    }

    setFieldErrors(errors);
    return isValid;
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    // Validate all fields
    if (!validateForm()) {
      setLoading(false);
      setError("Please fix the validation errors below.");
      return;
    }

    try {
      const payload = {
        userId,
        lcNumber: form.lcNumber.trim(),
        importDate: new Date(form.importDate),
        deliveryDate: new Date(form.deliveryDate),
        costs: {
          lcCost: +form.lcCost,
          tt: +form.tt,
          freight: +form.freight,
          customs: +form.customs,
          other: +form.other,
        },
        totalCost: +form.totalCost,
      };

      const response = await axios.post("http://localhost:5000/api/import", payload, {
        withCredentials: true,
        timeout: 15000,
        headers: {
          'Content-Type': 'application/json',
        }
      });

      setSuccess("Import record created successfully!");
      
      // Reset form
      setForm({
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
      setTouched({});
      setFieldErrors({});
      
      setTimeout(() => {
        window.location.reload();
      }, 1500);

    } catch (err: any) {
      console.error("Import creation error:", err);
      
      let errorMessage = "Failed to create import record.";
      
      if (err.response) {
        if (err.response.status === 400) {
          errorMessage = err.response.data.error || "Validation failed. Please check your inputs.";
        } else if (err.response.status === 401) {
          errorMessage = "Authentication failed. Please login again.";
        } else if (err.response.status === 403) {
          errorMessage = "You don't have permission to perform this action.";
        } else if (err.response.status === 409) {
          errorMessage = "LC Number already exists. Please use a different LC Number.";
        } else if (err.response.status >= 500) {
          errorMessage = "Server error. Please try again later.";
        }
      } else if (err.request) {
        if (err.code === 'ECONNABORTED') {
          errorMessage = "Request timeout. Please check your connection and try again.";
        } else {
          errorMessage = "Network error. Please check your internet connection.";
        }
      } else if (err.message) {
        errorMessage = err.message;
      }

      setError(errorMessage);

    } finally {
      setLoading(false);
    }
  };

  const isInvalid = (field: string) => touched[field] && fieldErrors[field];

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      {/* Error Alert */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start">
          <div className="flex-shrink-0">
            <svg className="w-5 h-5 text-red-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Error</h3>
            <p className="text-sm text-red-700 mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Success Alert */}
      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start">
          <div className="flex-shrink-0">
            <svg className="w-5 h-5 text-green-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-green-800">Success</h3>
            <p className="text-sm text-green-700 mt-1">{success}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-6">
        {/* ✅ LC Number */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">LC Number *</label>
          <input
            name="lcNumber"
            value={form.lcNumber}
            onChange={handleChange}
            placeholder="e.g. LC-12345"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              isInvalid("lcNumber") ? "border-red-500 bg-red-50" : "border-gray-300"
            }`}
          />
          {isInvalid("lcNumber") && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.lcNumber}</p>
          )}
        </div>

        {/* ✅ Import Date */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">Import Date *</label>
          <input
            name="importDate"
            type="date"
            value={form.importDate}
            onChange={handleChange}
            max={new Date().toISOString().split('T')[0]}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              isInvalid("importDate") ? "border-red-500 bg-red-50" : "border-gray-300"
            }`}
          />
          {isInvalid("importDate") && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.importDate}</p>
          )}
        </div>

        {/* ✅ Delivery Date */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">Delivery Date *</label>
          <input
            name="deliveryDate"
            type="date"
            value={form.deliveryDate}
            onChange={handleChange}
            min={form.importDate}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              isInvalid("deliveryDate") ? "border-red-500 bg-red-50" : "border-gray-300"
            }`}
          />
          {isInvalid("deliveryDate") && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.deliveryDate}</p>
          )}
        </div>

        {/* ✅ LC Cost */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">LC Cost ($) *</label>
          <input
            name="lcCost"
            type="number"
            step="0.01"
            min="0"
            value={form.lcCost}
            onChange={handleChange}
            placeholder="e.g. 1000.00"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              isInvalid("lcCost") ? "border-red-500 bg-red-50" : "border-gray-300"
            }`}
          />
          {isInvalid("lcCost") && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.lcCost}</p>
          )}
        </div>

        {/* ✅ TT Charges */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">TT Charges ($)</label>
          <input
            name="tt"
            type="number"
            step="0.01"
            min="0"
            value={form.tt}
            onChange={handleChange}
            placeholder="e.g. 200.00"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              isInvalid("tt") ? "border-red-500 bg-red-50" : "border-gray-300"
            }`}
          />
          {isInvalid("tt") && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.tt}</p>
          )}
        </div>

        {/* ✅ Freight */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">Freight ($)</label>
          <input
            name="freight"
            type="number"
            step="0.01"
            min="0"
            value={form.freight}
            onChange={handleChange}
            placeholder="e.g. 500.00"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              isInvalid("freight") ? "border-red-500 bg-red-50" : "border-gray-300"
            }`}
          />
          {isInvalid("freight") && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.freight}</p>
          )}
        </div>

        {/* ✅ Customs */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">Customs ($)</label>
          <input
            name="customs"
            type="number"
            step="0.01"
            min="0"
            value={form.customs}
            onChange={handleChange}
            placeholder="e.g. 150.00"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              isInvalid("customs") ? "border-red-500 bg-red-50" : "border-gray-300"
            }`}
          />
          {isInvalid("customs") && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.customs}</p>
          )}
        </div>

        {/* ✅ Other Costs */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">Other Costs ($)</label>
          <input
            name="other"
            type="number"
            step="0.01"
            min="0"
            value={form.other}
            onChange={handleChange}
            placeholder="e.g. 100.00"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              isInvalid("other") ? "border-red-500 bg-red-50" : "border-gray-300"
            }`}
          />
          {isInvalid("other") && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.other}</p>
          )}
        </div>

        {/* ✅ Total Cost (Calculated) */}
        <div className="col-span-2">
          <label className="block text-sm font-medium mb-2 text-gray-700">Total Cost</label>
          <input
            name="totalCost"
            type="number"
            value={form.totalCost.toFixed(2)}
            disabled
            className="w-full px-4 py-3 border border-gray-300 bg-gray-100 rounded-lg text-gray-700 font-semibold"
          />
          <p className="mt-1 text-sm text-gray-600">
            Calculated automatically from the cost fields above
          </p>
        </div>

        <div className="col-span-2">
          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center cursor-pointer"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Creating Import Record...
              </>
            ) : (
              'Create Import Record'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}