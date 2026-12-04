import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/theme-provider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Index from "./pages/Index";
import Cars from "./pages/Cars";
import CarDetail from "./pages/CarDetail";
import Collection from "./pages/Collection";
import EmiCalculator from "./pages/EmiCalculator";
import BudgetFinder from "./pages/BudgetFinder";
import ElectricCars from "./pages/ElectricCars";
import Showrooms from "./pages/Showrooms";
import Offers from "./pages/Offers";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Compare from "./pages/Compare";
import Admin from "./pages/Admin";
import AdminLogin from "./pages/AdminLogin";
import AdminCars from "./pages/AdminCars";
import AdminCarForm from "./pages/AdminCarForm";
import AdminBlog from "./pages/AdminBlog";
import AdminShowrooms from "./pages/AdminShowrooms";
import AdminOffers from "./pages/AdminOffers";
import AdminAnnouncements from "./pages/AdminAnnouncements";
import NotFound from "./pages/NotFound";
import EditorialPolicy from "./pages/EditorialPolicy";
import EvCars from "./pages/EvCars";
import About from "./pages/About";
import Advertise from "./pages/Advertise";
import EvCharging from './pages/EvCharging';
import CompareBar from './components/CompareBar';
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Terms from '@/pages/Terms'
import Privacy from '@/pages/Privacy'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/cars" element={<Cars />} />
                <Route path="/cars/:slug" element={<CarDetail />} />
                <Route path="/brand/:param" element={<Collection mode="brand" />} />
                <Route path="/budget/:param" element={<Collection mode="budget" />} />
                <Route path="/body/:param" element={<Collection mode="body" />} />
                <Route path="/fuel/:param" element={<Collection mode="fuel" />} />
                <Route path="/emi-calculator" element={<EmiCalculator />} />
                <Route path="/budget-finder" element={<BudgetFinder />} />
                <Route path="/electric-cars" element={<ElectricCars />} />
                <Route path="/ev-cars" element={<EvCars />} />
                <Route path="/showrooms" element={<Showrooms />} />
                <Route path="/offers" element={<Offers />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/:slug" element={<BlogPost />} />
                <Route path="/compare" element={<Compare />} />
                <Route path="/about" element={<About />} />
                <Route path="/editorial-policy" element={<EditorialPolicy />} />
                <Route path="/advertise" element={<Advertise />} />
                <Route path="/ev-charging" element={<EvCharging />} />
                
                {/* Legal pages */}
                <Route path="/terms" element={<Terms />} />
                <Route path="/privacy" element={<Privacy />} />
                
                {/* Admin Routes */}
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/admin/cars" element={<AdminCars />} />
                <Route path="/admin/cars/new" element={<AdminCarForm />} />
                <Route path="/admin/cars/edit/:id" element={<AdminCarForm />} />
                <Route path="/admin/blog" element={<AdminBlog />} />
                <Route path="/admin/showrooms" element={<AdminShowrooms />} />
                <Route path="/admin/offers" element={<AdminOffers />} />
                <Route path="/admin/announcement" element={<AdminAnnouncements />} />
                
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <Footer />
            <CompareBar />
          </div>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;