import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LanguageProvider } from "@/lib/language-context";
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

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/demo" element={<Demo />} />
            <Route path="/demo/resume-builder" element={<ResumeBuilder isDemo={true} />} />
            <Route path="/demo/analysis" element={<Analysis isDemo={true} />} />
            <Route path="/demo/job-matcher" element={<JobMatcher isDemo={true} />} />
            <Route path="/features" element={<Features />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:uid/:token" element={<ResetPassword />} />
            <Route path="/verify-email/:uid/:token" element={<VerifyEmail />} />

            {/* Protected Routes */}
            <Route path="/dashboard" element={<AuthRoute><DashboardLayout /></AuthRoute>}>
              <Route index element={<Dashboard />} />
              <Route path="resume-builder" element={<ResumeBuilder />} />
              <Route path="resume-builder/:id" element={<ResumeBuilder />} />
              <Route path="analysis" element={<Analysis />} />
              <Route path="job-matcher" element={<JobMatcher />} />
              <Route path="profile" element={<Profile />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
