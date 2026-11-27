import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Navbar } from './components/navigation/Navbar';
import { Footer } from './components/layout/Footer';
import { FloatingBackToTop } from './components/layout/PageShell';

const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Explore = lazy(() => import('./pages/Explore'));
const MapPage = lazy(() => import('./pages/Map'));
const Shops = lazy(() => import('./pages/Shops'));
const Temples = lazy(() => import('./pages/Temples'));
const Areas = lazy(() => import('./pages/Areas'));
const Institutions = lazy(() => import('./pages/Institutions'));
const Gallery = lazy(() => import('./pages/Gallery'));
const Videos = lazy(() => import('./pages/Videos'));
const Contact = lazy(() => import('./pages/Contact'));
const Community = lazy(() => import('./pages/Community'));
const Donate = lazy(() => import('./pages/Donate'));
const DonateStatus = lazy(() => import('./pages/DonateStatus'));
const DirectoryDetail = lazy(() => import('./pages/DirectoryDetail'));
const NotFound = lazy(() => import('./pages/NotFound'));

function ScrollToTopOnNavigate() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center bg-[#FFF7E8] px-4">
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#EAD8B5] border-t-[#702B32]" />
        <p className="font-display mt-3 text-sm font-semibold text-[#702B32]">
          Loading Bhalu Ratangarh...
        </p>
      </div>
    </div>
  );
}

const AdminRoutes = lazy(() => import('./components/admin/AdminRoutes'));

function PublicWebsiteShell() {
  return (
    <>
      <ScrollToTopOnNavigate />
      <div className="flex min-h-screen flex-col bg-[#FFF7E8] text-[#30251F]">
        <Navbar />
        <main className="flex-1">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/map" element={<MapPage />} />
              <Route path="/shops" element={<Shops />} />
              <Route path="/temples" element={<Temples />} />
              <Route path="/areas" element={<Areas />} />
              <Route path="/institutions" element={<Institutions />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/videos" element={<Videos />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/community" element={<Community />} />
              <Route path="/donate" element={<Donate />} />
              <Route path="/donate/status" element={<DonateStatus />} />
              <Route path="/directory/:slug" element={<DirectoryDetail />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
        <FloatingBackToTop />
      </div>
    </>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/admin/*" element={<AdminRoutes />} />
          <Route path="*" element={<PublicWebsiteShell />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
