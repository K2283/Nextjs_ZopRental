
import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white px-6 py-4 shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/dashboard" className="text-2xl font-bold text-blue-700">
            ZopRental Homes
          </Link>

          <Link href="/dashboard" className="text-blue-600">
            Back to Dashboard
          </Link>
        </div>
      </nav>

      <main className="mx-auto max-w-4xl px-6 py-16">
        <div className="rounded-xl bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-bold text-blue-700">
            About ZopRental Homes
          </h1>

          <p className="mt-6 leading-7 text-gray-600">
            ZopRental Homes is a simple rental property platform
            designed to help users explore available rental homes
            conveniently.
          </p>

          <h2 className="mt-8 text-xl font-semibold text-gray-800">
            Our Services
          </h2>

          <ul className="mt-4 list-disc space-y-3 pl-6 text-gray-600">
            <li>Explore available rental properties.</li>
            <li>View property details and monthly rent.</li>
            <li>Create an account and securely log in.</li>
            <li>Contact us for rental-related enquiries.</li>
          </ul>

          <Link
            href="/properties"
            className="mt-8 inline-block rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
          >
            Explore Properties
          </Link>
        </div>
      </main>
    </div>
  );
}
