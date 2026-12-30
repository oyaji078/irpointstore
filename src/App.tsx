import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ContactProvider, useContact } from './context/ContactContext';
import { ScrollTop } from './components/ScrollTop';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';
import { FloatingContact } from './components/FloatingContact';
import { BrandPage } from './pages/BrandPage';
import { HomePage } from './pages/HomePage';
import { SitemapPage } from './pages/SitemapPage';
import { StatusPage } from './pages/StatusPage';

const AdminPage = lazy(() => import('./pages/AdminPage'));

function AppRoutes() {
  const { siteConfig } = useContact();

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      {siteConfig.brands.map((brand) => (
        <Route key={brand.id} path={brand.path} element={<BrandPage brandId={brand.id} />} />
      ))}
      <Route path="/irpoint-store" element={<Navigate to="/store" replace />} />
      <Route path="/irpoint-works" element={<Navigate to="/works" replace />} />
      <Route
        path="/admin"
        element={
          <Suspense fallback={<main className="shell section">Memuat...</main>}>
            <AdminPage />
          </Suspense>
        }
      />
      <Route path="/peta-situs" element={<SitemapPage />} />
      <Route path="/sitemap" element={<SitemapPage />} />
      <Route path="/403" element={<StatusPage code={403} />} />
      <Route path="/500" element={<StatusPage code={500} />} />
      <Route path="*" element={<StatusPage code={404} />} />
    </Routes>
  );
}

export function App() {
  return (
    <ContactProvider>
      <BrowserRouter>
        <ScrollTop />
        <SiteHeader />
        <AppRoutes />
        <SiteFooter />
        <FloatingContact />
      </BrowserRouter>
    </ContactProvider>
  );
}
