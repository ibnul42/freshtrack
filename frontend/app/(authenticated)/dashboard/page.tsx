import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export default async function Dashboard() {
  const token = cookies().get("token")?.value;
  if (!token) return <div className="p-8">Unauthorized</div>;

  const user = jwt.verify(token, process.env.NEXT_PUBLIC_JWT_SECRET!);
  const userId = (user as any).id;

  // ✅ Fetch all data in parallel
  const [importRes, inventoryRes, sellRes] = await Promise.all([
    fetch(`http://localhost:5000/api/import/${userId}`, { cache: "no-store" }),
    fetch(`http://localhost:5000/api/inventory/${userId}`, { cache: "no-store" }),
    fetch(`http://localhost:5000/api/sell/${userId}`, { cache: "no-store" })
  ]);

  if (!importRes.ok) {
    return (
      <div className="p-8 text-red-600">
        Failed to fetch import summary. Status: {importRes.status}
      </div>
    );
  }

  const importRecords = await importRes.json();
  const inventoryRecords = inventoryRes.ok ? await inventoryRes.json() : [];
  const sellRecords = sellRes.ok ? await sellRes.json() : [];

  // ✅ Import Summary
  const totalImports = importRecords.length;
  const totalImportCost = importRecords.reduce(
    (sum: number, r: any) => sum + (r.totalCost || 0),
    0
  );
  const lastImportDate = importRecords.length
    ? new Date(Math.max(...importRecords.map((r: any) => new Date(r.importDate || r.createdAt).getTime())))
    : null;

  // ✅ Inventory Summary
  const totalItems = inventoryRecords.length;
  const totalQuantity = inventoryRecords.reduce(
    (sum: number, item: any) => sum + (item.totalQuantity || 0),
    0
  );
  const soldQuantity = inventoryRecords.reduce(
    (sum: number, item: any) => sum + (item.sold || 0),
    0
  );
  const remainingQuantity = inventoryRecords.reduce(
    (sum: number, item: any) => sum + (item.remaining || 0),
    0
  );
  const totalInventoryValue = inventoryRecords.reduce(
    (sum: number, item: any) => sum + (item.totalValue || 0),
    0
  );
  const lastInventoryDate = inventoryRecords.length
    ? new Date(Math.max(...inventoryRecords.map((item: any) => new Date(item.addedDate || item.createdAt).getTime())))
    : null;

  // ✅ Sell Summary
  const totalSales = sellRecords.length;
  const totalRevenue = sellRecords.reduce(
    (sum: number, sale: any) => sum + (sale.totalAmount || 0),
    0
  );
  const totalProfit = sellRecords.reduce(
    (sum: number, sale: any) => sum + (sale.profitLoss || 0),
    0
  );
  const lastSaleDate = sellRecords.length
    ? new Date(Math.max(...sellRecords.map((sale: any) => new Date(sale.sellDate || sale.createdAt).getTime())))
    : null;

  // ✅ Performance Metrics
  const profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;
  const inventoryTurnover = totalInventoryValue > 0 ? totalRevenue / totalInventoryValue : 0;

  // ✅ Recent Activity (last 5 records from each category)
  const recentImports = importRecords.slice(0, 5).map((r: any) => ({
    type: 'Import',
    description: `LC: ${r.lcNumber}`,
    amount: r.totalCost,
    date: r.importDate || r.createdAt
  }));

  const recentSales = sellRecords.slice(0, 5).map((s: any) => ({
    type: 'Sale',
    description: `To: ${s.buyerName}`,
    amount: s.totalAmount,
    date: s.sellDate || s.createdAt
  }));

  const recentInventory = inventoryRecords.slice(0, 5).map((i: any) => ({
    type: 'Inventory',
    description: i.itemName,
    amount: i.totalValue,
    date: i.addedDate || i.createdAt
  }));

  const recentActivity = [...recentImports, ...recentSales, ...recentInventory]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 8);

  const formatUSD = (value: number) =>
    `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const formatNumber = (value: number) =>
    value.toLocaleString(undefined, { maximumFractionDigits: 2 });

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Dashboard Overview</h1>

      {/* ✅ Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard
          label="Total Revenue"
          value={formatUSD(totalRevenue)}
          icon="💰"
          trend={totalRevenue > 0 ? "up" : "neutral"}
        />
        <SummaryCard
          label="Total Profit"
          value={formatUSD(totalProfit)}
          icon="📈"
          trend={totalProfit > 0 ? "up" : totalProfit < 0 ? "down" : "neutral"}
          color={totalProfit > 0 ? "text-green-600" : totalProfit < 0 ? "text-red-600" : "text-gray-600"}
        />
        <SummaryCard
          label="Inventory Value"
          value={formatUSD(totalInventoryValue)}
          icon="📦"
          trend="neutral"
        />
        <SummaryCard
          label="Total Imports"
          value={totalImports.toString()}
          icon="🌐"
          trend="neutral"
        />
      </div>

      {/* ✅ Second Row Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4 text-gray-700">Sales Performance</h3>
          <div className="space-y-3">
            <MetricItem label="Total Sales" value={totalSales.toString()} />
            <MetricItem label="Profit Margin" value={`${profitMargin.toFixed(1)}%`} />
            <MetricItem label="Inventory Turnover" value={inventoryTurnover.toFixed(2)} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4 text-gray-700">Inventory Status</h3>
          <div className="space-y-3">
            <MetricItem label="Total Items" value={totalItems.toString()} />
            <MetricItem label="Total Quantity" value={formatNumber(totalQuantity)} />
            <MetricItem label="Sold" value={formatNumber(soldQuantity)} />
            <MetricItem label="Remaining" value={formatNumber(remainingQuantity)} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4 text-gray-700">Import Summary</h3>
          <div className="space-y-3">
            <MetricItem label="Total Imports" value={totalImports.toString()} />
            <MetricItem label="Total Cost" value={formatUSD(totalImportCost)} />
            <MetricItem label="Avg. Import Cost" value={formatUSD(totalImports ? totalImportCost / totalImports : 0)} />
          </div>
        </div>
      </div>

      {/* ✅ Recent Activity */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4 text-gray-700">Recent Activity</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2">Type</th>
                <th className="text-left py-2">Description</th>
                <th className="text-right py-2">Amount</th>
                <th className="text-right py-2">Date</th>
              </tr>
            </thead>
            <tbody>
              {recentActivity.map((activity, index) => (
                <tr key={index} className="border-b hover:bg-gray-50">
                  <td className="py-3">
                    <span className={`px-2 py-1 rounded text-xs ${
                      activity.type === 'Import' ? 'bg-blue-100 text-blue-800' :
                      activity.type === 'Sale' ? 'bg-green-100 text-green-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {activity.type}
                    </span>
                  </td>
                  <td className="py-3">{activity.description}</td>
                  <td className="py-3 text-right font-mono">
                    {formatUSD(activity.amount)}
                  </td>
                  <td className="py-3 text-right text-sm text-gray-600">
                    {new Date(activity.date).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ✅ Last Update Times */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
        {lastImportDate && (
          <div>Last Import: {lastImportDate.toLocaleDateString()}</div>
        )}
        {lastInventoryDate && (
          <div>Last Inventory Update: {lastInventoryDate.toLocaleDateString()}</div>
        )}
        {lastSaleDate && (
          <div>Last Sale: {lastSaleDate.toLocaleDateString()}</div>
        )}
      </div>
    </div>
  );
}

// ✅ Reusable Summary Card with improved design
function SummaryCard({
  label,
  value,
  icon,
  trend = "neutral",
  color = "text-gray-800",
}: {
  label: string;
  value: string;
  icon: string;
  trend?: "up" | "down" | "neutral";
  color?: string;
}) {
  const trendIcons = {
    up: "↗",
    down: "↘",
    neutral: "→"
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <span className="text-2xl">{icon}</span>
        <span className="text-gray-500">{trendIcons[trend]}</span>
      </div>
      <p className="text-gray-600 text-sm mb-1">{label}</p>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
    </div>
  );
}

// ✅ Metric Item component
function MetricItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-gray-600">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}