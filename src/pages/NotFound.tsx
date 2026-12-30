import { Link } from 'react-router-dom';
import { MagneticButton } from '../components/Primitives';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-4 pb-20 pt-32 text-center sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.4em] text-gold-600">Off the map</p>
      <h1 className="font-display mt-4 text-5xl font-semibold text-land-950">
        This parcel isn’t on our charts
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-earth-600">
        The page you requested doesn’t exist in this demo build. Head back to the marketplace or
        browse the full inventory instead.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link
          to="/"
          className="rounded-full bg-land-900 px-6 py-3 text-sm font-semibold text-ivory transition hover:bg-land-700"
        >
          Return Home
        </Link>
        <Link
          to="/properties"
          className="rounded-full border border-land-900/25 px-6 py-3 text-sm font-semibold text-land-900 transition hover:bg-land-900 hover:text-ivory"
        >
          Browse Properties
        </Link>
      </div>
    </div>
  );
}

export default NotFoundPage;
