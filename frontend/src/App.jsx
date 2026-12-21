
import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import AdminLogin from "./admin/AdminLogin.jsx";
import AdminDashboard from "./admin/AdminDashboard.jsx";
import {
  Menu,
  X,
  ArrowUpRight,
  ArrowUp,
  Phone,
  CalendarDays,
  ShieldCheck,
  Heart,
  Users,
  CheckCircle2,
  Sparkles,
  Smile,
  Activity,
  Crown,
  MapPin,
} from "lucide-react";

import "./App.css";

const CLINIC_PHONE = "918806675838";
const CLINIC_PHONE_DISPLAY = "+91 88066 75838";

const dentistProfile = {
  name: "Dr. Girish Bhakta",
  qualification: "BDS – Nagpur University (1997)",
  registration: "Maharashtra State Dental Council: A-6952",
  role: "Dentist",
  description:
    "Providing dental care with a focus on patient comfort and oral health.",
};

const CLINIC_ADDRESS =
  "Sharada Dental Arcade, Shop No. 7/8/9, Janata Apt, near Udan Suzuki Showroom, Navghar Manikpur, Dindayal Nagar, Vasai West, Vasai-Virar, Maharashtra 401202";
const GOOGLE_MAPS_SEARCH_URL =
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent(CLINIC_ADDRESS);
const GOOGLE_MAPS_EMBED_URL =
  "https://www.google.com/maps?q=" +
  encodeURIComponent(CLINIC_ADDRESS) +
  "&output=embed";

const treatments = [
  {
    icon: Smile,
    number: "01",
    title: "Dental Check-ups",
    description:
      "Routine dental examinations and cleaning to help maintain healthy teeth and gums.",
  },
  {
    icon: Sparkles,
    number: "02",
    title: "Teeth Whitening",
    description:
      "Professional whitening options to help brighten your smile and improve its appearance.",
  },
  {
    icon: Activity,
    number: "03",
    title: "Root Canal Treatment",
    description:
      "Treatment for infected or damaged tooth pulp, with the aim of preserving the natural tooth.",
  },
  {
    icon: ShieldCheck,
    number: "04",
    title: "Dental Fillings",
    description:
      "Restorative care to repair teeth affected by cavities and minor damage.",
  },
  {
    icon: Heart,
    number: "05",
    title: "Braces & Aligners",
    description:
      "Orthodontic options designed to help improve tooth alignment and your bite.",
  },
  {
    icon: Crown,
    number: "06",
    title: "Crowns & Bridges",
    description:
      "Restorative solutions to protect damaged teeth or replace missing teeth.",
  },
];

const galleryImages = [
  {
    image:
      "https://www.cornerstonedentalclinicgh.com/assets/dental_chair_bg-BMYEKopU.png",
    title: "Modern DENTAL CLINIC",
    category: "Clinic Interior",
  },
  {
    image:
      "https://thanhnien.mediacdn.vn/Uploaded/minhnguyet/2016_01_06/bocrang_SANR.jpg?width=500",
    title: "Gentle Dental Treatment",
    category: "Patient Care",
  },
  {
    image:
      "https://images.squarespace-cdn.com/content/v1/674b0e5dff940356185b2d62/6422aae5-5dff-43dc-9007-1624b9b24336/clear-aligners.webp",
    title: "Clear Aligner Treatment",
    category: "Orthodontics",
  },
  {
    image:
      "https://cdn.prod.website-files.com/64672d06e81e1a5df80aaff6/64672d06e81e1a5df80ab063_Restorative%202.webp",
    title: "Personalised Consultation",
    category: "Patient Consultation",
  },
  {
    image:
      "https://www.kavo.com/sites/default/files/styles/mq_media_4_3_1400_xl_1_full/public/mq_acquia_dam/KaVo-Russia_Practice-Room9_20230711.jpg?itok=Pa74-8v9",
    title: "Advanced Dental Equipment",
    category: "Clinical Facilities",
  },
  {
    image:
      "https://southeasterndentalcenter.com/wp-content/uploads/2025/05/xHrzb1q-Imgur-1024x683.png",
    title: "Expert Dental Consultation",
    category: "Professional Care",
  },
];

function PublicHome() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [appointmentMessage, setAppointmentMessage] = useState("");
  const [appointmentMessageType, setAppointmentMessageType] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 500);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNavClick = (event) => {
    const href = event.currentTarget.getAttribute("href");

    if (!href || !href.startsWith("#")) {
      closeMenu();
      return;
    }

    const target = document.querySelector(href);

    if (!target) {
      closeMenu();
      return;
    }

    event.preventDefault();
    closeMenu();

    const header = document.querySelector(".site-header");
    const headerHeight = header?.getBoundingClientRect().height ?? 0;
    const targetPosition =
      target.getBoundingClientRect().top + window.scrollY - headerHeight - 8;

    window.history.replaceState(null, "", href);
    window.scrollTo({
      top: Math.max(0, targetPosition),
      behavior: "smooth",
    });
  };

  const whatsappMessage = encodeURIComponent(
    "Hello Shraddha Dental Clinic, I would like to enquire about an appointment."
  );

  const getTreatmentLink = (treatmentName) => {
    const message = encodeURIComponent(
      `Hello Shraddha Dental Clinic, I would like to enquire about ${treatmentName}.`
    );

    return `https://wa.me/${CLINIC_PHONE}?text=${message}`;
  };

  const handleAppointmentSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const details = Object.fromEntries(formData.entries());

    const phoneDigits = details.phone.replace(/\D/g, "");
    if (phoneDigits.length < 10 || phoneDigits.length > 13) {
      setAppointmentMessage("Please enter a valid phone number, including your area or country code if needed.");
      setAppointmentMessageType("error");
      return;
    }

    const appointmentData = {
      full_name: details.full_name.trim(),
      phone: details.phone.trim(),
      email: details.email.trim() || null,
      treatment: details.treatment,
      preferred_date: details.preferred_date,
      time_slot: details.time_slot || "No preference",
      notes: details.notes.trim() || null,
      whatsapp_enabled: true,
    };

    setIsSubmitting(true);
    setAppointmentMessage("");
    setAppointmentMessageType("");

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(appointmentData),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        const errorMessage = Array.isArray(result?.detail)
          ? result.detail.map((item) => item.msg).join(" ")
          : result?.detail || "We couldn't submit your request. Please try again.";

        throw new Error(errorMessage);
      }

      const submittedName = result?.full_name || appointmentData.full_name;
      setAppointmentMessage(
        `Thank you, ${submittedName}. Your appointment request has been received. Our team will contact you shortly.`
      );
      setAppointmentMessageType("success");
      form.reset();
    } catch (error) {
      setAppointmentMessage(
        error.message || "Unable to connect to the clinic. Please try again."
      );
      setAppointmentMessageType("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="website">
      {/* Top information bar */}
      <div className="top-strip">
        <span>Mon – Sat: 9:00 AM – 8:00 PM</span>

        <span className="top-message">
          Exceptional dental care. Beautiful, confident smiles.
        </span>

        <a href={`tel:+${CLINIC_PHONE}`} className="top-phone">
          <Phone size={14} />
          {CLINIC_PHONE_DISPLAY}
        </a>
      </div>

      {/* Navigation */}
      <header className="site-header">
        <a href="#home" className="brand" onClick={handleNavClick}>
          <div className="brand-symbol">S</div>

          <div className="brand-name">
            <span>SHRADDHA</span>
            <small>DENTAL CLINIC</small>
          </div>
        </a>

        <button
          className="mobile-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-controls="primary-navigation"
          aria-expanded={menuOpen}
          type="button"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav
          id="primary-navigation"
          className={menuOpen ? "navigation open" : "navigation"}
          aria-label="Main navigation"
        >
          <a href="#home" onClick={handleNavClick}>Home</a>
          <a href="#about" onClick={handleNavClick}>About Us</a>
          <a href="#treatments" onClick={handleNavClick}>Treatments</a>
          <a href="#dentist" onClick={handleNavClick}>Our Dentist</a>
          <a href="#gallery" onClick={handleNavClick}>Gallery</a>
          <a href="#contact" onClick={handleNavClick}>Contact</a>

          <a
            href="#appointment"
            className="nav-appointment"
            onClick={handleNavClick}
          >
            <CalendarDays size={17} />
            Book Appointment
            <ArrowUpRight size={16} />
          </a>
        </nav>
      </header>

      <main>
        {/* Hero section */}
        <section className="hero" id="home">
          <div className="hero-image" />
          <div className="hero-overlay" />

          <div className="hero-content">
            <div className="eyebrow">
              <span />
              YOUR SMILE, OUR PRIORITY
            </div>

            <h1>
              A healthier smile.
              <br />
              A <em>happier</em> you.
            </h1>

            <p className="hero-description">
              Experience thoughtful dental care in a comfortable,
              welcoming environment. Because your smile deserves
              nothing less than exceptional care.
            </p>

            <div className="hero-actions">
              <a href="#appointment" className="primary-button">
                <CalendarDays size={18} />
                Book Your Visit
                <ArrowUpRight size={17} />
              </a>

              <a
                href={`tel:+${CLINIC_PHONE}`}
                className="secondary-button"
              >
                <Phone size={17} />
                Call Our Clinic
              </a>
            </div>

            <div className="hero-trust">
              <div className="trust-item">
                <ShieldCheck size={34} />
                <span>
                  Safe & Hygienic
                  <small>Patient-focused environment</small>
                </span>
              </div>

              <div className="trust-item">
                <Heart size={34} />
                <span>
                  Patient-First Care
                  <small>Comfort at every step</small>
                </span>
              </div>

              <div className="trust-item">
                <Users size={34} />
                <span>
                  Care for Everyone
                  <small>All age groups</small>
                </span>
              </div>
            </div>
          </div>

          <div className="hero-caption">
            <span>Shraddha Dental Clinic</span>
            <span>CARE THAT MAKES YOU SMILE</span>
          </div>
        </section>

        {/* About section */}
        <section className="about-section" id="about">
          <div className="about-image">
            <img
              src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1100&q=85"
              alt="Modern dental clinic interior"
            />
          </div>

          <div className="about-content">
            <div className="section-eyebrow">
              <span />
              ABOUT Shraddha Dental Clinic
            </div>

            <h2>
              Modern Dental Care
              <br />
              for Every Smile
            </h2>

            <p>
              A welcoming dental care experience focused on
              comfort, prevention and personalized attention.
              Our aim is to help every patient feel confident
              about their oral health.
            </p>

            <ul className="about-points">
              <li><CheckCircle2 size={17} />Patient-focused approach</li>
              <li><CheckCircle2 size={17} />Focus on hygiene and safety</li>
              <li><CheckCircle2 size={17} />Care for patients of all ages</li>
            </ul>

            <a href="#contact" className="about-button">
              Know More About Us <ArrowUpRight size={16} />
            </a>
          </div>
        </section>

        {/* Treatments section */}
        <section className="treatments-section" id="treatments">
          <div className="treatments-heading">
            <div className="section-eyebrow">
              <span />
              WHAT WE OFFER
            </div>

            <h2>Complete Care for Your Smile</h2>

            <p>
              Explore our range of dental care services, designed
              around your oral health, comfort and individual needs.
            </p>
          </div>

          <div className="treatments-grid">
            {treatments.map((treatment) => {
              const TreatmentIcon = treatment.icon;

              return (
                <article
                  className="treatment-card"
                  key={treatment.number}
                >
                  <div className="treatment-card-top">
                    <div className="treatment-icon">
                      <TreatmentIcon size={25} strokeWidth={1.5} />
                    </div>

                    <span className="treatment-number">
                      {treatment.number}
                    </span>
                  </div>

                  <h3>{treatment.title}</h3>
                  <p>{treatment.description}</p>

                  <a
                    href={getTreatmentLink(treatment.title)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="treatment-link"
                  >
                    Enquire Now <ArrowUpRight size={16} />
                  </a>
                </article>
              );
            })}
          </div>

          <div className="treatments-footer">
            <p>
              Not sure which treatment you need? Speak with our clinic
              to discuss your concerns.
            </p>

            <a
              href={`https://wa.me/${CLINIC_PHONE}?text=${encodeURIComponent(
                "Hello Shraddha Dental Clinic, I would like help choosing the right dental treatment."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="treatments-button"
            >
              Talk to Our Team <ArrowUpRight size={16} />
            </a>
          </div>
        </section>

        {/* Dentist section */}
        <section className="dentist-section" id="dentist">
          <div className="dentist-image dentist-profile-placeholder" aria-label="Doctor profile">
            <div className="dentist-initials" aria-hidden="true">GB</div>
            <div className="dentist-image-label">
              <span>Dr. Girish Bhakta</span>
              <small>DENTAL SURGEON</small>
            </div>
          </div>

          <div className="dentist-content">
            <div className="section-eyebrow">
              <span />
              MEET OUR DENTIST
            </div>

            <h2>
              Your Smile Deserves
              <br />
              <em>Expert Care.</em>
            </h2>

            <h3>{dentistProfile.name}</h3>

            <p className="dentist-role">
              {dentistProfile.role}
            </p>

            <p className="dentist-description">
              {dentistProfile.description}
            </p>

            <div className="dentist-credentials">
              <div>
                <strong>{dentistProfile.qualification}</strong>
                <span>Professional Qualification</span>
              </div>

              <div>
                <strong>{dentistProfile.registration}</strong>
                <span>Registration detail listed publicly. </span>
              </div>
            </div>

            <a href="#appointment" className="dentist-button">
              Book a Consultation <ArrowUpRight size={16} />
            </a>
          </div>
        </section>

        {/* Gallery section */}
        <section className="gallery-section" id="gallery">
          <div className="gallery-heading">
            <div className="section-eyebrow">
              <span />
              A CLOSER LOOK
            </div>

            <h2>Inside Shraddha Dental Clinic</h2>

            <p>
              Take a look at our dental environment and the spaces
              that make a visit feel more comfortable.
            </p>
          </div>

          <div className="gallery-grid">
            {galleryImages.map((item, index) => (
              <article
                className={`gallery-card gallery-card-${index + 1}`}
                key={item.title}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                />

                <div className="gallery-card-overlay">
                  <span>{item.category}</span>
                  <h3>{item.title}</h3>
                  <ArrowUpRight size={20} />
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Contact section */}
        <section className="contact-section" id="contact">
          <div className="contact-heading">
            <div className="section-eyebrow">
              <span />
              GET IN TOUCH
            </div>

            <h2>We're Here for Your Smile</h2>

            <p>
              Have a question or need help with a dental concern?
              Get in touch with Shraddha Dental Clinic.
            </p>
          </div>

          <div className="contact-grid">
            <div className="contact-info">
              <div className="contact-item">
                <div className="contact-icon">
                  <Phone size={22} />
                </div>

                <div>
                  <span>CALL OUR CLINIC</span>
                  <a href={`tel:+${CLINIC_PHONE}`}>
                    {CLINIC_PHONE_DISPLAY}
                  </a>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon">
                  <Heart size={22} />
                </div>

                <div>
                  <span>WHATSAPP ENQUIRIES</span>
                  <a
                    href={`https://wa.me/${CLINIC_PHONE}?text=${whatsappMessage}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Chat with our team
                  </a>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon">
                  <MapPin size={22} />
                </div>

                <div>
                  <span>CLINIC ADDRESS</span>
                  <p>{CLINIC_ADDRESS}</p>
                  <a
                    href={GOOGLE_MAPS_SEARCH_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Get Directions
                  </a>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon">
                  <CalendarDays size={22} />
                </div>

                <div>
                  <span>OPENING HOURS</span>
                  <p>Monday – Saturday</p>
                  <p>9:00 AM – 8:00 PM</p>
                </div>
              </div>
            </div>
          </div>

          <div
            className="contact-map"
            style={{
              marginTop: "32px",
              width: "100%",
              overflow: "hidden",
              borderRadius: "16px",
              minHeight: "320px",
            }}
          >
            <iframe
              title="Shraddha Dental Clinic location on Google Maps"
              src={GOOGLE_MAPS_EMBED_URL}
              width="100%"
              height="320"
              style={{ border: 0, display: "block" }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </section>

        {/* Appointment section */}
        <section className="appointment-section" id="appointment">
          <div className="appointment-heading">
            <div className="section-eyebrow">
              <span />
              BOOK A VISIT
            </div>

            <h2>Request an Appointment</h2>
          </div>

          <form
            className="appointment-form"
            onSubmit={handleAppointmentSubmit}
          >
            <label>
              Full name
              <input
                name="full_name"
                type="text"
                placeholder="Enter your full name"
                required
              />
            </label>

            <label>
              Phone number
              <input
                name="phone"
                type="tel"
                placeholder="Enter your 10-digit phone number"
                inputMode="tel"
                autoComplete="tel"
                pattern="[0-9+()\s-]{10,16}"
                title="Enter a valid phone number with at least 10 digits"
                required
              />
            </label>

            <label>
              Email address
              <input
                name="email"
                type="email"
                placeholder="Enter your email (optional)"
              />
            </label>

            <label>
              Interested treatment
              <select name="treatment" defaultValue="" required>
                <option value="" disabled>
                  Select a treatment
                </option>

                {treatments.map((item) => (
                  <option key={item.number} value={item.title}>
                    {item.title}
                  </option>
                ))}

                <option value="Other">Other / Not sure</option>
              </select>
            </label>

            <label>
              Preferred date
              <input
                name="preferred_date"
                type="date"
                min={new Date().toLocaleDateString("en-CA")}
                required
              />
            </label>

            <label>
              Preferred time
              <select name="time_slot" defaultValue="">
                <option value="">No preference</option>
                <option>Morning</option>
                <option>Afternoon</option>
                <option>Evening</option>
              </select>
            </label>

            <label className="appointment-full">
              Additional message
              <textarea
                name="notes"
                rows="4"
                placeholder="Tell us briefly how we can help (optional)"
              />
            </label>

            <button
              className="appointment-submit"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Submit Appointment Request"}
              {!isSubmitting && <ArrowUpRight size={17} />}
            </button>

            {appointmentMessage && (
              <p
                className={`appointment-form-message ${appointmentMessageType}`}
                role="status"
                aria-live="polite"
              >
                {appointmentMessage}
              </p>
            )}
          </form>
        </section>

        {/* Floating WhatsApp button */}
        <a
          className="whatsapp-float"
          href={`https://wa.me/${CLINIC_PHONE}?text=${whatsappMessage}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Shraddha Dental Clinic on WhatsApp"
        >
          <Phone size={21} />
          <span>WhatsApp</span>
        </a>

        {showBackToTop && (
          <button
            className="back-to-top"
            style={{
              position: "fixed",
              right: "25px",
              bottom: "88px",
              zIndex: 1040,
              width: "46px",
              height: "46px",
              display: "grid",
              placeItems: "center",
              border: "1px solid #dce7eb",
              borderRadius: "50%",
              background: "#123047",
              color: "#ffffff",
              boxShadow: "0 4px 16px rgba(0, 0, 0, 0.16)",
            }}
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            title="Back to top"
          >
            <ArrowUp size={20} />
          </button>
        )}
      </main>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicHome />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
