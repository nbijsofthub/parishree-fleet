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

export interface EnquiryEmailDetails {
  name: string;
  email: string;
  phone: string;
  pickup: string;
  drop: string;
  travelDate: string;
  returnDate: string;
  enquiryAbout: string;
}

export class EmailConfigurationError extends Error {}

interface EmailTemplate {
  subject: string;
  body: string;
}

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

function createMailer() {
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
    throw new EmailConfigurationError("Email sender or admin recipients are missing.");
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

  return {
    transporter,
    from: {
      name: emailConfig.sendFrom.name,
      address: emailConfig.sendFrom.email
    },
    adminRecipients: emailConfig.sendToAdmin
  };
}

async function sendEmailPair({
  customerEmail,
  customerReplyTo,
  adminReplyTo,
  templates,
  values
}: {
  customerEmail: string;
  customerReplyTo: string;
  adminReplyTo: string;
  templates: { admin: EmailTemplate; customer: EmailTemplate };
  values: Record<string, string>;
}): Promise<void> {
  const { transporter, from, adminRecipients } = createMailer();
  const requestedDeliveries = [
    {
      label: "admin notification",
      promise: transporter.sendMail({
        from,
        to: adminRecipients,
        replyTo: adminReplyTo,
        subject: templates.admin.subject,
        text: renderTemplate(templates.admin.body, values)
      })
    },
    {
      label: "customer confirmation",
      promise: transporter.sendMail({
        from,
        to: customerEmail,
        replyTo: customerReplyTo,
        subject: templates.customer.subject,
        text: renderTemplate(templates.customer.body, values)
      })
    }
  ];
  const deliveries = await Promise.allSettled(
    requestedDeliveries.map(({ promise }) => promise)
  );
  const failures = deliveries.flatMap((delivery, index) => {
    const label = requestedDeliveries[index].label;
    if (delivery.status === "rejected") {
      return [{ label, reason: delivery.reason }];
    }

    const acceptedCount = delivery.value.accepted?.length ?? 0;
    const rejectedCount = delivery.value.rejected?.length ?? 0;
    if (acceptedCount === 0 || rejectedCount > 0) {
      return [{
        label,
        reason: new Error(
          `SMTP accepted ${acceptedCount} recipient(s) and rejected ${rejectedCount}.`
        )
      }];
    }

    return [];
  });

  if (failures.length > 0) {
    throw new AggregateError(
      failures.map(({ reason }) => reason),
      `SMTP did not accept the ${failures.map(({ label }) => label).join(" and ")}.`
    );
  }
}

export async function sendQuotationEmails(details: QuotationEmailDetails): Promise<void> {
  const emailConfig = siteConfig.company.email;
  await sendEmailPair({
    customerEmail: details.email,
    customerReplyTo: emailConfig.replyTo,
    adminReplyTo: details.email,
    templates: {
      admin: emailConfig.templates.quotationAdmin,
      customer: emailConfig.templates.quotationCustomer
    },
    values: {
      ...details,
      pickupDate: formatEmailDate(details.pickupDate),
      dropDate: formatEmailDate(details.dropDate),
      requirements: details.requirements || "None provided.",
      companyName: siteConfig.company.companyName,
      replyTo: emailConfig.replyTo
    }
  });
}

export async function sendEnquiryEmails(details: EnquiryEmailDetails): Promise<void> {
  const emailConfig = siteConfig.company.email;
  await sendEmailPair({
    customerEmail: details.email,
    customerReplyTo: emailConfig.replyTo,
    adminReplyTo: details.email,
    templates: {
      admin: emailConfig.templates.enquiryAdmin,
      customer: emailConfig.templates.enquiryCustomer
    },
    values: {
      ...details,
      travelDate: formatEmailDate(details.travelDate),
      returnDate: details.returnDate ? formatEmailDate(details.returnDate) : "Not applicable",
      companyName: siteConfig.company.companyName,
      replyTo: emailConfig.replyTo
    }
  });
}
