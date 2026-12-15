import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { LanguageProvider } from "@/lib/language-context";
import { AnimatePresence } from "framer-motion";
import { PageTransition } from "./components/PageTransition";

import Landing from "./pages/Landing";
import Demo from "./pages/Demo";
import Features from "./pages/Features";
import DashboardLayout from "./layouts/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import ResumeBuilder from "./pages/ResumeBuilder";
import Analysis from "./pages/Analysis";
import JobMatcher from "./pages/JobMatcher";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import VerifyEmail from "./pages/VerifyEmail";
import { AuthRoute } from "./components/AuthRoute";

const queryClient = new QueryClient();

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><Landing /></PageTransition>} />
        <Route path="/demo" element={<PageTransition><Demo /></PageTransition>} />
        <Route path="/demo/resume-builder" element={<PageTransition><ResumeBuilder isDemo={true} /></PageTransition>} />
        <Route path="/demo/analysis" element={<PageTransition><Analysis isDemo={true} /></PageTransition>} />
        <Route path="/demo/job-matcher" element={<PageTransition><JobMatcher isDemo={true} /></PageTransition>} />
        <Route path="/features" element={<PageTransition><Features /></PageTransition>} />
        <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
        <Route path="/register" element={<PageTransition><Register /></PageTransition>} />
        <Route path="/forgot-password" element={<PageTransition><ForgotPassword /></PageTransition>} />
        <Route path="/reset-password/:uid/:token" element={<PageTransition><ResetPassword /></PageTransition>} />
        <Route path="/verify-email/:uid/:token" element={<PageTransition><VerifyEmail /></PageTransition>} />

        {/* Protected Routes */}
        <Route path="/dashboard" element={<PageTransition><AuthRoute><DashboardLayout /></AuthRoute></PageTransition>}>
          <Route index element={<Dashboard />} />
          <Route path="resume-builder" element={<ResumeBuilder />} />
          <Route path="resume-builder/:id" element={<ResumeBuilder />} />
          <Route path="analysis" element={<Analysis />} />
          <Route path="job-matcher" element={<JobMatcher />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <LanguageProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <AnimatedRoutes />
        </TooltipProvider>
      </LanguageProvider>
    </BrowserRouter>
  </QueryClientProvider>
);

export default App;
