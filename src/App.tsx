import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { StoreProvider, useStore } from './context/StoreContext';
import { AdminPage } from './pages/AdminPage';
import { CartPage } from './pages/CartPage';
import { CatalogPage } from './pages/CatalogPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ConfiguratorPage } from './pages/ConfiguratorPage';
import { HomePage } from './pages/HomePage';
import { ContactsPage, DeliveryPage, FaqPage, WarrantyPage } from './pages/InfoPages';
import { MyOrdersPage } from './pages/MyOrdersPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { OrderStatusPage } from './pages/OrderStatusPage';
import { ProductDetailPage } from './pages/ProductDetailPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function ToastBanner() {
  const { toastMessage } = useStore();
  if (!toastMessage) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 max-w-sm rounded-xl bg-ink text-elevated px-4 py-3 text-sm font-medium shadow-lg no-print"
    >
      {toastMessage}
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="min-h-screen flex flex-col bg-canvas text-ink">
            <Header />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/catalog" element={<CatalogPage />} />
                <Route path="/product/:slug" element={<ProductDetailPage />} />
                <Route path="/configurator" element={<ConfiguratorPage />} />
                <Route path="/configurator/:designCode" element={<ConfiguratorPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/my-orders" element={<MyOrdersPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/order-confirmation/:number" element={<OrderConfirmationPage />} />
                <Route path="/order-status" element={<OrderStatusPage />} />
                <Route path="/delivery" element={<DeliveryPage />} />
                <Route path="/warranty" element={<WarrantyPage />} />
                <Route path="/faq" element={<FaqPage />} />
                <Route path="/contacts" element={<ContactsPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<HomePage />} />
              </Routes>
            </main>
            <Footer />
            <ToastBanner />
          </div>
        </BrowserRouter>
      </StoreProvider>
    </MotionConfig>
  );
}
