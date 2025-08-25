"use client";

import { useState, useEffect } from "react";
import axios from "axios";

export default function SellForm({ userId }: { userId: string }) {
  const [form, setForm] = useState({
    lcNumber: "",
    buyerName: "",
    rate: 0,
    quantity: 0,
    variety: "",
    productName: "",
    notes: "",
    totalAmount: 0,
    profitLoss: 0,
  });

  const [inventoryItems, setInventoryItems] = useState<any[]>([]);
  const [selectedInventory, setSelectedInventory] = useState<any>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [touched, setTouched] = useState<{ [key: string]: boolean }>({});
  const [loading, setLoading] = useState(false);
  const [inventoryLoading, setInventoryLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{[key: string]: string}>({});

  // Fetch inventory when LC Number or Variety changes
  useEffect(() => {
    const fetchInventory = async () => {
      if (form.lcNumber && form.variety) {
        setInventoryLoading(true);
        setFieldErrors(prev => ({...prev, inventory: ''}));
        
        try {
          const response = await axios.get(
            `http://localhost:5000/api/sell/inventory/${form.lcNumber}/${form.variety}`,
            { withCredentials: true, timeout: 10000 }
          );
          setInventoryItems(response.data);
          
          if (response.data.length === 0) {
            setFieldErrors(prev => ({
              ...prev, 
              inventory: 'No inventory found for this LC Number and Variety combination'
            }));
          }
        } catch (error: any) {
          console.error("Inventory fetch error:", error);
          setInventoryItems([]);
          
          if (error.code === 'ECONNABORTED') {
            setFieldErrors(prev => ({...prev, inventory: 'Request timeout. Please try again.'}));
          } else if (error.response?.status === 404) {
            setFieldErrors(prev => ({...prev, inventory: 'No inventory records found'}));
          } else if (error.response?.status >= 500) {
            setFieldErrors(prev => ({...prev, inventory: 'Server error. Please try again later.'}));
          } else {
            setFieldErrors(prev => ({...prev, inventory: 'Failed to fetch inventory data'}));
          }
        } finally {
          setInventoryLoading(false);
        }
      } else {
        setInventoryItems([]);
        setFieldErrors(prev => ({...prev, inventory: ''}));
      }
    };

    // Add debounce to prevent too many API calls
    const timeoutId = setTimeout(fetchInventory, 500);
    return () => clearTimeout(timeoutId);
  }, [form.lcNumber, form.variety]);

  // Auto-calculate total amount and profit/loss
  useEffect(() => {
    const totalAmount = form.rate * form.quantity;
    const profitLoss = selectedInventory 
      ? totalAmount - (selectedInventory.unitPrice * form.quantity)
      : totalAmount * 0.1;
    
    setForm(prev => ({ ...prev, totalAmount, profitLoss }));
  }, [form.rate, form.quantity, selectedInventory]);

  const validateField = (name: string, value: any): string => {
    switch (name) {
      case 'lcNumber':
        return value.trim() === '' ? 'LC Number is required' : '';
      case 'buyerName':
        return value.trim() === '' ? 'Buyer Name is required' : '';
      case 'rate':
        return value <= 0 ? 'Rate must be greater than 0' : '';
      case 'quantity':
        if (value <= 0) return 'Quantity must be greater than 0';
        if (selectedInventory && value > selectedInventory.remaining) {
          return `Quantity cannot exceed available stock (${selectedInventory.remaining})`;
        }
        return '';
      case 'variety':
        return value.trim() === '' ? 'Variety is required' : '';
      case 'productName':
        return value.trim() === '' ? 'Product Name is required' : '';
      default:
        return '';
    }
  };

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    const newValue = name === 'rate' || name === 'quantity' ? Number(value) : value;
    
    setForm(prev => ({ ...prev, [name]: newValue }));
    setTouched(prev => ({ ...prev, [name]: true }));
    
    // Validate field in real-time
    const error = validateField(name, newValue);
    setFieldErrors(prev => ({ ...prev, [name]: error }));
    
    // Reset selected inventory when LC or variety changes
    if (name === 'lcNumber' || name === 'variety') {
      setSelectedInventory(null);
      setFieldErrors(prev => ({...prev, inventory: ''}));
    }
  };

  const validateForm = (): boolean => {
    const errors: {[key: string]: string} = {};
    let isValid = true;

    const fieldsToValidate = ['lcNumber', 'buyerName', 'rate', 'quantity', 'variety', 'productName'];
    
    fieldsToValidate.forEach(field => {
      const error = validateField(field, form[field as keyof typeof form]);
      if (error) {
        errors[field] = error;
        isValid = false;
      }
    });

    // Additional validation for inventory selection
    if (inventoryItems.length > 0 && !selectedInventory) {
      errors.inventory = 'Please select an inventory item';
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
        lcNumber: form.lcNumber.trim(),
        buyerName: form.buyerName.trim(),
        rate: +form.rate,
        quantity: +form.quantity,
        variety: form.variety.trim(),
        productName: form.productName.trim(),
        notes: form.notes.trim(),
      };

      const response = await axios.post("http://localhost:5000/api/sell", payload, {
        withCredentials: true,
        timeout: 15000,
        headers: {
          'Content-Type': 'application/json',
        }
      });

      setSuccess("Sell record created successfully!");
      
      // Reset form
      setForm({
        lcNumber: "",
        buyerName: "",
        rate: 0,
        quantity: 0,
        variety: "",
        productName: "",
        notes: "",
        totalAmount: 0,
        profitLoss: 0,
      });
      setTouched({});
      setSelectedInventory(null);
      setInventoryItems([]);
      setFieldErrors({});
      
      setTimeout(() => {
        window.location.reload();
      }, 1500);

    } catch (err: any) {
      console.error("Sell creation error:", err);
      
      let errorMessage = "Failed to create sell record.";
      
      if (err.response) {
        // Server responded with error status
        if (err.response.status === 400) {
          errorMessage = err.response.data.error || "Validation failed. Please check your inputs.";
        } else if (err.response.status === 401) {
          errorMessage = "Authentication failed. Please login again.";
        } else if (err.response.status === 403) {
          errorMessage = "You don't have permission to perform this action.";
        } else if (err.response.status === 404) {
          errorMessage = "LC Number not found or inventory unavailable.";
        } else if (err.response.status === 409) {
          errorMessage = "Conflict: This action cannot be completed.";
        } else if (err.response.status >= 500) {
          errorMessage = "Server error. Please try again later.";
        }
      } else if (err.request) {
        // Network error
        if (err.code === 'ECONNABORTED') {
          errorMessage = "Request timeout. Please check your connection and try again.";
        } else {
          errorMessage = "Network error. Please check your internet connection.";
        }
      } else if (err.message) {
        // Other errors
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

        {/* ✅ Variety (Category) */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">Variety *</label>
          <input
            name="variety"
            value={form.variety}
            onChange={handleChange}
            placeholder="e.g. Premium Quality"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              isInvalid("variety") ? "border-red-500 bg-red-50" : "border-gray-300"
            }`}
          />
          {isInvalid("variety") && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.variety}</p>
          )}
        </div>

        {/* ✅ Selected Inventory Info */}
        {selectedInventory && (
          <div className="col-span-2 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <div>
                <p className="font-semibold text-blue-800">Selected: {selectedInventory.itemName}</p>
                <p className="text-sm text-blue-700">Available: {selectedInventory.remaining} units</p>
                <p className="text-sm text-blue-700">Cost Price: ${selectedInventory.unitPrice}/unit</p>
              </div>
            </div>
          </div>
        )}

        {/* ✅ Buyer Name */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">Buyer Name *</label>
          <input
            name="buyerName"
            value={form.buyerName}
            onChange={handleChange}
            placeholder="e.g. John Doe"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              isInvalid("buyerName") ? "border-red-500 bg-red-50" : "border-gray-300"
            }`}
          />
          {isInvalid("buyerName") && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.buyerName}</p>
          )}
        </div>

        {/* ✅ Product Name */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">Product Name *</label>
          <input
            name="productName"
            value={form.productName}
            onChange={handleChange}
            placeholder="e.g. Basmati Rice"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              isInvalid("productName") ? "border-red-500 bg-red-50" : "border-gray-300"
            }`}
          />
          {isInvalid("productName") && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.productName}</p>
          )}
        </div>

        {/* ✅ Rate */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">Rate ($) *</label>
          <input
            name="rate"
            type="number"
            step="0.01"
            min="0"
            value={form.rate}
            onChange={handleChange}
            placeholder="e.g. 100.00"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              isInvalid("rate") ? "border-red-500 bg-red-50" : "border-gray-300"
            }`}
          />
          {isInvalid("rate") && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.rate}</p>
          )}
        </div>

        {/* ✅ Quantity */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">Quantity *</label>
          <input
            name="quantity"
            type="number"
            min="0"
            value={form.quantity}
            onChange={handleChange}
            placeholder="e.g. 50"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              isInvalid("quantity") ? "border-red-500 bg-red-50" : "border-gray-300"
            }`}
          />
          {isInvalid("quantity") && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.quantity}</p>
          )}
          {selectedInventory && !fieldErrors.quantity && (
            <p className="mt-1 text-sm text-gray-600">
              Max: {selectedInventory.remaining} units available
            </p>
          )}
        </div>

        {/* ✅ Total Amount (Calculated) */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">Total Amount</label>
          <input
            name="totalAmount"
            type="number"
            value={form.totalAmount.toFixed(2)}
            disabled
            className="w-full px-4 py-3 border border-gray-300 bg-gray-100 rounded-lg text-gray-700"
          />
        </div>

        {/* ✅ Profit/Loss (Calculated) */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">Profit/Loss</label>
          <input
            name="profitLoss"
            type="number"
            value={form.profitLoss.toFixed(2)}
            disabled
            className={`w-full px-4 py-3 border border-gray-300 bg-gray-100 rounded-lg ${
              form.profitLoss >= 0 ? 'text-green-600' : 'text-red-600'
            }`}
          />
        </div>

        {/* ✅ Notes */}
        <div className="col-span-2">
          <label className="block text-sm font-medium mb-2 text-gray-700">Notes</label>
          <textarea
            name="notes"
            value={form.notes}
            onChange={handleChange}
            placeholder="Additional details about the sale"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            rows={3}
          />
        </div>

        <div className="col-span-2">
          <button 
            type="submit"
            disabled={loading || inventoryLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center cursor-pointer"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Creating...
              </>
            ) : (
              'Create Sell Record'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}