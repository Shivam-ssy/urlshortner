import type { UrlEntry } from "../types";

interface Props {
  url: UrlEntry;
  onDelete: (id: number) => void;
  baseUrl: string;
}

export default function UrlCard({ url, onDelete, baseUrl }: Props) {
  const shortUrl = `${baseUrl}/${url.shortCode}`;
  const isExpired = url.expiresAt ? new Date(url.expiresAt) < new Date() : false;

  const copy = () => navigator.clipboard.writeText(shortUrl);

  const fmt = (iso: string) =>
    new Date(iso).toLocaleDateString("en-IN", {
      day: "2-digit", month: "short", year: "numeric",
    });

  return (
    <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors group">
      <td className="py-3 px-4">
        <div className="flex items-center gap-1.5 flex-wrap">
          <a
            href={shortUrl} target="_blank" rel="noopener noreferrer"
            className="text-brand-600 font-mono font-semibold text-sm hover:underline"
          >
            /{url.shortCode}
          </a>
          <button
            onClick={copy}
            title="Copy short URL"
            className="text-gray-300 hover:text-brand-500 transition-colors text-xs opacity-0 group-hover:opacity-100"
          >
            📋
          </button>
          {url.isPrivate && <span className="badge-gray">🔒 Private</span>}
        </div>
      </td>

      <td className="py-3 px-4 max-w-xs">
        <a
          href={url.originalUrl} target="_blank" rel="noopener noreferrer"
          title={url.originalUrl}
          className="text-gray-500 text-sm hover:text-gray-800 hover:underline block truncate"
        >
          {url.originalUrl}
        </a>
      </td>

      <td className="py-3 px-4 text-center">
        <span className="font-semibold text-gray-700">{url.clickCount.toLocaleString()}</span>
      </td>

      <td className="py-3 px-4 text-center">
        {url.expiresAt ? (
          <span className={isExpired ? "badge-red" : "badge-green"}>
            {isExpired ? "Expired" : fmt(url.expiresAt)}
          </span>
        ) : (
          <span className="badge-gray">Never</span>
        )}
      </td>

      <td className="py-3 px-4 text-center text-sm text-gray-400">
        {fmt(url.createdAt)}
      </td>

      <td className="py-3 px-4 text-center">
        <button onClick={() => onDelete(url.id)} className="btn-danger">
          Delete
        </button>
      </td>
    </tr>
  );
}
