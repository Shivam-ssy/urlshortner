import { useEffect, useState, useCallback } from "react";
import { urlApi } from "../api/client";
import type { UrlEntry } from "../types";
import Navbar from "../components/Navbar";
import ShortenForm from "../components/ShortenForm";
import UrlTable from "../components/UrlTable";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

export default function DashboardPage() {
  const [urls, setUrls] = useState<UrlEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchUrls = useCallback(async () => {
    try {
      const res = await urlApi.getMyUrls();
      setUrls(res.data);
    } catch {
      setError("Failed to load your URLs. Please refresh.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUrls(); }, [fetchUrls]);

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this URL? This cannot be undone.")) return;
    try {
      await urlApi.deleteUrl(id);
      setUrls(prev => prev.filter(u => u.id !== id));
    } catch {
      alert("Failed to delete. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Manage and track your short URLs</p>
        </div>

        <ShortenForm onCreated={fetchUrls} />

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="card text-center py-16">
            <div className="inline-block w-8 h-8 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
            <p className="text-gray-400 mt-3 text-sm">Loading your URLs…</p>
          </div>
        ) : (
          <UrlTable urls={urls} onDelete={handleDelete} baseUrl={BASE_URL} />
        )}
      </div>
    </div>
  );
}
