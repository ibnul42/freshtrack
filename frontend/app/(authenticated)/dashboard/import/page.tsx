import ImportForm from './ImportForm';
import ImportTable from './ImportTable';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

export default async function ImportPage() {
  // 🔐 Get user from cookie
  const token = cookies().get('token')?.value;
  if (!token) return <div className="p-8">Unauthorized</div>;

  const user = jwt.verify(token, process.env.NEXT_PUBLIC_JWT_SECRET!);
  const userId = (user as any).id;

  // Fetch records from backend
  const res = await fetch(`http://localhost:5000/api/import/${userId}`, {
    cache: 'no-store',
  });

  const records = await res.json();

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Import Cost Entry</h1>
      <ImportForm userId={userId} />
      <h2 className="text-xl font-semibold mt-10 mb-2">Import Records</h2>
      <ImportTable records={records} />
    </div>
  );
}
