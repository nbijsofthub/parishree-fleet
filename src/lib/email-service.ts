import nodemailer from "nodemailer";
import { siteConfig } from "@/src/config/site-config";

export interface QuotationEmailDetails {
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

export class EmailConfigurationError extends Error {}

function renderTemplate(template: string, values: Record<string, string>): string {
  return template.replace(/\{\{([a-zA-Z]+)\}\}/g, (placeholder, key: string) =>
    Object.hasOwn(values, key) ? values[key] : placeholder
  );
}

function formatEmailDate(value: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC"
  }).format(new Date(`${value}T00:00:00.000Z`));
}

export async function sendQuotationEmails(details: QuotationEmailDetails): Promise<void> {
  const { email: emailConfig } = siteConfig.company;
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  const port = Number(process.env.SMTP_PORT || "587");
  const secureSetting = process.env.SMTP_SECURE?.trim().toLowerCase();

  if (
    !host ||
    !user ||
    !pass ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    (secureSetting && secureSetting !== "true" && secureSetting !== "false")
  ) {
    throw new EmailConfigurationError("SMTP settings are missing or invalid.");
  }

  if (!emailConfig.sendFrom.email || emailConfig.sendToAdmin.length === 0) {
    throw new EmailConfigurationError("Quotation sender or admin recipients are missing.");
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: secureSetting ? secureSetting === "true" : port === 465,
    auth: { user, pass },
    connectionTimeout: 15_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000
  });

  const templateValues = {
    ...details,
    pickupDate: formatEmailDate(details.pickupDate),
    dropDate: formatEmailDate(details.dropDate),
    requirements: details.requirements || "None provided.",
    companyName: siteConfig.company.companyName,
    replyTo: emailConfig.replyTo
  };
  const from = {
    name: emailConfig.sendFrom.name,
    address: emailConfig.sendFrom.email
  };
  const adminTemplate = emailConfig.templates.quotationAdmin;
  const customerTemplate = emailConfig.templates.quotationCustomer;
  const deliveries = await Promise.allSettled([
    transporter.sendMail({
      from,
      to: emailConfig.sendToAdmin,
      replyTo: details.email,
      subject: adminTemplate.subject,
      text: renderTemplate(adminTemplate.body, templateValues)
    }),
    transporter.sendMail({
      from,
      to: details.email,
      replyTo: emailConfig.replyTo,
      subject: customerTemplate.subject,
      text: renderTemplate(customerTemplate.body, templateValues)
    })
  ]);
  const failures = deliveries.filter(
    (delivery): delivery is PromiseRejectedResult => delivery.status === "rejected"
  );

  if (failures.length > 0) {
    throw new AggregateError(
      failures.map(({ reason }) => reason),
      `Failed to send ${failures.length} quotation email(s).`
    );
  }
}
