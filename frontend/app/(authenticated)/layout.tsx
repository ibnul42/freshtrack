import { getUserFromCookie } from "@/lib/auth";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUserFromCookie(); // ✅ Decoded and trusted here

  if (!user) {
    return (
      <div className="h-screen w-screen flex justify-center items-center">
        <p>
          <span>Unauthorized. Please </span>
          <a href="/login" className="btn">
            login
          </a>
        </p>
      </div>
    );
  }

  return <main>{children}</main>;
}
