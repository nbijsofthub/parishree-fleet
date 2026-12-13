import { siteConfig } from "@/src/config/site-config";

export function WhatsAppButton({
  message,
  getFormMessage,
  onClick
}: {
  message: string;
  getFormMessage?: (formData: FormData) => string;
  onClick?: () => void;
}) {
  const phoneNumber = siteConfig.company.companyMobileNo.replace(/\D/g, "");
  const createHref = (text: string) =>
    `https://wa.me/${phoneNumber}?text=${encodeURIComponent(text)}`;

  return (
    <a
      className="whatsapp-button"
      href={createHref(message)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(event) => {
        if (getFormMessage) {
          const form = event.currentTarget.closest("form");
          if (form) event.currentTarget.href = createHref(getFormMessage(new FormData(form)));
        }
        onClick?.();
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.52 3.48A11.815 11.815 0 0 0 12.05 0C5.495 0 0 5.495 0 12.05c0 2.12.555 4.19 1.61 6.015L0 24l6.09-1.598a12.02 12.02 0 0 0 5.96 1.52h.005c6.556 0 12.05-5.495 12.05-12.05a11.97 11.97 0 0 0-3.54-8.384Zm-8.47 18.59h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.823 9.823 0 0 1-1.509-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64.001 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.886 9.884Zm5.421-7.403c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.198-.347.223-.644.075-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.149-.174.198-.298.297-.496.099-.198.05-.372-.025-.521-.075-.149-.669-1.611-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347Z" />
      </svg>
      <span>Message on WhatsApp</span>
    </a>
  );
}
