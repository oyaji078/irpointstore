import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ContactProvider } from './context/ContactContext';
import { brands } from './data/brands';
import { ScrollTop } from './components/ScrollTop';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';
import { BrandPage } from './pages/BrandPage';
import { HomePage } from './pages/HomePage';
import { SitemapPage } from './pages/SitemapPage';
import { StatusPage } from './pages/StatusPage';

const AdminPage = lazy(() => import('./pages/AdminPage'));

export function App() {
  return (
    <ContactProvider>
      <BrowserRouter>
        <ScrollTop />
        <SiteHeader />
        <Routes>
          <Route path="/" element={<HomePage />} />
          {brands.map((brand) => (
            <Route key={brand.id} path={brand.path} element={<BrandPage brandId={brand.id} />} />
          ))}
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
        <SiteFooter />
      </BrowserRouter>
    </ContactProvider>
  );
}
