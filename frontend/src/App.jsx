import { Link, Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/public/Home";
import Volunteer from "./pages/public/Volunteer";
import { About, Contact, Donate, Events, Programs } from "./pages/public/StandardPages";
import PhotoCredits from "./pages/public/PhotoCredits";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminEvents from "./pages/admin/AdminEvents";
import AdminPrograms from "./pages/admin/AdminPrograms";
import AdminVolunteers from "./pages/admin/AdminVolunteers";
import AdminDonations from "./pages/admin/AdminDonations";
import AdminImpact from "./pages/admin/AdminImpact";

function PublicLayout({ children }) {
  return <><Navbar /><main>{children}</main><Footer /></>;
}

function NotFound() {
  return <PublicLayout><section className="container not-found"><span className="eyebrow">Page not found</span><h1>Let’s find our way back.</h1><Link className="button" to="/">Return home</Link></section></PublicLayout>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
      <Route path="/about" element={<PublicLayout><About /></PublicLayout>} />
      <Route path="/programs" element={<PublicLayout><Programs /></PublicLayout>} />
      <Route path="/events" element={<PublicLayout><Events /></PublicLayout>} />
      <Route path="/volunteer" element={<PublicLayout><Volunteer /></PublicLayout>} />
      <Route path="/donate" element={<PublicLayout><Donate /></PublicLayout>} />
      <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />
      <Route path="/photo-credits" element={<PublicLayout><PhotoCredits /></PublicLayout>} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/auth" element={<AdminLogin />} />
      <Route path="/login" element={<AdminLogin />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="events" element={<AdminEvents />} />
          <Route path="programs" element={<AdminPrograms />} />
          <Route path="volunteers" element={<AdminVolunteers />} />
          <Route path="donations" element={<AdminDonations />} />
          <Route path="impact" element={<AdminImpact />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
