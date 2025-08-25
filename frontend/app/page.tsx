import Link from "next/link";

const features = [
  {
    title: "Import Management",
    desc: "Manage LC, costs & profit/loss",
    icon: "📦",
  },
  {
    title: "Inventory Tracking",
    desc: "Track and monitor your stock",
    icon: "🏗",
  },
  {
    title: "Document Storage",
    desc: "Securely upload and manage files",
    icon: "📂",
  },
  {
    title: "Reports & Analytics",
    desc: "Gain insights with visual reports",
    icon: "📊",
  },
];

export default function Home() {
  return (
    <main className="p-8 space-y-16">
      {/* Hero Section */}
      <section className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-800">
          Manage Your Business Efficiently
        </h1>
        <p className="text-gray-600 max-w-xl mx-auto">
          Track imports, manage inventory, organize documents, and analyze
          reports—all in one powerful dashboard.
        </p>
        <div className="space-x-4 mt-6">
          <Link
            href="/login"
            className="bg-blue-600 text-white px-6 py-3 rounded hover:bg-blue-700"
          >
            Get Started
          </Link>
          <Link
            href="/dashboard"
            className="border border-blue-600 text-blue-600 px-6 py-3 rounded hover:bg-blue-50"
          >
            View Dashboard
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="grid md:grid-cols-4 gap-6">
        {features.map((feature, idx) => (
          <div
            key={idx}
            className="bg-white p-6 rounded shadow text-center space-y-2"
          >
            <div className="text-4xl">{feature.icon}</div>
            <h3 className="text-lg font-semibold">{feature.title}</h3>
            <p className="text-gray-500">{feature.desc}</p>
          </div>
        ))}
      </section>

      {/* CTA Section */}
      <section className="text-center space-y-4">
        <h2 className="text-2xl font-bold">
          Ready to streamline your operations?
        </h2>
        <Link
          href="/login"
          className="bg-green-600 text-white px-6 py-3 rounded hover:bg-green-700"
        >
          Login Now
        </Link>
      </section>
    </main>
  );
}
