import SellForm from './SellForm';
import SellTable from './SellTable';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

export default async function SellPage() {
  // 🔐 Get user from cookie
  const token = cookies().get('token')?.value;
  if (!token) return <div className="p-8">Unauthorized</div>;

  const user = jwt.verify(token, process.env.NEXT_PUBLIC_JWT_SECRET!);
  const userId = (user as any).id;

  // Fetch sell records from backend - FIXED COOKIE HANDLING
  let records = [];
  try {
    const res = await fetch(`http://localhost:5000/api/sell/${userId}`, {
      cache: 'no-store',
      headers: {
        'Cookie': `token=${token}` // Manually pass the cookie
      }
    });

    if (!res.ok) {
      console.error('Failed to fetch sell records:', res.status, res.statusText);
      return (
        <div className="p-8 text-red-600">
          Failed to fetch sell records. Status: {res.status}
        </div>
      );
    }

    records = await res.json();
  } catch (error) {
    console.error('Fetch error:', error);
    return (
      <div className="p-8 text-red-600">
        Error fetching sell records. Please check if the backend server is running.
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Sell Management</h1>
      <SellForm userId={userId} />
      <h2 className="text-xl font-semibold mt-10 mb-2">Sell Records</h2>
      <SellTable records={records} />
    </div>
  );
}