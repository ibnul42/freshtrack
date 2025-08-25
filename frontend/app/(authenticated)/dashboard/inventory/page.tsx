import InventoryForm from "./InventoryForm";
import InventoryTable from "./InventoryTable";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export default async function InventoryPage() {
  // 🔐 Get user from cookie
  const token = cookies()?.get("token")?.value;
  if (!token) return <div className="p-8">Unauthorized</div>;

  const user = jwt.verify(token, process.env.NEXT_PUBLIC_JWT_SECRET!);
  const userId = (user as any).id;

  // Fetch inventory records
  const res = await fetch(`http://localhost:5000/api/inventory/${userId}`, {
    cache: "no-store",
  });

  console.log(res);

  if (!res.ok) {
    return (
      <div className="p-8 text-red-600">
        Failed to fetch inventory. Status: {res.status}
      </div>
    );
  }

  const inventory = await res.json();
  console.log(inventory)

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Inventory Management</h1>
      <InventoryForm userId={userId} />
      <h2 className="text-xl font-semibold mt-10 mb-2">Current Inventory</h2>
      <InventoryTable items={inventory} />
    </div>
  );
}
