import type { UrlEntry } from "../types";
import UrlCard from "./UrlCard";

interface Props {
  urls: UrlEntry[];
  onDelete: (id: number) => void;
  baseUrl: string;
}

export default function UrlTable({ urls, onDelete, baseUrl }: Props) {
  if (urls.length === 0) {
    return (
      <div className="card text-center py-16">
        <p className="text-4xl mb-3">🔗</p>
        <p className="text-gray-400 font-medium">No URLs yet</p>
        <p className="text-gray-400 text-sm mt-1">Paste a URL above and click Shorten.</p>
      </div>
    );
  }

  const totalClicks = urls.reduce((sum, u) => sum + u.clickCount, 0);
  const activeCount = urls.filter(u => !u.expiresAt || new Date(u.expiresAt) > new Date()).length;

  return (
    <div className="card !p-0 overflow-hidden">
      {/* Stats bar */}
      <div className="bg-brand-50 border-b border-brand-100 px-6 py-3 flex gap-6 flex-wrap">
        <div className="text-sm">
          <span className="text-brand-700 font-bold">{urls.length}</span>
          <span className="text-gray-500 ml-1">total URLs</span>
        </div>
        <div className="text-sm">
          <span className="text-brand-700 font-bold">{activeCount}</span>
          <span className="text-gray-500 ml-1">active</span>
        </div>
        <div className="text-sm">
          <span className="text-brand-700 font-bold">{totalClicks.toLocaleString()}</span>
          <span className="text-gray-500 ml-1">total clicks</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 font-medium">
              <th className="py-3 px-4 text-left">Short URL</th>
              <th className="py-3 px-4 text-left">Original URL</th>
              <th className="py-3 px-4 text-center">Clicks</th>
              <th className="py-3 px-4 text-center">Expires</th>
              <th className="py-3 px-4 text-center">Created</th>
              <th className="py-3 px-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {urls.map((url) => (
              <UrlCard key={url.id} url={url} onDelete={onDelete} baseUrl={baseUrl} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
