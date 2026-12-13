import { ImageResponse } from "next/og";

export const alt =
  "PariShree Tours & Travels - car rentals in Pune with professional drivers";
export const size = {
  width: 1200,
  height: 630
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "64px 72px",
          color: "#f8fafc",
          background:
            "linear-gradient(125deg, #102338 0%, #183b52 55%, #245566 100%)",
          fontFamily: "Arial"
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            color: "#efbd68",
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: 2
          }}
        >
          <div
            style={{
              display: "flex",
              width: 14,
              height: 14,
              borderRadius: 7,
              background: "#efbd68"
            }}
          />
          PUNE | MAHARASHTRA
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              display: "flex",
              color: "#ffffff",
              fontSize: 76,
              fontWeight: 700,
              lineHeight: 1.05
            }}
          >
            PariShree Tours
            <br />
            &amp; Travels
          </div>
          <div
            style={{
              display: "flex",
              color: "#dce8ee",
              fontSize: 30
            }}
          >
            Arrive well. Travel beautifully.
          </div>
          <div
            style={{
              display: "flex",
              color: "#dce8ee",
              fontSize: 22
            }}
          >
            Trusted drivers for the journeys that matter.
          </div>
        </div>
        <div style={{ display: "flex", gap: 14 }}>
          {["Airport transfers", "City rides", "Outstation trips"].map(
            (service) => (
              <div
                key={service}
                style={{
                  display: "flex",
                  padding: "14px 20px",
                  border: "1px solid #76909d",
                  borderRadius: 24,
                  color: "#ffffff",
                  fontSize: 20
                }}
              >
                {service}
              </div>
            )
          )}
        </div>
      </div>
    ),
    size
  );
}
