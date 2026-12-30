import { Suspense, lazy, useEffect } from 'react';
import {
  HashRouter,
  Link,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { StoreProvider } from './store/StoreContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { EnquiryModal, QuickViewModal } from './components/Modals';
import { Toasts } from './components/Toasts';

const Home = lazy(() => import('./pages/Home'));
const AllPropertiesPage = lazy(() =>
  import('./pages/Collections').then((m) => ({ default: m.AllPropertiesPage }))
);
const CategoryCollectionPage = lazy(() =>
  import('./pages/Collections').then((m) => ({ default: m.CategoryCollectionPage }))
);
const LocationCollectionPage = lazy(() =>
  import('./pages/Collections').then((m) => ({ default: m.LocationCollectionPage }))
);
const AllLocationsPage = lazy(() =>
  import('./pages/Collections').then((m) => ({ default: m.AllLocationsPage }))
);
const PropertyDetailPage = lazy(() => import('./pages/PropertyDetail'));
const WishlistPage = lazy(() =>
  import('./pages/ShopperPages').then((m) => ({ default: m.WishlistPage }))
);
const ComparePage = lazy(() =>
  import('./pages/ShopperPages').then((m) => ({ default: m.ComparePage }))
);
const CartPage = lazy(() => import('./pages/ShopperPages').then((m) => ({ default: m.CartPage })));
const MyEnquiriesPage = lazy(() =>
  import('./pages/ShopperPages').then((m) => ({ default: m.MyEnquiriesPage }))
);
const AccountPage = lazy(() =>
  import('./pages/ShopperPages').then((m) => ({ default: m.AccountPage }))
);
const AboutPage = lazy(() =>
  import('./pages/CompanyPages').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./pages/CompanyPages').then((m) => ({ default: m.ContactPage }))
);
const ListPropertyPage = lazy(() =>
  import('./pages/CompanyPages').then((m) => ({ default: m.ListPropertyPage }))
);
const PrivacyPage = lazy(() =>
  import('./pages/CompanyPages').then((m) => ({ default: m.PrivacyPage }))
);
const TermsPage = lazy(() =>
  import('./pages/CompanyPages').then((m) => ({ default: m.TermsPage }))
);
const PhotoCreditsPage = lazy(() =>
  import('./pages/CompanyPages').then((m) => ({ default: m.PhotoCreditsPage }))
);
const NotFoundPage = lazy(() => import('./pages/NotFound'));

function PageFallback() {
  return (
    <div className="grid min-h-[70vh] place-items-center pt-24">
      <p className="shimmer rounded-full px-8 py-4 text-[0.7rem] font-semibold uppercase tracking-[0.3em] text-earth-400">
        Landora · loading
      </p>
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

function Shell() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <ScrollToTop />
      <Header />
      <main className="flex-1">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/properties" element={<AllPropertiesPage />} />
            <Route path="/category/:key" element={<CategoryCollectionPage />} />
            <Route path="/locations" element={<AllLocationsPage />} />
            <Route path="/locations/:key" element={<LocationCollectionPage />} />
            <Route path="/property/:id" element={<PropertyDetailPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/enquiries" element={<MyEnquiriesPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/list-property" element={<ListPropertyPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/photo-credits" element={<PhotoCreditsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <QuickViewModal />
      <EnquiryModal />
      <Toasts />
      <noscript>
        <div className="p-10 text-center text-sm">
          LANDORA needs JavaScript. Return to the{' '}
          <Link to="/">marketplace home</Link> once it is enabled.
        </div>
      </noscript>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Shell />
      </HashRouter>
    </StoreProvider>
  );
}
