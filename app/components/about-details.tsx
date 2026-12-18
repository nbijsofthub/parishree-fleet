"use client";

import { useState } from "react";

export function AboutDetails() {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <div id="moreDetails" className={`expanded-content${expanded ? " open" : ""}`} aria-hidden={!expanded}>
        <div className="detail-section">
          <h2>Our Diverse Fleet Categories</h2>
          <p>Explore compact city cars, comfortable sedans, family-sized MPVs and electric options:</p>
          <ul className="fleet-list">
            <li><strong>Hatchbacks:</strong> WagonR / Tour H3, Celerio and Nexa Ignis</li>
            <li><strong>Sedans:</strong> Dzire, Hyundai Aura, Honda City, Honda Amaze, Tata Tigor EV and MG Windsor EV</li>
            <li><strong>MPVs:</strong> Ertiga, Kia Carens, VinFast Limogreen, Innova Crysta and Innova HyCross</li>
            <li><strong>Electric:</strong> Tata Tigor EV, VinFast Limogreen and MG Windsor</li>
            <li><strong>Mass passenger:</strong> Tempo Travellers, Tata Winger and Force Urbania</li>
          </ul>
        </div>
        <div className="detail-section">
          <h2>Core Rental Services</h2>
          <p><strong>1. Outstation Trips:</strong> Flexible round-trip and one-way intercity travel.</p>
          <p><strong>2. Local Hourly Rentals:</strong> Flexible 8-hour / 80-km packages.</p>
          <p><strong>3. Airport &amp; Railway Transfers:</strong> Guaranteed on-time pickups.</p>
          <p><strong>4. Corporate Mobility:</strong> Customized monthly rental plans.</p>
        </div>
        <div className="detail-section">
          <h2>Why Travel With Us?</h2>
          <p>Choose a vehicle that suits your trip, then request an affordable quote based on your route and travel dates. Availability and exact variants are confirmed with our team.</p>
        </div>
      </div>
      <button
        id="toggleBtn"
        className="btn-toggle"
        type="button"
        aria-expanded={expanded}
        aria-controls="moreDetails"
        onClick={() => setExpanded((value) => !value)}
      >
        {expanded ? "Show Less ↑" : "Show More ↓"}
      </button>
    </>
  );
}
