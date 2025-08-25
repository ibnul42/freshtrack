import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import DocumentUploadForm from "./DocumentUploadForm";
import DocumentTable from "./DocumentTable";

export default async function DocumentsPage() {
  const token = cookies().get("token")?.value;
  if (!token) return <div className="p-8">Unauthorized</div>;

  const user = jwt.verify(token, process.env.NEXT_PUBLIC_JWT_SECRET!);
  const userId = (user as any).id;

  // Fetch documents from backend
  const res = await fetch(`http://localhost:5000/api/documents/${userId}`, {
    cache: "no-store",
    headers: {
      Cookie: `token=${token}`,
    },
  });

  const documents = await res.json();

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Documents</h1>
      <DocumentUploadForm userId={userId} />
      <h2 className="text-xl font-semibold mt-10 mb-2">Uploaded Files</h2>
      <DocumentTable documents={documents} />
    </div>
  );
}
