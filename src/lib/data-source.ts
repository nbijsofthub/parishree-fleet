import {
  siteConfig,
  type CompanyConfig,
  type FleetServiceType,
  type FleetVehicle
} from "@/src/config/site-config";

export type { CompanyConfig, FleetVehicle } from "@/src/config/site-config";

export async function getCompanyConfig(): Promise<CompanyConfig> {
  return siteConfig.company;
}

export async function getFleet(type: FleetServiceType): Promise<FleetVehicle[]> {
  return siteConfig.fleet[type];
}
