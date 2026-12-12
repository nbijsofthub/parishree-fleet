"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { getTomorrowInIndia } from "@/src/lib/date-utils";
import { LocationAutocomplete } from "@/app/components/location-autocomplete";

export function QuotationForm({ initialTomorrow }: { initialTomorrow: string }) {
  const router = useRouter();
  const [tomorrow, setTomorrow] = useState(initialTomorrow);
  const [notice, setNotice] = useState("");
  const [pickupDate, setPickupDate] = useState(initialTomorrow);
  const [dropDate, setDropDate] = useState(initialTomorrow);
  const [isSending, setIsSending] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);

  useEffect(() => {
    const currentTomorrow = getTomorrowInIndia();
    setTomorrow(currentTomorrow);
    setPickupDate(currentTomorrow);
    setDropDate(currentTomorrow);
  }, []);

  const dismissSuccess = useCallback(() => {
    setSuccessOpen(false);
    router.push("/");
  }, [router]);

  useEffect(() => {
    if (!successOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") dismissSuccess();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [successOpen, dismissSuccess]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSending) return;

    const formElement = event.currentTarget;
    const formData = new FormData(formElement);
    const payload = Object.fromEntries(
      Array.from(formData.entries(), ([key, value]) => [key, String(value)])
    );

    setNotice("");
    setIsSending(true);

    try {
      const response = await fetch("/api/quotation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        const message =
          isResponseObject(result) && typeof result.error === "string"
            ? result.error
            : "We couldn't send your request right now. Please try again.";
        setNotice(message);
        return;
      }

      if (!isResponseObject(result) || result.success !== true) {
        setNotice("We couldn't confirm that your request was sent. Please try again.");
        return;
      }

      formElement.reset();
      setPickupDate(tomorrow);
      setDropDate(tomorrow);
      setSuccessOpen(true);
    } catch (error) {
      console.error("Failed to submit quotation request.", error);
      setNotice("We couldn't reach the email service. Please try again in a moment.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="form-card">
      <div className="form-header">
        <h1>Request a Quotation</h1>
        <p>Fill in your details and we will get back with the best quote.</p>
      </div>
      <form className="form-body" onSubmit={handleSubmit}>
        <h2 className="section-title">Your details</h2>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="quote-name">Full name <span className="required">*</span></label>
            <input id="quote-name" name="name" autoComplete="name" required />
          </div>
          <div className="form-group">
            <label htmlFor="quote-phone">Phone number <span className="required">*</span></label>
            <input id="quote-phone" name="phone" type="tel" autoComplete="tel" required minLength={10} maxLength={10} pattern="[0-9]{10}" />
          </div>
          <div className="form-group full-width">
            <label htmlFor="quote-email">Email <span className="required">*</span></label>
            <input id="quote-email" name="email" type="email" autoComplete="email" required />
          </div>
        </div>
        <h2 className="section-title">Your journey</h2>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="quote-pickup">Pickup location <span className="required">*</span></label>
            <LocationAutocomplete id="quote-pickup" name="pickup" placeholder="Start typing your pickup location" required />
          </div>
          <div className="form-group">
            <label htmlFor="quote-drop">Drop location <span className="required">*</span></label>
            <LocationAutocomplete id="quote-drop" name="drop" placeholder="Start typing your drop location" required />
          </div>
          <div className="form-group">
            <label htmlFor="quote-pickup-date">Pickup date <span className="required">*</span></label>
            <input
              id="quote-pickup-date"
              name="pickupDate"
              type="date"
              min={tomorrow}
              value={pickupDate}
              onChange={(event) => {
                const nextPickupDate = event.target.value;
                setPickupDate(nextPickupDate);
                if (dropDate && dropDate < nextPickupDate) setDropDate("");
              }}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="quote-drop-date">Drop date <span className="required">*</span></label>
            <input
              id="quote-drop-date"
              name="dropDate"
              type="date"
              min={pickupDate || tomorrow}
              value={dropDate}
              onChange={(event) => setDropDate(event.target.value)}
              required
            />
          </div>
          <div className="form-group full-width">
            <label htmlFor="quote-vehicle">Vehicle Type</label>
            <select id="quote-vehicle" name="vehicleType">
              <option value="all">All Categories</option>
              <option value="hatchback">Hatchback</option>
              <option value="sedan">Sedan</option>
              <option value="mpv">MPV</option>
              <option value="suv">SUV</option>
              <option value="electric">Electric</option>
            </select>
          </div>
          <div className="form-group full-width">
            <label htmlFor="quote-requirements">Additional Requirements</label>
            <textarea id="quote-requirements" name="requirements" rows={3} />
          </div>
        </div>
        <button className="btn-primary" type="submit" disabled={isSending} aria-busy={isSending}>
          {isSending ? (
            <>
              <span className="button-spinner" aria-hidden="true" />
              Processing, please wait...
            </>
          ) : (
            <>
              Request my quotation
              <span aria-hidden="true">→</span>
            </>
          )}
        </button>
        {notice && <p className="form-status" role="alert">{notice}</p>}
      </form>

      <div
        className={`modal${successOpen ? " open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quotation-success-title"
        aria-hidden={!successOpen}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) dismissSuccess();
        }}
      >
        <div className="modal-content quotation-success">
          <button
            className="modal-close"
            type="button"
            aria-label="Close confirmation"
            onClick={dismissSuccess}
          >
            ×
          </button>
          <span className="badge">Request received</span>
          <h2 id="quotation-success-title">Thank you for reaching out.</h2>
          <p>Your request is being processed. A confirmation email has been sent to your address—please check your inbox.</p>
          <button className="btn-primary" type="button" onClick={dismissSuccess}>Done</button>
        </div>
      </div>
    </div>
  );
}

function isResponseObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
