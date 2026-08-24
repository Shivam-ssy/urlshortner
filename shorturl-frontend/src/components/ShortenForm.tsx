import { useState } from "react";
import { urlApi } from "../api/client";

interface Props {
  onCreated: () => void;
}

export default function ShortenForm({ onCreated }: Props) {
  const [originalUrl, setOriginalUrl] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [expiryDays, setExpiryDays] = useState(30);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setResult(""); setCopied(false);

    if (!originalUrl.match(/^https?:\/\/.+/)) {
      setError("URL must start with http:// or https://");
      return;
    }

    setLoading(true);
    try {
      const res = await urlApi.shorten({ originalUrl, isPrivate, expiryDays });
      setResult(res.data.shortUrl);
      setOriginalUrl("");
      onCreated();
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to shorten URL. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="card">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Shorten a URL</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          value={originalUrl}
          onChange={(e) => setOriginalUrl(e.target.value)}
          placeholder="https://example.com/your/very/long/url"
          className="input-field"
          required
        />

        <div className="flex flex-wrap gap-4 items-center">
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.target.checked)}
              className="w-4 h-4 accent-brand-600 rounded"
            />
            🔒 Private
          </label>

          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span>Expires in</span>
            <select
              value={expiryDays}
              onChange={(e) => setExpiryDays(Number(e.target.value))}
              className="border border-gray-300 rounded-lg px-2 py-1 text-sm
                         focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value={1}>1 day</option>
              <option value={7}>7 days</option>
              <option value={30}>30 days</option>
              <option value={90}>90 days</option>
              <option value={365}>1 year</option>
            </select>
          </div>

          <button type="submit" disabled={loading} className="btn-primary ml-auto">
            {loading ? "Shortening..." : "⚡ Shorten"}
          </button>
        </div>

        {error && (
          <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        {result && (
          <div className="flex items-center gap-3 bg-brand-50 border border-brand-200 rounded-lg px-4 py-3">
            <a
              href={result} target="_blank" rel="noopener noreferrer"
              className="text-brand-700 font-mono font-medium text-sm flex-1 truncate hover:underline"
            >
              {result}
            </a>
            <button
              type="button"
              onClick={copyToClipboard}
              className="text-brand-600 hover:text-brand-800 text-sm font-semibold whitespace-nowrap transition-colors"
            >
              {copied ? "✅ Copied!" : "📋 Copy"}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
