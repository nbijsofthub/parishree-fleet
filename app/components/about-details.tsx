"use client";

import { useState } from "react";

export function AboutDetails() {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <div id="moreDetails" className={`expanded-content${expanded ? " open" : ""}`} aria-hidden={!expanded}>
        <div className="detail-section">
          <h2>Our Diverse Fleet Categories</h2>
          <p>Every vehicle in our fleet undergoes rigorous multi-point safety inspections:</p>
          <ul className="fleet-list">
            <li><strong>Executive Sedans:</strong> Honda City, Maruti Dzire, Hyundai Verna</li>
            <li><strong>Premium &amp; Family SUVs:</strong> Toyota Innova Crysta, Maruti Ertiga, Mahindra XUV700</li>
            <li><strong>Luxury Cars:</strong> Mercedes-Benz C-Class, BMW 5 Series, Audi A6</li>
            <li><strong>Group Travel &amp; Vans:</strong> Force Urbania, Tempo Travellers (12-26 Seater)</li>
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
          <p>We combine upfront transparent pricing with zero hidden fees, 24/7 dedicated customer assistance, and fully insured vehicles.</p>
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
