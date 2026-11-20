


"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setFeedback("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        setFeedback(data.message || "Submission failed");
        return;
      }

      setFeedback(data.message);

      setForm({
        name: "",
        email: "",
        subject: "",
        message: ""
      });
    } catch {
      setFeedback("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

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

      <main className="mx-auto max-w-3xl px-4 py-12">

        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-800">
            Contact Us
          </h1>

          <p className="mt-2 text-gray-500">
            Have a question? Send us a message.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl bg-white p-8 shadow-sm"
        >
          {feedback && (
            <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
              {feedback}
            </p>
          )}

          <div>
            <label className="mb-2 block font-medium">Name</label>
            <input
              type="text"
              required
              maxLength={100}
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              className="w-full rounded-lg border p-3"
              placeholder="Enter your name"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">Email</label>
            <input
              type="email"
              required
              maxLength={150}
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
              className="w-full rounded-lg border p-3"
              placeholder="Enter your email"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">Subject</label>
            <input
              type="text"
              required
              maxLength={150}
              value={form.subject}
              onChange={(e) =>
                setForm({ ...form, subject: e.target.value })
              }
              className="w-full rounded-lg border p-3"
              placeholder="Enter subject"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">Message</label>
            <textarea
              required
              rows={5}
              maxLength={5000}
              value={form.message}
              onChange={(e) =>
                setForm({ ...form, message: e.target.value })
              }
              className="w-full rounded-lg border p-3"
              placeholder="Write your message..."
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Send Message"}
          </button>
        </form>

      </main>
    </div>
  );
}
