import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <p className="text-8xl mb-4">🔍</p>
        <h1 className="text-5xl font-black text-brand-600">404</h1>
        <p className="text-xl text-gray-600 mt-3">Page not found</p>
        <p className="text-gray-400 text-sm mt-1">The page you're looking for doesn't exist.</p>
        <Link to="/dashboard" className="btn-primary inline-block mt-6">
          ← Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
