import { siteConfig } from "@/src/config/site-config";
import { formatNotificationDate } from "@/src/lib/date-utils";

export interface WhatsAppQuotationDetails {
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

export interface WhatsAppEnquiryDetails {
  name: string;
  email: string;
  phone: string;
  pickup: string;
  drop: string;
  travelDate: string;
  returnDate: string;
  enquiryAbout: string;
}

export class WhatsAppConfigurationError extends Error {}

export class WhatsAppDeliveryError extends Error {}

interface WhatsAppConfig {
  accessToken: string;
  phoneNumberId: string;
  graphApiVersion: string;
  adminRecipients: string[];
  templateLanguage: string;
  enquiryTemplate: string;
  quotationTemplate: string;
}

function getWhatsAppConfig(): WhatsAppConfig | null {
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const graphApiVersion = process.env.WHATSAPP_GRAPH_API_VERSION?.trim();
  const adminTo = process.env.WHATSAPP_ADMIN_TO?.trim();
  const templateLanguage = process.env.WHATSAPP_TEMPLATE_LANGUAGE?.trim();
  const enquiryTemplate = process.env.WHATSAPP_ENQUIRY_TEMPLATE?.trim();
  const quotationTemplate = process.env.WHATSAPP_QUOTATION_TEMPLATE?.trim();
  const configuredValues = [
    accessToken,
    phoneNumberId,
    graphApiVersion,
    adminTo,
    templateLanguage,
    enquiryTemplate,
    quotationTemplate
  ];

  if (!configuredValues.some(Boolean)) return null;

  const missingSettings = [
    !accessToken && "WHATSAPP_ACCESS_TOKEN",
    !phoneNumberId && "WHATSAPP_PHONE_NUMBER_ID",
    !graphApiVersion && "WHATSAPP_GRAPH_API_VERSION",
    !templateLanguage && "WHATSAPP_TEMPLATE_LANGUAGE",
    !enquiryTemplate && "WHATSAPP_ENQUIRY_TEMPLATE",
    !quotationTemplate && "WHATSAPP_QUOTATION_TEMPLATE"
  ].filter((setting): setting is string => Boolean(setting));

  if (
    missingSettings.length > 0 ||
    !accessToken ||
    !phoneNumberId ||
    !graphApiVersion ||
    !templateLanguage ||
    !enquiryTemplate ||
    !quotationTemplate
  ) {
    throw new WhatsAppConfigurationError(
      `Missing WhatsApp settings: ${missingSettings.join(", ")}.`
    );
  }

  if (!/^\d+$/.test(phoneNumberId)) {
    throw new WhatsAppConfigurationError("WHATSAPP_PHONE_NUMBER_ID must contain only digits.");
  }

  if (!/^v\d+\.\d+$/.test(graphApiVersion)) {
    throw new WhatsAppConfigurationError(
      "WHATSAPP_GRAPH_API_VERSION must use the format vNN.N."
    );
  }

  if (!/^[a-z]{2,3}(?:_[A-Z]{2})?$/.test(templateLanguage)) {
    throw new WhatsAppConfigurationError(
      "WHATSAPP_TEMPLATE_LANGUAGE must match the approved template locale."
    );
  }

  if (!/^[a-z0-9_]+$/.test(enquiryTemplate) || !/^[a-z0-9_]+$/.test(quotationTemplate)) {
    throw new WhatsAppConfigurationError(
      "WhatsApp template names may contain only lowercase letters, digits, and underscores."
    );
  }

  const rawRecipients = (adminTo || siteConfig.company.companyMobileNo)
    .split(",")
    .map((phone) => phone.trim());

  if (rawRecipients.some((phone) => !/^\+\d{8,15}$/.test(phone.replace(/[\s()-]/g, "")))) {
    throw new WhatsAppConfigurationError(
      "WhatsApp admin recipients must be phone numbers in international format."
    );
  }
  const recipients = rawRecipients.map((phone) => phone.replace(/\D/g, ""));

  return {
    accessToken,
    phoneNumberId,
    graphApiVersion,
    adminRecipients: recipients,
    templateLanguage,
    enquiryTemplate,
    quotationTemplate
  };
}

async function sendTemplateMessage(
  config: WhatsAppConfig,
  templateName: string,
  parameters: string[]
): Promise<void> {
  const endpoint = `https://graph.facebook.com/${config.graphApiVersion}/${config.phoneNumberId}/messages`;

  const results = await Promise.allSettled(
    config.adminRecipients.map(async (recipient) => {
      let response: Response;
      try {
        response = await fetch(endpoint, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${config.accessToken}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            recipient_type: "individual",
            to: recipient,
            type: "template",
            template: {
              name: templateName,
              language: { code: config.templateLanguage },
              components: [
                {
                  type: "body",
                  parameters: parameters.map((text) => ({ type: "text", text }))
                }
              ]
            }
          }),
          cache: "no-store",
          signal: AbortSignal.timeout(15_000)
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown request error";
        throw new WhatsAppDeliveryError(`WhatsApp Cloud API request failed: ${message}`);
      }

      if (!response.ok) {
        throw new WhatsAppDeliveryError(
          `WhatsApp Cloud API returned HTTP ${response.status}.`
        );
      }
    })
  );
  const failures = results.flatMap((result) =>
    result.status === "rejected" ? [result.reason] : []
  );

  if (failures.length > 0) {
    throw new AggregateError(
      failures,
      `WhatsApp delivery failed for ${failures.length} admin recipient(s).`
    );
  }
}

export async function sendEnquiryWhatsAppNotification(
  details: WhatsAppEnquiryDetails
): Promise<"sent" | "disabled"> {
  const config = getWhatsAppConfig();
  if (!config) {
    console.warn("[whatsapp] Cloud API is not configured; skipped the enquiry notification.");
    return "disabled";
  }

  await sendTemplateMessage(config, config.enquiryTemplate, [
    details.name,
    details.email,
    details.phone,
    details.enquiryAbout,
    details.pickup,
    details.drop,
    formatNotificationDate(details.travelDate),
    details.returnDate ? formatNotificationDate(details.returnDate) : "Not applicable"
  ]);
  return "sent";
}

export async function sendQuotationWhatsAppNotification(
  details: WhatsAppQuotationDetails
): Promise<"sent" | "disabled"> {
  const config = getWhatsAppConfig();
  if (!config) {
    console.warn("[whatsapp] Cloud API is not configured; skipped the quotation notification.");
    return "disabled";
  }

  await sendTemplateMessage(config, config.quotationTemplate, [
    details.name,
    details.email,
    details.phone,
    details.pickup,
    details.drop,
    formatNotificationDate(details.pickupDate),
    formatNotificationDate(details.dropDate),
    details.vehicleType,
    details.requirements || "None provided."
  ]);
  return "sent";
}
