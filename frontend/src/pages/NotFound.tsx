import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-darkmind-bg-primary flex items-center justify-center p-8">
      <div className="max-w-md text-center">
        <h1 className="text-9xl font-bold text-darkmind-accent-purple/50 mb-4">404</h1>
        <h2 className="text-h1 font-bold text-darkmind-text-primary mb-4">Page Not Found</h2>
        <p className="text-darkmind-text-secondary mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/" className="btn-primary inline-flex">
          Go Home
        </Link>
      </div>
    </div>
  );
}