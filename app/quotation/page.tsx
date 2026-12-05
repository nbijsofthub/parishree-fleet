import type { Metadata } from "next";
import { QuotationForm } from "@/app/components/quotation-form";

export const metadata: Metadata = { title: "Request a Quotation" };

export default function QuotationPage() {
  return <QuotationForm />;
}
