"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { siteConfig, type FleetVehicle } from "@/src/config/site-config";
import { getTomorrowInIndia } from "@/src/lib/date-utils";
import type { GoogleRating } from "@/src/lib/google-rating";
import { LocationAutocomplete } from "@/app/components/location-autocomplete";
import { WhatsAppButton } from "@/app/components/whatsapp-button";

type FleetByType = Record<"airport" | "city" | "outstation" | "intercity", FleetVehicle[]>;
type FleetCategory = "all" | "hatchback" | "sedan" | "mpv" | "electric" | "large";
type VehiclePreferenceOption = {
  value: string;
  label: string;
  detail: string;
  kind: "recommend" | "category" | "vehicle";
  image?: string;
};

const BOOKING_SUCCESS_AUTO_DISMISS_MS = 8000;

const fleetFilters: { value: FleetCategory; label: string }[] = [
  { value: "all", label: "All vehicles" },
  { value: "hatchback", label: "Hatchbacks" },
  { value: "sedan", label: "Sedans" },
  { value: "mpv", label: "MPVs (7 seater)" },
  { value: "electric", label: "Electric" },
  { value: "large", label: "Mass passenger" }
];

export function HomeExperience({
  fleetByType,
  googleRating,
  initialTomorrow
}: {
  fleetByType: FleetByType;
  googleRating: GoogleRating;
  initialTomorrow: string;
}) {
  const [tomorrow, setTomorrow] = useState(initialTomorrow);
  const [serviceMode, setServiceMode] = useState<"pick-drop" | "self-drive">("pick-drop");
  const [tripType, setTripType] = useState<"one-way" | "round-trip">("round-trip");
  const [fleetCategory, setFleetCategory] = useState<FleetCategory>("all");
  const [vehiclePreference, setVehiclePreference] = useState("");
  const [vehicleSearch, setVehicleSearch] = useState("");
  const [vehiclePickerOpen, setVehiclePickerOpen] = useState(false);
  const [activeVehicleOptionIndex, setActiveVehicleOptionIndex] = useState(0);
  const [selectedVehicle, setSelectedVehicle] = useState("");
  const [bookingNotice, setBookingNotice] = useState("");
  const [bookingOpen, setBookingOpen] = useState(false);
  const [isBookingSending, setIsBookingSending] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingSuccessKey, setBookingSuccessKey] = useState(0);
  const [pickupLocation, setPickupLocation] = useState("Pune, Maharashtra");
  const [dropLocation, setDropLocation] = useState("Mumbai, Maharashtra");
  const [startDate, setStartDate] = useState(initialTomorrow);
  const [endDate, setEndDate] = useState(initialTomorrow);
  const [bookingDate, setBookingDate] = useState(initialTomorrow);
  const [bookingReturnDate, setBookingReturnDate] = useState(initialTomorrow);
  const bookingModalRef = useRef<HTMLDivElement>(null);
  const bookingTriggerRef = useRef<HTMLElement | null>(null);

  const vehicles = Array.from(
    new Map(
      Object.values(fleetByType).flat().map((vehicle) => [vehicle.model, vehicle] as const)
    ).values()
  );
  const visibleVehicles = vehicles.filter((vehicle) => {
    const segment = vehicle.segment.toLowerCase();
    switch (fleetCategory) {
      case "hatchback":
        return segment.includes("hatchback");
      case "sedan":
        return segment.includes("sedan");
      case "mpv":
        return segment.includes("mpv");
      case "electric":
        return vehicle.powertrain.toLowerCase() === "electric";
      case "large":
        return segment.includes("mass passenger");
      default:
        return true;
    }
  });
  const vehiclePreferenceLabel = getVehiclePreferenceLabel(vehiclePreference);
  const vehiclePreferenceOptions: VehiclePreferenceOption[] = [
    {
      value: "",
      label: "Let us recommend",
      detail: "No vehicle preference",
      kind: "recommend"
    },
    ...siteConfig.booking.vehicleCategories
      .filter((category) => category.value !== "all")
      .map((category) => {
        const categoryVehicle = vehicles.find((vehicle) =>
          category.value === "electric"
            ? vehicle.powertrain.toLowerCase() === "electric"
            : vehicle.segment.toLowerCase().includes(category.value.replace("-", " "))
        );
        return {
          value: `category:${category.value}`,
          label: category.value === "electric" ? "Any electric vehicle" : `Any ${category.label}`,
          detail: "Vehicle category",
          kind: "category" as const,
          image: categoryVehicle?.image || categoryVehicle?.image_path
        };
      }),
    ...vehicles.map((vehicle) => ({
      value: `vehicle:${vehicle.model}`,
      label: vehicle.model,
      detail: `${vehicle.segment} · ${vehicle.capacity} · ${vehicle.powertrain}`,
      kind: "vehicle" as const,
      image: vehicle.image || vehicle.image_path
    }))
  ];
  const selectedVehicleOption = vehiclePreferenceOptions.find(
    (option) => option.value === vehiclePreference
  );
  const vehicleSearchQuery = vehicleSearch.trim().toLowerCase();
  const filteredVehiclePreferenceOptions = vehiclePreferenceOptions.filter((option) =>
    `${option.label} ${option.detail}`.toLowerCase().includes(vehicleSearchQuery)
  );
  const groupedVehiclePreferenceOptions = [
    {
      label: "Recommendation",
      options: filteredVehiclePreferenceOptions.filter((option) => option.kind === "recommend")
    },
    {
      label: "Vehicle categories",
      options: filteredVehiclePreferenceOptions.filter((option) => option.kind === "category")
    },
    {
      label: "Specific cars",
      options: filteredVehiclePreferenceOptions.filter((option) => option.kind === "vehicle")
    }
  ];
  let nextVehicleOptionIndex = 0;
  const indexedVehiclePreferenceGroups = groupedVehiclePreferenceOptions
    .filter((group) => group.options.length > 0)
    .map((group) => {
      const startIndex = nextVehicleOptionIndex;
      nextVehicleOptionIndex += group.options.length;
      return { ...group, startIndex };
    });
  const getBookingWhatsAppMessage = (formData: FormData) => {
    const getValue = (name: string) => {
      const value = formData.get(name);
      return typeof value === "string" && value.trim() ? value.trim() : "Not provided";
    };
    const isSelfDrive = getValue("serviceMode") === "self-drive";
    const travelDate = getValue("travelDate");
    const returnDate = getValue("returnDate");

    return [
      `Hello ${siteConfig.company.companyName},`,
      `I would like to enquire about ${selectedVehicle || vehiclePreferenceLabel}.`,
      "",
      "Contact details",
      `Name: ${getValue("name")}`,
      `Phone: ${getValue("phone")}`,
      `Email: ${getValue("email")}`,
      "",
      "Trip details",
      `Service: ${isSelfDrive ? "Self Drive rental" : `Pick & Drop · ${tripType === "round-trip" ? "Round trip" : "One way"}`}`,
      ...(isSelfDrive
        ? [`Pickup & return city: ${getValue("pickup")}`]
        : [`Pickup: ${getValue("pickup")}`, `Drop: ${getValue("drop")}`]),
      `Travel date: ${travelDate === "Not provided" ? travelDate : formatBookingDate(travelDate)}`,
      `Return date: ${returnDate === "Not provided" ? "Not applicable" : formatBookingDate(returnDate)}`,
      `Vehicle preference: ${selectedVehicle || vehiclePreferenceLabel}`
    ].join("\n");
  };

  useEffect(() => {
    const currentTomorrow = getTomorrowInIndia();
    setTomorrow(currentTomorrow);
    setStartDate(currentTomorrow);
    setEndDate(currentTomorrow);
    setBookingDate(currentTomorrow);
    setBookingReturnDate(currentTomorrow);
  }, []);

  useEffect(() => {
    if (!bookingOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isBookingSending) {
        bookingTriggerRef.current?.focus();
        setBookingOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [bookingOpen, isBookingSending]);

  useEffect(() => {
    if (!bookingSuccess) return;

    const timer = window.setTimeout(() => {
      setBookingSuccess(false);
    }, BOOKING_SUCCESS_AUTO_DISMISS_MS);

    return () => window.clearTimeout(timer);
  }, [bookingSuccess, bookingSuccessKey]);

  useEffect(() => {
    if (!bookingOpen) return;
    bookingModalRef.current
      ?.querySelector<HTMLInputElement>('input:not([type="hidden"])')
      ?.focus();
  }, [bookingOpen]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    bookingTriggerRef.current = event.currentTarget.querySelector<HTMLButtonElement>(
      ".booking-search-submit"
    );
    setSelectedVehicle("");
    setBookingNotice("");
    setBookingSuccess(false);
    setBookingDate(startDate);
    setBookingReturnDate(
      serviceMode === "self-drive" || tripType === "round-trip" ? endDate : ""
    );
    setBookingOpen(true);
  }

  async function handleBookingSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBookingSending) return;

    const formElement = event.currentTarget;
    const formData = new FormData(formElement);
    const payload = Object.fromEntries(
      Array.from(formData.entries(), ([key, value]) => [key, String(value)])
    );
    const serviceDescription =
      serviceMode === "self-drive"
        ? "Self Drive rental (return to pickup city)"
        : `Pick & Drop (${tripType === "round-trip" ? "round trip" : "one way"})`;
    payload.enquiryAbout = `${serviceDescription} · ${selectedVehicle || vehiclePreferenceLabel}`;
    payload.returnDate = bookingReturnDate;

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
      setBookingReturnDate(tomorrow);
      setBookingNotice("");
      bookingTriggerRef.current?.focus();
      setBookingOpen(false);
      setBookingSuccess(true);
      setBookingSuccessKey((key) => key + 1);
    } catch (error) {
      console.error("Failed to submit homepage enquiry.", error);
      setBookingNotice("We couldn't reach the email service. Please try again in a moment.");
    } finally {
      setIsBookingSending(false);
    }
  }

  function openBooking(vehicleName: string, trigger: HTMLButtonElement) {
    bookingTriggerRef.current = trigger;
    setServiceMode("pick-drop");
    setSelectedVehicle(vehicleName);
    setBookingNotice("");
    setBookingSuccess(false);
    setBookingDate(startDate);
    setBookingReturnDate(tripType === "round-trip" ? endDate : "");
    setBookingOpen(true);
  }

  function closeBooking() {
    if (isBookingSending) return;
    bookingTriggerRef.current?.focus();
    setBookingOpen(false);
  }

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">PariShree Tours &amp; Travels · Pune</span>
          <h1>Arrive well.<br /><em>Travel beautifully.</em></h1>
          <p>Travel across Pune and all India with neat, clean vehicles, professional drivers, and self-drive options for short or long journeys.</p>
          <div className="hero-actions">
            <a className="btn-primary" href="#booking">Plan your journey <span aria-hidden="true">→</span></a>
            <Link className="btn-primary btn-outline" href="/services">Explore our services</Link>
          </div>
          <a
            className="hero-google-rating"
            href={
              googleRating.profileUrl ||
              "https://www.google.com/maps/search/?api=1&query=PariShree%20Tours%20%26%20Travels%20Pune"
            }
            target="_blank"
            rel="noopener noreferrer"
            aria-label={
              googleRating.rating > 0
                ? `Rated ${googleRating.rating.toFixed(1)} out of 5 from ${googleRating.reviewCount} Google reviews. Read our Google reviews`
                : "View PariShree Tours & Travels on Google"
            }
          >
            {googleRating.rating > 0 ? (
              <>
                <span className="google-rating-stars" aria-hidden="true">
                  ★★★★★
                  <span
                    className="google-rating-stars-fill"
                    style={{ width: `${(googleRating.rating / 5) * 100}%` }}
                  >
                    ★★★★★
                  </span>
                </span>
                <strong>{googleRating.rating.toFixed(1)}</strong>
                <span>
                  {googleRating.reviewCount > 0
                    ? `${googleRating.reviewCount.toLocaleString("en-IN")} Google reviews`
                    : "Google reviews"}
                </span>
              </>
            ) : (
              <strong>View our Google reviews</strong>
            )}
          </a>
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
          <span><strong>Every mile, considered.</strong>Comfort is in the details.</span>
        </div>
      </section>

      <section className="booking-intro" aria-labelledby="booking-intro-title">
        <div className="booking-intro-mark" aria-hidden="true">
          <svg viewBox="0 0 48 48">
            <path d="M12 36h8c6 0 10-4 10-10V12" />
            <path d="m24 18 6-6 6 6" />
            <circle cx="12" cy="36" r="4" />
            <circle cx="30" cy="12" r="4" />
          </svg>
        </div>
        <div className="booking-intro-copy">
          <span className="eyebrow">PariShree · Travel your way</span>
          <h2 id="booking-intro-title">How would you like to travel?</h2>
          <p>Local rides, long-distance trips and journeys across India.</p>
        </div>
        <ul className="booking-intro-points" aria-label="PariShree travel highlights">
          <li><span aria-hidden="true">✓</span>Clean cars</li>
          <li><span aria-hidden="true">✓</span>Professional drivers</li>
        </ul>
      </section>

      <div className="booking-container" id="booking">
        <div className="booking-body">
          <form onSubmit={handleSearch}>
            <div className="booking-mode-switch" role="group" aria-label="Choose a rental service">
              <button
                type="button"
                className="booking-mode-option"
                aria-pressed={serviceMode === "pick-drop"}
                onClick={() => setServiceMode("pick-drop")}
              >
                <span className="booking-mode-icon" aria-hidden="true">⌖</span>
                <span><strong>Pick &amp; Drop</strong><small>Travel with a professional driver</small></span>
              </button>
              <button
                type="button"
                className="booking-mode-option"
                aria-pressed={serviceMode === "self-drive"}
                onClick={() => {
                  setServiceMode("self-drive");
                  if (endDate <= startDate) setEndDate(getNextIsoDate(startDate));
                }}
              >
                <span className="booking-mode-icon" aria-hidden="true">↗</span>
                <span><strong>Self Drive</strong><small>Take the wheel on your own schedule</small></span>
              </button>
            </div>

            {serviceMode === "pick-drop" ? (
              <>
                <div className="booking-form-intro">
                  <div><strong>PariShree-driven journey</strong><span>Tell us where to pick you up and drop you off.</span></div>
                  <div className="booking-trip-toggle" role="group" aria-label="Pick & Drop trip type">
                    <button type="button" aria-pressed={tripType === "one-way"} onClick={() => setTripType("one-way")}>One way</button>
                    <button type="button" aria-pressed={tripType === "round-trip"} onClick={() => setTripType("round-trip")}>Round trip</button>
                  </div>
                </div>
                <div className={`booking-fields-grid ${tripType === "round-trip" ? "booking-fields-pick-drop" : "booking-fields-one-way"}`}>
                  <div className="input-box booking-pickup">
                    <label htmlFor="pickup">Pickup location</label>
                    <div className="input-field">
                      <span className="booking-location-icon" aria-hidden="true">⌖</span>
                      <LocationAutocomplete
                        id="pickup"
                        name="pickup"
                        value={pickupLocation}
                        onChange={setPickupLocation}
                        placeholder="Enter pickup location"
                        required
                      />
                      {pickupLocation && (
                        <button type="button" className="clear-btn" aria-label="Clear pickup location" onClick={() => setPickupLocation("")}>×</button>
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
                    <span aria-hidden="true">⇄</span><span className="swap-label">Swap</span>
                  </button>
                  <div className="input-box booking-drop">
                    <label htmlFor="dropoff">Drop location</label>
                    <div className="input-field">
                      <span className="booking-location-icon" aria-hidden="true">⌖</span>
                      <LocationAutocomplete
                        id="dropoff"
                        name="dropoff"
                        value={dropLocation}
                        onChange={setDropLocation}
                        placeholder="Enter drop location"
                        required
                      />
                      {dropLocation && (
                        <button type="button" className="clear-btn" aria-label="Clear drop location" onClick={() => setDropLocation("")}>×</button>
                      )}
                    </div>
                  </div>
                  <label className="date-box booking-start-date">
                    <span>Pickup date</span>
                    <input
                      type="date"
                      aria-label="Pickup date"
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
                  {tripType === "round-trip" && (
                    <label className="date-box booking-end-date">
                      <span>Return date</span>
                      <input
                        type="date"
                        aria-label="Return date"
                        min={startDate || tomorrow}
                        value={endDate}
                        required
                        onChange={(event) => setEndDate(event.target.value)}
                      />
                    </label>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="booking-form-intro">
                  <div><strong>Your car, your route</strong><span>Choose your pickup and return dates. The car must be returned to the pickup city.</span></div>
                </div>
                <div className="booking-fields-grid booking-fields-self-drive">
                  <div className="input-box booking-pickup">
                    <label htmlFor="self-drive-city">Pickup city</label>
                    <div className="input-field">
                      <span className="booking-location-icon" aria-hidden="true">⌖</span>
                      <LocationAutocomplete
                        id="self-drive-city"
                        name="pickupCity"
                        value={pickupLocation}
                        onChange={setPickupLocation}
                        placeholder="Choose your pickup city"
                        required
                      />
                      {pickupLocation && (
                        <button type="button" className="clear-btn" aria-label="Clear pickup city" onClick={() => setPickupLocation("")}>×</button>
                      )}
                    </div>
                  </div>
                  <label className="date-box booking-start-date">
                    <span>Pickup date</span>
                    <input
                      type="date"
                      aria-label="Pickup date"
                      min={tomorrow}
                      value={startDate}
                      required
                      onChange={(event) => {
                        const nextStartDate = event.target.value;
                        setStartDate(nextStartDate);
                        if (endDate <= nextStartDate) setEndDate(getNextIsoDate(nextStartDate));
                      }}
                    />
                  </label>
                  <label className="date-box booking-end-date">
                    <span>Return date</span>
                    <input
                      type="date"
                      aria-label="Return date"
                      min={getNextIsoDate(startDate || tomorrow)}
                      value={endDate}
                      required
                      onChange={(event) => setEndDate(event.target.value)}
                    />
                  </label>
                </div>
              </>
            )}
            <div className="booking-preference-row">
              <div className="booking-preference-main">
            <div className="input-box booking-vehicle-choice">
              <label htmlFor="booking-vehicle">Vehicle preference</label>
              <div
                className="booking-vehicle-picker"
                onBlur={(event) => {
                  if (
                    event.relatedTarget instanceof Node &&
                    event.currentTarget.contains(event.relatedTarget)
                  ) {
                    return;
                  }
                  setVehiclePickerOpen(false);
                  setVehicleSearch("");
                }}
              >
                <div className="booking-vehicle-search">
                  <svg className="booking-vehicle-search-icon" viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="10.8" cy="10.8" r="6.3" />
                    <path d="m15.4 15.4 4.1 4.1" />
                  </svg>
                  <input
                    id="booking-vehicle"
                    type="text"
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded={vehiclePickerOpen}
                    aria-haspopup="listbox"
                    aria-controls="booking-vehicle-options"
                    aria-activedescendant={
                      vehiclePickerOpen && filteredVehiclePreferenceOptions[activeVehicleOptionIndex]
                        ? `booking-vehicle-option-${activeVehicleOptionIndex}`
                        : undefined
                    }
                    aria-describedby="booking-vehicle-help"
                    autoComplete="off"
                    placeholder="Search by car or category"
                    value={
                      vehiclePickerOpen
                        ? vehicleSearch
                        : vehiclePreference
                          ? vehiclePreferenceLabel
                          : ""
                    }
                    onFocus={() => {
                      setVehiclePickerOpen(true);
                      setVehicleSearch("");
                      setActiveVehicleOptionIndex(0);
                    }}
                    onClick={() => setVehiclePickerOpen(true)}
                    onChange={(event) => {
                      setVehicleSearch(event.target.value);
                      setVehiclePickerOpen(true);
                      setActiveVehicleOptionIndex(0);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "ArrowDown") {
                        event.preventDefault();
                        setVehiclePickerOpen(true);
                        setActiveVehicleOptionIndex((currentIndex) =>
                          vehiclePickerOpen
                            ? Math.min(
                                currentIndex + 1,
                                Math.max(filteredVehiclePreferenceOptions.length - 1, 0)
                              )
                            : 0
                        );
                      } else if (event.key === "ArrowUp") {
                        event.preventDefault();
                        setVehiclePickerOpen(true);
                        setActiveVehicleOptionIndex((currentIndex) =>
                          vehiclePickerOpen
                            ? Math.max(currentIndex - 1, 0)
                            : Math.max(filteredVehiclePreferenceOptions.length - 1, 0)
                        );
                      } else if (event.key === "Enter" && vehiclePickerOpen) {
                        event.preventDefault();
                        const activeOption =
                          filteredVehiclePreferenceOptions[activeVehicleOptionIndex];
                        if (activeOption) {
                          setVehiclePreference(activeOption.value);
                          setVehicleSearch("");
                          setVehiclePickerOpen(false);
                        }
                      } else if (event.key === "Escape" && vehiclePickerOpen) {
                        event.preventDefault();
                        setVehicleSearch("");
                        setVehiclePickerOpen(false);
                      }
                    }}
                  />
                  {vehiclePreference && (
                    <button
                      type="button"
                      className="booking-vehicle-clear"
                      aria-label="Clear vehicle preference"
                      onPointerDown={(event) => event.preventDefault()}
                      onClick={() => {
                        setVehiclePreference("");
                        setVehicleSearch("");
                        setVehiclePickerOpen(true);
                      }}
                    >
                      ×
                    </button>
                  )}
                  <span className="booking-vehicle-chevron" aria-hidden="true">
                    {vehiclePickerOpen ? "⌃" : "⌄"}
                  </span>
                </div>
                <div
                  className="booking-vehicle-options"
                  id="booking-vehicle-options"
                  role="listbox"
                  hidden={!vehiclePickerOpen}
                >
                  {indexedVehiclePreferenceGroups.map((group) => (
                    <div key={group.label}>
                      <div className="booking-vehicle-group-label" role="presentation">
                        {group.label}
                      </div>
                      {group.options.map((option, groupIndex) => {
                        const optionIndex = group.startIndex + groupIndex;
                        return (
                          <div
                            id={`booking-vehicle-option-${optionIndex}`}
                            className={`booking-vehicle-option${activeVehicleOptionIndex === optionIndex ? " active" : ""}`}
                            key={option.value || "recommend"}
                            role="option"
                            aria-selected={option.value === vehiclePreference}
                            onPointerDown={(event) => event.preventDefault()}
                            onClick={() => {
                              setVehiclePreference(option.value);
                              setVehicleSearch("");
                              setVehiclePickerOpen(false);
                            }}
                          >
                            {option.image && (
                              <img
                                className="booking-vehicle-option-image"
                                src={option.image}
                                alt=""
                                aria-hidden="true"
                                width={64}
                                height={44}
                                loading="lazy"
                                decoding="async"
                              />
                            )}
                            <span className="booking-vehicle-option-copy">
                              <strong>{option.label}</strong>
                              <small>{option.detail}</small>
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                  {filteredVehiclePreferenceOptions.length === 0 && (
                    <p className="booking-vehicle-empty" role="status">
                      No matching cars or categories. Try a different search.
                    </p>
                  )}
                </div>
              </div>
              <p className="booking-vehicle-help" id="booking-vehicle-help">
                Search a model or category, or let us recommend one.
              </p>
            </div>
            <div className="booking-search-footer">
              <p><span aria-hidden="true">✓</span> No payment now. We’ll confirm availability and pricing with you.</p>
            </div>
              </div>
              <div className="booking-selected-vehicle-column">
                <div
                  className={`booking-selected-vehicle-photo${selectedVehicleOption?.image ? "" : " booking-selected-vehicle-photo-empty"}`}
                  title={selectedVehicleOption?.image ? selectedVehicleOption.label : undefined}
                >
                  {selectedVehicleOption?.image ? (
                    <img
                      key={selectedVehicleOption.value}
                      src={selectedVehicleOption.image}
                      alt={selectedVehicleOption.label}
                      width={640}
                      height={427}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span
                      className="booking-selected-vehicle-photo-placeholder"
                      role="img"
                      aria-label="Select a vehicle to preview its photo"
                    >
                      <svg viewBox="0 0 48 48" aria-hidden="true">
                        <path d="m8 29 2.7-9.1a4 4 0 0 1 3.8-2.9h19a4 4 0 0 1 3.8 2.9L40 29v8h-4.2a4.8 4.8 0 0 1-9.4 0h-4.8a4.8 4.8 0 0 1-9.4 0H8v-8Z" />
                        <path d="m13 26 1.6-5.3a2 2 0 0 1 1.9-1.4h15a2 2 0 0 1 1.9 1.4L35 26H13Z" />
                        <circle cx="16.9" cy="35.5" r="2.3" />
                        <circle cx="31.1" cy="35.5" r="2.3" />
                      </svg>
                      <span className="booking-selected-vehicle-photo-caption" aria-hidden="true">
                        Select a vehicle to see its photo
                      </span>
                    </span>
                  )}
                </div>
                <button type="submit" className="submit-btn booking-search-submit">
                  {serviceMode === "self-drive" ? "Request Self Drive availability" : "Continue with Pick & Drop"} <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          </form>
        </div>
        <div className="bottom-accent-bar" />
      </div>

      <section id="fleet" className="section">
        <div className="section-heading">
          <span className="eyebrow">A fleet for every journey</span>
          <h2>Find the right ride for your trip.</h2>
          <p>From compact city cars to premium EVs and people-movers, choose a vehicle for local rides or long-distance travel.</p>
        </div>
        <div className="fleet-filters" role="group" aria-label="Filter vehicles by category">
          {fleetFilters.map((filter) => (
            <button
              className={`fleet-filter${fleetCategory === filter.value ? " active" : ""}`}
              type="button"
              key={filter.value}
              aria-pressed={fleetCategory === filter.value}
              onClick={() => setFleetCategory(filter.value)}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <p className="fleet-note">Photos are for reference; exact trim and availability may vary. Ask us for current options and an affordable quote.</p>
        {vehicles.length ? (
          <div className="fleet-grid">
            {visibleVehicles.map((vehicle) => (
              <article className="car-card" key={vehicle.id}>
                <div className="vehicle-image">
                  {vehicle.image || vehicle.image_path ? (
                    <img src={vehicle.image || vehicle.image_path} alt={vehicle.imageAlt || `${vehicle.model} reference photo`} width={600} height={400} loading="lazy" decoding="async" />
                  ) : (
                    <div className="vehicle-image-placeholder" role="img" aria-label={`${vehicle.model} illustration; photo coming soon`}>
                      <svg viewBox="0 0 160 84" aria-hidden="true">
                        <path d="M22 55h116l-5-21a9 9 0 0 0-8-7l-12-2-12-13a10 10 0 0 0-8-4H61a13 13 0 0 0-10 5L39 26l-11 3a9 9 0 0 0-7 9v17Z" />
                        <path d="m47 27 9-12a7 7 0 0 1 5-2h15v14H47Zm35-14h9a8 8 0 0 1 6 3l10 11H82V13Z" />
                        <circle cx="47" cy="57" r="10" /><circle cx="117" cy="57" r="10" />
                        <circle className="vehicle-placeholder-wheel" cx="47" cy="57" r="4" /><circle className="vehicle-placeholder-wheel" cx="117" cy="57" r="4" />
                      </svg>
                      <span>{vehicle.model}</span>
                      <small>Photo coming soon</small>
                    </div>
                  )}
                  <span className="vehicle-label">{vehicle.segment}</span>
                  {vehicle.imageCredit && vehicle.imageCreditUrl && !vehicle.image?.startsWith("/") && !vehicle.image_path?.startsWith("/") && (
                    <div className="image-attribution">
                      <a href={vehicle.imageCreditUrl} target="_blank" rel="noreferrer">{vehicle.imageCredit}</a>
                      {vehicle.imageLicense && vehicle.imageLicenseUrl && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <a href={vehicle.imageLicenseUrl} target="_blank" rel="noreferrer">{vehicle.imageLicense}</a>
                        </>
                      )}
                    </div>
                  )}
                </div>
                <div className="car-details">
                  <h3>{vehicle.model}</h3>
                  <div className="car-features"><span>{vehicle.capacity}</span><span>{vehicle.powertrain}</span></div>
                  <div className="car-price">
                    <span className="price-tag">Affordable pricing<small>Quote on request</small></span>
                    <button className="btn-secondary" type="button" onClick={(event) => openBooking(vehicle.model, event.currentTarget)}>Enquire <span aria-hidden="true">→</span></button>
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
        <section className="section" id="routes">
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
                    <div className="car-features"><span>One-way</span><span>{route.duration}</span></div>
                  <div className="car-price">
                      <span className="price-tag">{route.priceLabel}</span>
                    <button className="btn-secondary" type="button" onClick={(event) => openBooking(route.name, event.currentTarget)}>Enquire <span aria-hidden="true">→</span></button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      <section id="reviews" className="section reviews-section">
        <div className="section-heading">
          <span className="eyebrow">From our passengers</span>
          <h2>Reviews that keep us moving.</h2>
          <p>Read feedback shared by our customers on Google, or leave a review after your journey.</p>
        </div>
        {googleRating.reviews.length ? (
          <div className="review-grid">
            {googleRating.reviews.map((review, index) => (
              <article className="review-card" key={`${review.authorName}-${index}`}>
                <div className="review-card-heading">
                  <span className="review-stars" aria-label={`${review.rating} out of 5 stars`}>
                    {"★".repeat(Math.max(0, Math.min(5, Math.round(review.rating))))}
                    <span className="review-stars-empty">
                      {"★".repeat(5 - Math.max(0, Math.min(5, Math.round(review.rating))))}
                    </span>
                  </span>
                  <span className="review-google-label">Google review</span>
                </div>
                <p className="review-copy">“{review.text}”</p>
                <div className="review-author">
                  {review.authorUrl ? (
                    <a href={review.authorUrl} target="_blank" rel="noopener noreferrer">
                      {review.authorName}
                    </a>
                  ) : (
                    <span>{review.authorName}</span>
                  )}
                  {review.relativePublishTimeDescription && (
                    <span>{review.relativePublishTimeDescription}</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="reviews-empty-state">
            <span className="reviews-empty-mark" aria-hidden="true">G</span>
            <div>
              <h3>See what customers are saying on Google</h3>
              <p>Visit our Google listing to read customer reviews and share your experience.</p>
            </div>
          </div>
        )}
        <div className="reviews-actions">
          {googleRating.rating > 0 && (
            <span className="reviews-summary">
              <strong>{googleRating.rating.toFixed(1)} / 5</strong>
              {googleRating.reviewCount > 0 && (
                <span>from {googleRating.reviewCount.toLocaleString("en-IN")} reviews</span>
              )}
            </span>
          )}
          <a
            className="btn-secondary"
            href={googleRating.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            View Google reviews <span aria-hidden="true">↗</span>
          </a>
        </div>
        <p className="reviews-attribution">Reviews are provided by Google.</p>
      </section>

      <section id="gallery" className="section travel-gallery-section">
        <div className="section-heading">
          <span className="eyebrow">The journey is the destination</span>
          <h2>Moments from the road.</h2>
          <p>A gallery of the places and journeys our passengers have explored with us.</p>
        </div>
        {siteConfig.travelGallery.length ? (
          <div className="travel-gallery-grid">
            {siteConfig.travelGallery.map((item) => (
              <article className="travel-gallery-card" key={item.id}>
                <img src={item.image} alt={item.imageAlt} width={800} height={600} loading="lazy" decoding="async" />
                <div className="travel-gallery-caption">
                  <span>{item.location}</span>
                  <h3>{item.title}</h3>
                  {item.caption && <p>{item.caption}</p>}
                  {item.imageCredit && item.imageCreditUrl && (
                    <a href={item.imageCreditUrl} target="_blank" rel="noopener noreferrer">
                      Photo: {item.imageCredit}
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="gallery-empty-state">
            <span className="gallery-empty-icon" aria-hidden="true">
              <svg viewBox="0 0 48 48" focusable="false">
                <rect x="5" y="8" width="38" height="32" rx="3" />
                <circle cx="17" cy="19" r="3" />
                <path d="m8 36 11-11 7 7 5-5 9 9" />
              </svg>
            </span>
            <div>
              <h3>Our trip gallery is on its way.</h3>
              <p>We’ll share real journey photos here as they become available.</p>
              <a href="#routes">Explore our popular routes <span aria-hidden="true">→</span></a>
            </div>
          </div>
        )}
      </section>

      <section className="section">
        <div className="trust-strip" aria-label="Our service highlights">
          <div className="trust-item"><strong>50+</strong><span>Verified self-drive vehicles</span></div>
          <div className="trust-item"><strong>All India</strong><span>Travel coverage</span></div>
          <div className="trust-item"><strong>Short &amp; long</strong><span>Distance journeys</span></div>
          <div className="trust-item"><strong>Clean &amp; cared for</strong><span>Professional driver service</span></div>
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
        <div className="modal-content" ref={bookingModalRef}>
          <button className="modal-close" type="button" aria-label="Close booking form" onClick={closeBooking} disabled={isBookingSending}>×</button>
          <span className="eyebrow">Let’s make it happen</span>
          <h2 id="booking-title">{selectedVehicle ? `Enquire about ${selectedVehicle}` : `Your ${serviceMode === "self-drive" ? "Self Drive" : "Pick & Drop"} request`}</h2>
          <form className="booking-form-modal" onSubmit={handleBookingSubmit}>
            <input type="hidden" name="pickup" value={pickupLocation} />
            <input type="hidden" name="drop" value={serviceMode === "self-drive" ? pickupLocation : dropLocation} />
            <input type="hidden" name="travelDate" value={bookingDate} />
            <input type="hidden" name="returnDate" value={bookingReturnDate} />
            <input type="hidden" name="serviceMode" value={serviceMode} />
            <div className="booking-trip-summary">
              <div><span>Service</span><strong>{serviceMode === "self-drive" ? "Self Drive rental · same-city return" : `Pick & Drop · ${tripType === "round-trip" ? "Round trip" : "One way"}`}</strong></div>
              <div><span>{serviceMode === "self-drive" ? "Pickup & return city" : "Pickup"}</span><strong>{pickupLocation}</strong></div>
              {serviceMode === "pick-drop" && <div><span>Drop</span><strong>{dropLocation}</strong></div>}
              <div><span>Travel dates</span><strong>{formatBookingDate(bookingDate)}{bookingReturnDate ? ` – ${formatBookingDate(bookingReturnDate)}` : ""}</strong></div>
              <div><span>{selectedVehicle ? "Enquiry about" : "Vehicle preference"}</span><strong>{selectedVehicle || vehiclePreferenceLabel}</strong></div>
              <button type="button" className="booking-edit-trip" onClick={closeBooking}>← Edit trip details</button>
            </div>
            <div className="form-group"><label htmlFor="booking-name">Full name</label><div className="input-icon"><span aria-hidden="true">✦</span><input id="booking-name" name="name" autoComplete="name" required /></div></div>
            <div className="form-group"><label htmlFor="booking-phone">Phone number</label><div className="input-icon"><span aria-hidden="true">↗</span><input id="booking-phone" name="phone" type="tel" autoComplete="tel" required minLength={10} maxLength={10} pattern="[0-9]{10}" /></div></div>
            <div className="form-group"><label htmlFor="booking-email">Email</label><div className="input-icon"><span aria-hidden="true">@</span><input id="booking-email" name="email" type="email" autoComplete="email" required /></div></div>
            <div className="form-submit-actions booking-submit-actions">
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
              <WhatsAppButton
                message={`Hello ${siteConfig.company.companyName}, I would like to enquire about a trip.`}
                getFormMessage={getBookingWhatsAppMessage}
                onClick={closeBooking}
              />
            </div>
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

function getVehiclePreferenceLabel(value: string): string {
  if (!value) return "Please recommend a suitable vehicle";

  if (value.startsWith("category:")) {
    const categoryValue = value.slice("category:".length);
    const category = siteConfig.booking.vehicleCategories.find(
      (option) => option.value === categoryValue
    );
    if (!category) return "Please recommend a suitable vehicle";
    return category.value === "electric" ? "Any electric vehicle" : `Any ${category.label}`;
  }

  if (value.startsWith("vehicle:")) {
    return value.slice("vehicle:".length);
  }

  return "Please recommend a suitable vehicle";
}

function formatBookingDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC"
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

function getNextIsoDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  const nextDate = new Date(Date.UTC(year, month - 1, day));
  nextDate.setUTCDate(nextDate.getUTCDate() + 1);
  return nextDate.toISOString().slice(0, 10);
}
