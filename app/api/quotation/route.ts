import { EmailConfigurationError, sendQuotationEmails } from "@/src/lib/email-service";
import { siteConfig } from "@/src/config/site-config";
import { getTomorrowInIndia } from "@/src/lib/date-utils";

interface QuotationRequest {
  name: string;
  email: string;
  phone: string;
  pickup: string;
  drop: string;
  pickupDate: string;
  dropDate: string;
  vehicleType: string;
  requirements: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(
  body: Record<string, unknown>,
  key: string,
  maxLength: number
): string | null {
  const value = body[key];
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= maxLength ? trimmed : null;
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validateQuotation(body: Record<string, unknown>): QuotationRequest | null {
  const name = readText(body, "name", 120);
  const email = readText(body, "email", 320);
  const phone = readText(body, "phone", 10);
  const pickup = readText(body, "pickup", 250);
  const drop = readText(body, "drop", 250);
  const pickupDate = readText(body, "pickupDate", 10);
  const dropDate = readText(body, "dropDate", 10);
  const vehicleType = readText(body, "vehicleType", 30);
  const requirements = body.requirements === undefined ? "" : body.requirements;

  if (
    !name ||
    !email ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !phone ||
    !/^\d{10}$/.test(phone) ||
    !pickup ||
    !drop ||
    !pickupDate ||
    !dropDate ||
    !vehicleType ||
    typeof requirements !== "string" ||
    requirements.trim().length > 2000
  ) {
    return null;
  }

  const validVehicleTypes = siteConfig.booking.vehicleCategories.map(({ value }) => value);
  const tomorrow = getTomorrowInIndia();

  if (
    !validVehicleTypes.includes(vehicleType) ||
    !isValidDate(pickupDate) ||
    !isValidDate(dropDate) ||
    pickupDate < tomorrow ||
    dropDate < pickupDate
  ) {
    return null;
  }

  return {
    name,
    email,
    phone,
    pickup,
    drop,
    pickupDate,
    dropDate,
    vehicleType,
    requirements: requirements.trim()
  };
}

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!isRecord(payload)) {
    return Response.json({ error: "Please review your quotation details." }, { status: 400 });
  }

  const quotation = validateQuotation(payload);
  if (!quotation) {
    return Response.json(
      { error: "Please check your email, phone number, trip dates, and required fields." },
      { status: 400 }
    );
  }

  try {
    await sendQuotationEmails(quotation);
    return Response.json({
      success: true,
      message: "Your request is being processed. A confirmation email has been sent."
    });
  } catch (error) {
    if (error instanceof EmailConfigurationError) {
      console.error("Quotation email service is not configured.", error.message);
      return Response.json(
        { error: "Email delivery is not configured yet. Please contact us directly." },
        { status: 503 }
      );
    }

    console.error("Failed to send quotation emails.", error);
    return Response.json(
      { error: "We couldn't send your request right now. Please try again or contact us directly." },
      { status: 502 }
    );
  }
}
