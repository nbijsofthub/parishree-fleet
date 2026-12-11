"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { siteConfig, type FleetVehicle } from "@/src/config/site-config";
import { getTomorrowInIndia } from "@/src/lib/date-utils";

type FleetByType = Record<"airport" | "city" | "outstation" | "intercity", FleetVehicle[]>;

export function HomeExperience({
  fleetByType,
  initialTomorrow
}: {
  fleetByType: FleetByType;
  initialTomorrow: string;
}) {
  const [tomorrow, setTomorrow] = useState(initialTomorrow);
  const [selectedVehicle, setSelectedVehicle] = useState("");
  const [bookingNotice, setBookingNotice] = useState("");
  const [searchNotice, setSearchNotice] = useState("");
  const [bookingOpen, setBookingOpen] = useState(false);
  const [isBookingSending, setIsBookingSending] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [pickupLocation, setPickupLocation] = useState("Pune, Maharashtra");
  const [dropLocation, setDropLocation] = useState("Mumbai, Maharashtra");
  const [startDate, setStartDate] = useState(initialTomorrow);
  const [endDate, setEndDate] = useState(initialTomorrow);
  const [bookingDate, setBookingDate] = useState(initialTomorrow);

  const vehicles = Array.from(
    new Map(
      Object.values(fleetByType).flat().map((vehicle) => [vehicle.model, vehicle] as const)
    ).values()
  );

  useEffect(() => {
    const currentTomorrow = getTomorrowInIndia();
    setTomorrow(currentTomorrow);
    setStartDate(currentTomorrow);
    setEndDate(currentTomorrow);
    setBookingDate(currentTomorrow);
  }, []);

  useEffect(() => {
    if (!bookingOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isBookingSending) setBookingOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [bookingOpen, isBookingSending]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearchNotice(
      `Explore ${vehicles.length} vehicle options for ${pickupLocation.trim()} to ${dropLocation.trim()}.`
    );
    document.getElementById("fleet")?.scrollIntoView({ behavior: "smooth" });
  }

  async function handleBookingSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBookingSending) return;

    const formElement = event.currentTarget;
    const formData = new FormData(formElement);
    const payload = Object.fromEntries(
      Array.from(formData.entries(), ([key, value]) => [key, String(value)])
    );
    payload.enquiryAbout = selectedVehicle || "General journey enquiry";

    setBookingNotice("");
    setIsBookingSending(true);

    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        const message =
          isResponseObject(result) && typeof result.error === "string"
            ? result.error
            : "We couldn't send your enquiry right now. Please try again.";
        setBookingNotice(message);
        return;
      }

      if (!isResponseObject(result) || result.success !== true) {
        setBookingNotice("We couldn't confirm that your enquiry was sent. Please try again.");
        return;
      }

      formElement.reset();
      setBookingDate(tomorrow);
      setBookingNotice("");
      setBookingOpen(false);
      setBookingSuccess(true);
    } catch (error) {
      console.error("Failed to submit homepage enquiry.", error);
      setBookingNotice("We couldn't reach the email service. Please try again in a moment.");
    } finally {
      setIsBookingSending(false);
    }
  }

  function openBooking(vehicleName: string) {
    setSelectedVehicle(vehicleName);
    setBookingNotice("");
    setBookingSuccess(false);
    setBookingDate(tomorrow);
    setBookingOpen(true);
  }

  function closeBooking() {
    if (isBookingSending) return;
    setBookingOpen(false);
  }

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">PariShree Tours &amp; Travels · Pune</span>
          <h1>Arrive well.<br /><em>Travel beautifully.</em></h1>
          <p>Thoughtful car journeys, trusted drivers, and the freedom to go wherever the day takes you.</p>
          <div className="hero-actions">
            <a className="btn-primary" href="#booking">Plan your journey <span aria-hidden="true">→</span></a>
            <Link className="btn-primary btn-outline" href="/services">Explore our services</Link>
          </div>
        </div>
        <div className="hero-drive" aria-hidden="true">
          <div className="hero-road" />
          <svg className="hero-car" viewBox="0 0 220 64" focusable="false">
            <defs>
              <linearGradient id="hero-low-beam" x1="154" y1="0" x2="220" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#fff1b8" stopOpacity=".42" />
                <stop offset="1" stopColor="#fff1b8" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="hero-high-beam" x1="154" y1="0" x2="220" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#fff0b0" stopOpacity=".68" />
                <stop offset="1" stopColor="#fff0b0" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="hero-car-paint" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#f1e7d2" />
                <stop offset="1" stopColor="#b6a47e" />
              </linearGradient>
            </defs>
            <path className="hero-beam-low" d="m155 37 65-10v24l-65-7z" fill="url(#hero-low-beam)" />
            <path className="hero-beam-high" d="m155 37 65-22v39l-65-10z" fill="url(#hero-high-beam)" />
            <ellipse cx="88" cy="59" rx="76" ry="3" fill="rgba(0,0,0,.24)" />
            <path d="M14 43q0-5 7-7l13-2 14-13q6-6 17-6h34q12 0 20 7l15 13 21 4q8 2 9 9v5H12v-5q0-3 2-5Z" fill="url(#hero-car-paint)" />
            <path d="m50 33 11-12q2-3 7-3h27v15H50Zm49-15h10q7 1 12 7l9 8h-31Z" fill="#263a34" />
            <path d="M99 19v14M45 37h67" fill="none" stroke="#84795f" strokeWidth="1.2" />
            <path d="m16 39 8-2-1 4-7 2Z" fill="#d76154" />
            <path d="m154 37 8 2 1 4-9-1Z" fill="#fff7d5" />
            <path d="M31 35q4-1 7 2l-2 3-8-1Zm94-1 6 2 4 5-9-1Z" fill="#dfcfac" />
            <circle cx="45" cy="51" r="10" fill="#17241f" />
            <circle cx="45" cy="51" r="6" fill="#c6c8c0" />
            <circle cx="45" cy="51" r="2" fill="#59645d" />
            <circle cx="132" cy="51" r="10" fill="#17241f" />
            <circle cx="132" cy="51" r="6" fill="#c6c8c0" />
            <circle cx="132" cy="51" r="2" fill="#59645d" />
          </svg>
        </div>
        <div className="hero-note">
          <span className="hero-note-mark" aria-hidden="true">✦</span>
          <span><strong>Every mile, considered.</strong>Comfort is in the details.</span>
        </div>
      </section>

      <div className="booking-container" id="booking">
        <div className="booking-body">
          <form onSubmit={handleSearch}>
            <div className="booking-heading">
              <h2>Where will the road take you?</h2>
              <p>Choose your pickup, destination, and travel dates.</p>
            </div>
            <div className="form-grid booking-search-grid">
              <div className="input-box booking-pickup">
                <label htmlFor="pickup">Pickup location</label>
                <div className="input-field">
                  <span className="booking-location-icon" aria-hidden="true">⌖</span>
                  <input
                    id="pickup"
                    name="pickup"
                    list="booking-locations"
                    value={pickupLocation}
                    onChange={(event) => setPickupLocation(event.target.value)}
                    placeholder="Enter pickup location"
                    required
                  />
                  {pickupLocation && (
                    <button
                      type="button"
                      className="clear-btn"
                      aria-label="Clear pickup location"
                      onClick={() => setPickupLocation("")}
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
              <button
                className="swap-locations"
                type="button"
                aria-label="Swap pickup and drop locations"
                onClick={() => {
                  setPickupLocation(dropLocation);
                  setDropLocation(pickupLocation);
                }}
              >
                <span aria-hidden="true">⇄</span>
              </button>
              <div className="input-box booking-drop">
                <label htmlFor="dropoff">Drop location</label>
                <div className="input-field">
                  <span className="booking-location-icon" aria-hidden="true">⌖</span>
                  <input
                    id="dropoff"
                    name="dropoff"
                    list="booking-locations"
                    value={dropLocation}
                    onChange={(event) => setDropLocation(event.target.value)}
                    placeholder="Enter drop location"
                    required
                  />
                  {dropLocation && (
                    <button
                      type="button"
                      className="clear-btn"
                      aria-label="Clear drop location"
                      onClick={() => setDropLocation("")}
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
              <label className="date-box booking-start-date">
                <span>Start Date</span>
                <input
                  type="date"
                  aria-label="Start date"
                  min={tomorrow}
                  value={startDate}
                  required
                  onChange={(event) => {
                    const nextStartDate = event.target.value;
                    setStartDate(nextStartDate);
                    if (endDate < nextStartDate) setEndDate(nextStartDate);
                  }}
                />
              </label>
              <label className="date-box booking-end-date">
                <span>End Date</span>
                <input
                  type="date"
                  aria-label="End date"
                  min={startDate || tomorrow}
                  value={endDate}
                  required
                  onChange={(event) => setEndDate(event.target.value)}
                />
              </label>
              <datalist id="booking-locations">
                <option value="Pune, Maharashtra" />
                <option value="Mumbai, Maharashtra" />
                <option value="Nashik, Maharashtra" />
                <option value="Pune Airport, Lohegaon" />
                <option value="Pune Railway Station" />
                <option value="Star - Bhekrai Nagar, Fursungi" />
              </datalist>
              <button type="submit" className="submit-btn booking-search-submit">
                Find your ride <span aria-hidden="true">→</span>
              </button>
            </div>
            {searchNotice && <p className="form-status" role="status">{searchNotice}</p>}
          </form>
        </div>
        <div className="bottom-accent-bar" />
      </div>

      <section id="fleet" className="section">
        <div className="section-heading">
          <span className="eyebrow">Your journey, your way</span>
          <h2>Find your perfect ride.</h2>
          <p>From quick city rides to long-distance comfort, discover a vehicle that fits the way you travel.</p>
        </div>
        {vehicles.length ? (
          <div className="fleet-grid">
            {vehicles.map((vehicle) => (
              <article className="car-card" key={vehicle.id}>
                <div className="vehicle-image">
                  <img src={vehicle.image || vehicle.image_path || ""} alt={vehicle.model} width={600} height={400} loading="lazy" decoding="async" />
                  <span className="vehicle-label">{vehicle.segment}</span>
                </div>
                <div className="car-details">
                  <h3>{vehicle.model}</h3>
                  <div className="car-features"><span>{vehicle.capacity}</span><span>Professional chauffeur</span></div>
                  <div className="car-price">
                    <span className="price-tag">₹{vehicle.rate_per_day} <small>/ day</small></span>
                    <button className="btn-secondary" type="button" onClick={() => openBooking(vehicle.model)}>Enquire <span aria-hidden="true">→</span></button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p>No vehicles are listed right now. Please contact us to discuss your journey.</p>
        )}
      </section>

      <div className="routes-section">
        <section className="section">
          <div className="section-heading">
            <span className="eyebrow">A few favorite routes</span>
            <h2>Made for the open road.</h2>
            <p>Popular outstation journeys, made more comfortable from the very first kilometre.</p>
          </div>
          <div className="fleet-grid route-grid">
            {siteConfig.popularRoutes.map((route) => (
              <article className="car-card route-card" key={route.name}>
                <div className="vehicle-image">
                  <img src={route.image} alt={`Car journey route: ${route.name}`} width={600} height={400} loading="lazy" decoding="async" />
                  <span className="vehicle-label">Popular route</span>
                </div>
                <div className="car-details">
                  <h3>{route.name}</h3>
                  <div className="car-features"><span>One-way from</span><span>{route.duration}</span></div>
                  <div className="car-price">
                    <span className="price-tag">{route.price}</span>
                    <button className="btn-secondary" type="button" onClick={() => openBooking(route.name)}>Enquire <span aria-hidden="true">→</span></button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      <section className="section">
        <div className="trust-strip" aria-label="Our service highlights">
          <div className="trust-item"><strong>500+</strong><span>Verified vehicles</span></div>
          <div className="trust-item"><strong>50+</strong><span>Cities covered</span></div>
          <div className="trust-item"><strong>24/7</strong><span>Travel assistance</span></div>
          <div className="trust-item"><strong>On time</strong><span>Every time we can</span></div>
        </div>
        <div className="cta-band">
          <div>
            <h2>Planning something special?</h2>
            <p>Tell us where you’re headed and we’ll help make the journey yours.</p>
          </div>
          <Link className="btn-primary" href="/quotation">Request a quotation <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <div
        className={`modal${bookingOpen ? " open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-title"
        aria-hidden={!bookingOpen}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget && !isBookingSending) closeBooking();
        }}
      >
        <div className="modal-content">
          <button className="modal-close" type="button" aria-label="Close booking form" onClick={closeBooking} disabled={isBookingSending}>×</button>
          <span className="eyebrow">Let’s make it happen</span>
          <h2 id="booking-title">Enquire about{selectedVehicle ? ` ${selectedVehicle}` : " your ride"}</h2>
          <form className="booking-form-modal" onSubmit={handleBookingSubmit}>
            <div className="form-group"><label htmlFor="booking-name">Full name</label><div className="input-icon"><span aria-hidden="true">✦</span><input id="booking-name" name="name" autoComplete="name" required /></div></div>
            <div className="form-group"><label htmlFor="booking-phone">Phone number</label><div className="input-icon"><span aria-hidden="true">↗</span><input id="booking-phone" name="phone" type="tel" autoComplete="tel" required minLength={10} maxLength={10} pattern="[0-9]{10}" /></div></div>
            <div className="form-group"><label htmlFor="booking-email">Email</label><div className="input-icon"><span aria-hidden="true">@</span><input id="booking-email" name="email" type="email" autoComplete="email" required /></div></div>
            <div className="form-group"><label htmlFor="booking-pickup">Pickup location</label><div className="input-icon"><span aria-hidden="true">•</span><input id="booking-pickup" name="pickup" required /></div></div>
            <div className="form-group"><label htmlFor="booking-drop">Drop location</label><div className="input-icon"><span aria-hidden="true">•</span><input id="booking-drop" name="drop" required /></div></div>
            <div className="form-group"><label htmlFor="booking-date">Travel date</label><div className="input-icon"><span aria-hidden="true">•</span><input id="booking-date" name="travelDate" type="date" min={tomorrow} value={bookingDate} onChange={(event) => setBookingDate(event.target.value)} required /></div></div>
            <button type="submit" className="btn-primary" disabled={isBookingSending} aria-busy={isBookingSending}>
              {isBookingSending ? (
                <>
                  <span className="button-spinner" aria-hidden="true" />
                  Sending enquiry...
                </>
              ) : (
                <>
                  Send enquiry <span aria-hidden="true">→</span>
                </>
              )}
            </button>
          </form>
          {bookingNotice && <p className="form-status" role="alert">{bookingNotice}</p>}
        </div>
      </div>
      {bookingSuccess && (
        <div className="booking-success-toast" role="status">
          <span className="booking-success-icon" aria-hidden="true">✓</span>
          <p>
            <strong>Thank you!</strong>
            <span>We’ve received your enquiry. Our team will contact you soon.</span>
          </p>
          <button
            type="button"
            aria-label="Dismiss enquiry confirmation"
            onClick={() => setBookingSuccess(false)}
          >
            ×
          </button>
        </div>
      )}
    </>
  );
}

function isResponseObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
