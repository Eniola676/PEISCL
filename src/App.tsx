import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { RegistrationModal } from "./components/RegistrationModal";
import { ConfirmationModal } from "./components/ConfirmationModal";
import { ChatWidget } from "./components/ChatWidget";
import { PaymentModal } from "./components/PaymentModal";
import { Course, coursesData } from "./data/courses";
import { HomePage } from "./pages/HomePage";
import { CoursesPage } from "./pages/CoursesPage";
import { CourseDetailPage } from "./pages/CourseDetailPage";
import { CourseFinderPage } from "./pages/CourseFinderPage";
import { PrivacyPage } from "./pages/PrivacyPage";
import { PaymentCompletePage } from "./pages/PaymentCompletePage";

function App() {
  const [isRegistrationOpen, setIsRegistrationOpen] = useState(false);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<string>();
  const [whatsappLink, setWhatsappLink] = useState<string>();
  const [registeredCourse, setRegisteredCourse] = useState<Course>();
  const [registeredName, setRegisteredName] = useState<string>();
  const [paymentCourse, setPaymentCourse] = useState<Course>();
  const [paymentName, setPaymentName] = useState<string>();

  const handleRegisterClick = (courseName?: string) => {
    setSelectedCourse(courseName);
    setIsRegistrationOpen(true);
  };

  const handleRegistrationSuccess = (link: string, program: string, name: string) => {
    setWhatsappLink(link);
    setRegisteredCourse(coursesData.find((c) => c.title === program));
    setRegisteredName(name);
    setIsConfirmationOpen(true);
  };

  const handlePayClick = (course: Course, name?: string) => {
    setPaymentName(name);
    setPaymentCourse(course);
  };

  return (
    <BrowserRouter>
      <div className="bg-white">
        <Navbar onRegisterClick={() => handleRegisterClick()} />

        <Routes>
          <Route
            path="/"
            element={<HomePage onRegisterClick={() => handleRegisterClick()} />}
          />
          <Route
            path="/courses"
            element={<CoursesPage onRegisterClick={handleRegisterClick} onPayClick={handlePayClick} />}
          />
          <Route
            path="/courses/:slug"
            element={<CourseDetailPage onRegisterClick={handleRegisterClick} onPayClick={handlePayClick} />}
          />
          <Route path="/find-my-course" element={<CourseFinderPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/payment-complete" element={<PaymentCompletePage />} />
        </Routes>

        <Footer />

        <ChatWidget />

        {/* Modals */}
        <RegistrationModal
          isOpen={isRegistrationOpen}
          onClose={() => setIsRegistrationOpen(false)}
          selectedCourse={selectedCourse}
          onSuccess={handleRegistrationSuccess}
        />

        <ConfirmationModal
          isOpen={isConfirmationOpen}
          onClose={() => setIsConfirmationOpen(false)}
          whatsappLink={whatsappLink}
          course={registeredCourse}
          onPay={(course) => {
            setIsConfirmationOpen(false);
            handlePayClick(course, registeredName);
          }}
        />

        <PaymentModal
          isOpen={Boolean(paymentCourse)}
          onClose={() => setPaymentCourse(undefined)}
          course={paymentCourse}
          defaultName={paymentName}
        />
      </div>
    </BrowserRouter>
  );
}

export default App;
