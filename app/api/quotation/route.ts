import { EmailConfigurationError, sendQuotationEmails } from "@/src/lib/email-service";
import { siteConfig } from "@/src/config/site-config";
import { getTomorrowInIndia } from "@/src/lib/date-utils";
import { sendQuotationWhatsAppNotification } from "@/src/lib/whatsapp-service";
import {
  isRecord,
  isValidEmail,
  isValidIsoDate,
  isValidPhone,
  readText
} from "@/src/lib/request-validation";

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
    !isValidEmail(email) ||
    !phone ||
    !isValidPhone(phone) ||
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
    !isValidIsoDate(pickupDate) ||
    !isValidIsoDate(dropDate) ||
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
    const [emailResult, whatsappResult] = await Promise.allSettled([
      sendQuotationEmails(quotation),
      sendQuotationWhatsAppNotification(quotation)
    ]);

    if (whatsappResult.status === "rejected") {
      console.error("Failed to send the quotation WhatsApp notification.", whatsappResult.reason);
    }
    if (emailResult.status === "rejected") throw emailResult.reason;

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
