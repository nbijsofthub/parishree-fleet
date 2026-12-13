import { EmailConfigurationError, sendEnquiryEmails } from "@/src/lib/email-service";
import { getTomorrowInIndia } from "@/src/lib/date-utils";
import { sendEnquiryWhatsAppNotification } from "@/src/lib/whatsapp-service";
import {
  isRecord,
  isValidEmail,
  isValidIsoDate,
  isValidPhone,
  readText
} from "@/src/lib/request-validation";

interface SiteEnquiry {
  name: string;
  email: string;
  phone: string;
  pickup: string;
  drop: string;
  travelDate: string;
  returnDate: string;
  enquiryAbout: string;
}

function validateEnquiry(body: Record<string, unknown>): SiteEnquiry | null {
  const name = readText(body, "name", 120);
  const email = readText(body, "email", 320);
  const phone = readText(body, "phone", 10);
  const pickup = readText(body, "pickup", 250);
  const drop = readText(body, "drop", 250);
  const travelDate = readText(body, "travelDate", 10);
  const returnDate = readText(body, "returnDate", 10) || "";
  const serviceMode = readText(body, "serviceMode", 20);
  const enquiryAbout = readText(body, "enquiryAbout", 150);

  if (
    !name ||
    !email ||
    !isValidEmail(email) ||
    !phone ||
    !isValidPhone(phone) ||
    !pickup ||
    !drop ||
    !travelDate ||
    !enquiryAbout ||
    (serviceMode !== "" && serviceMode !== "pick-drop" && serviceMode !== "self-drive") ||
    !isValidIsoDate(travelDate) ||
    travelDate < getTomorrowInIndia() ||
    (returnDate !== "" &&
      (!isValidIsoDate(returnDate) ||
        returnDate < travelDate ||
        (serviceMode === "self-drive" && returnDate === travelDate)))
  ) {
    return null;
  }

  return { name, email, phone, pickup, drop, travelDate, returnDate, enquiryAbout };
}

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!isRecord(payload)) {
    return Response.json({ error: "Please review your enquiry details." }, { status: 400 });
  }

  const enquiry = validateEnquiry(payload);
  if (!enquiry) {
    return Response.json(
      { error: "Please check your email, phone number, pickup and return dates, and required fields." },
      { status: 400 }
    );
  }

  try {
    const [emailResult, whatsappResult] = await Promise.allSettled([
      sendEnquiryEmails(enquiry),
      sendEnquiryWhatsAppNotification(enquiry)
    ]);

    if (whatsappResult.status === "rejected") {
      console.error("Failed to send the enquiry WhatsApp notification.", whatsappResult.reason);
    }
    if (emailResult.status === "rejected") throw emailResult.reason;

    return Response.json({
      success: true,
      message: "Thank you for your enquiry. Our team will contact you soon."
    });
  } catch (error) {
    if (error instanceof EmailConfigurationError) {
      console.error("Enquiry email service is not configured.", error.message);
      return Response.json(
        { error: "Email delivery is not configured yet. Please contact us directly." },
        { status: 503 }
      );
    }

    console.error("Failed to send homepage enquiry emails.", error);
    return Response.json(
      { error: "We couldn't send your enquiry right now. Please try again or contact us directly." },
      { status: 502 }
    );
  }
}
