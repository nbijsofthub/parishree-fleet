export interface FleetVehicle {
  id: string;
  model: string;
  segment: string;
  capacity: string;
  powertrain: string;
  image?: string;
  imageAlt?: string;
  image_path?: string;
  imageCredit?: string;
  imageCreditUrl?: string;
  imageLicense?: string;
  imageLicenseUrl?: string;
}

export interface TravelGalleryItem {
  id: string;
  title: string;
  location: string;
  image: string;
  imageAlt: string;
  caption?: string;
  imageCredit?: string;
  imageCreditUrl?: string;
}

const company = {
  companyName: "PariShree Tours & Travels",
  companyAddress: "Bhekrai Nagar, Hadapsar, Pune, Maharashtra 411028",
  companyMobileNo: "+91 77981 55013",
  companyEmail: "parishreetravels@gmail.com",
  companyLogoUrl: "/assets/images/parishree-logo.svg",
  supportContact: "+91 78877 43476",
  defaultCurrency: "INR",
  salesOffice: {
    name: "Sales Office",
    address: "Mumbai, Maharashtra, India",
    mobile: "+91 77981 55013",
    email: "parishreetravels@gmail.com"
  },
  supportOffice: {
    name: "Support Office",
    address: "Nashik, Maharashtra, India",
    mobile: "+91 77981 55013",
    email: "parishreetravels@gmail.com"
  },
  email: {
    provider: "smtp",
    sendFrom: {
      name: "PariShree Tours & Travels",
      email: "nbijcare.cloud@gmail.com"
    },
    sendToAdmin: [
      "parishreetravels@gmail.com"
    ],
    replyTo: "parishreetravels@gmail.com",
    templates: {
      quotationAdmin: {
        subject: "New quotation request - PariShree Tours & Travels",
        body: `A new quotation request was submitted.

Name: {{name}}
Email: {{email}}
Phone: {{phone}}
Pickup: {{pickup}}
Drop: {{drop}}
Pickup date: {{pickupDate}}
Drop date: {{dropDate}}
Vehicle type: {{vehicleType}}
Additional requirements:
{{requirements}}`
      },
      quotationCustomer: {
        subject: "We received your quotation request",
        body: `Hello {{name}},

Thank you for contacting {{companyName}}. Your quotation request is being reviewed by our team.

Pickup: {{pickup}}
Drop: {{drop}}
Pickup date: {{pickupDate}}
Drop date: {{dropDate}}
Vehicle type: {{vehicleType}}

We will contact you soon. If you need to update your request, reply to this email or contact us at {{replyTo}}.

Thank you,
{{companyName}}`
      },
      enquiryAdmin: {
        subject: "New ride enquiry - PariShree Tours & Travels",
        body: `A new ride enquiry was submitted from the website.

Name: {{name}}
Email: {{email}}
Phone: {{phone}}
Enquiry about: {{enquiryAbout}}
Pickup: {{pickup}}
Drop: {{drop}}
Travel date: {{travelDate}}
Return date: {{returnDate}}`
      },
      enquiryCustomer: {
        subject: "We received your ride enquiry",
        body: `Hello {{name}},

Thank you for contacting {{companyName}} about {{enquiryAbout}}. We have received your enquiry and will review your trip details. Our team will contact you soon to confirm the arrangements.

Pickup: {{pickup}}
Drop: {{drop}}
Travel date: {{travelDate}}
Return date: {{returnDate}}

This is an acknowledgement only; your ride is not confirmed yet.

Thank you,
{{companyName}}
{{replyTo}}`
      }
    }
  }
};

const vehicleCatalog = [
  {
    model: "Maruti Suzuki WagonR / Tour H3",
    segment: "Hatchback",
    capacity: "5 seats",
    powertrain: "Petrol / CNG",
    image: "/assets/images/fleet/wagonr.jpg?v=2",
    imageAlt: "Maruti Suzuki WagonR and Tour H3",
    imageCredit: "Photo: CarDekho",
    imageCreditUrl: "https://www.cardekho.com/maruti/wagon-r",
  },
  {
    model: "Maruti Suzuki Celerio",
    segment: "Hatchback",
    capacity: "5 seats",
    powertrain: "Petrol / CNG",
    image: "/assets/images/fleet/celerio.jpg?v=2",
    imageAlt: "Maruti Suzuki Celerio",
    imageCredit: "Photo: CarDekho",
    imageCreditUrl: "https://www.cardekho.com/maruti/celerio",
  },
  {
    model: "Nexa Maruti Suzuki Ignis",
    segment: "Hatchback",
    capacity: "5 seats",
    powertrain: "Petrol / CNG",
    image: "/assets/images/fleet/nexa-ignis.jpg?v=1",
    imageAlt: "Nexa Maruti Suzuki Ignis",
    imageCredit: "Photo: CarDekho",
    imageCreditUrl: "https://www.cardekho.com/carmodels/Maruti/Maruti_Ignis",
  },
  {
    model: "Maruti Suzuki Dzire Tour S",
    segment: "Sedan",
    capacity: "5 seats",
    powertrain: "Petrol / CNG",
    image: "/assets/images/fleet/dzire.jpg?v=2",
    imageAlt: "Maruti Suzuki Dzire Tour S",
    imageCredit: "Photo: CarDekho",
    imageCreditUrl: "https://www.cardekho.com/maruti/swift-dzire",
  },
  {
    model: "Hyundai Aura",
    segment: "Sedan",
    capacity: "5 seats",
    powertrain: "Petrol / CNG",
    image: "/assets/images/fleet/aura.jpg?v=2",
    imageAlt: "Hyundai Aura",
    imageCredit: "Photo: CarDekho",
    imageCreditUrl: "https://www.cardekho.com/hyundai/aura",
  },
  {
    model: "Honda City",
    segment: "Premium Sedan",
    capacity: "5 seats",
    powertrain: "Petrol",
    image: "/assets/images/fleet/honda-city.jpg?v=2",
    imageAlt: "Honda City",
    imageCredit: "Photo: CarDekho",
    imageCreditUrl: "https://www.cardekho.com/honda/city",
  },
  {
    model: "Honda Amaze",
    segment: "Sedan",
    capacity: "5 seats",
    powertrain: "Petrol",
    image: "/assets/images/fleet/honda-amaze.jpg?v=2",
    imageAlt: "Honda Amaze",
    imageCredit: "Photo: CarDekho",
    imageCreditUrl: "https://www.cardekho.com/honda/amaze",
  },
  {
    model: "Tata Tigor EV",
    segment: "Sedan",
    capacity: "5 seats",
    powertrain: "Electric",
    image: "/assets/images/fleet/tigor-ev.jpg?v=2",
    imageAlt: "Tata Tigor EV",
    imageCredit: "Photo: CarDekho",
    imageCreditUrl: "https://www.cardekho.com/tata/tigor-ev",
  },
  {
    model: "MG Windsor EV",
    segment: "Premium Sedan",
    capacity: "5 seats",
    powertrain: "Electric",
    image: "/assets/images/fleet/mg-windsor-ev.jpg?v=2",
    imageAlt: "MG Windsor EV",
    imageCredit: "Photo: CarDekho",
    imageCreditUrl: "https://www.cardekho.com/mg/windsor-ev",
  },
  {
    model: "Maruti Suzuki Ertiga",
    segment: "MPV",
    capacity: "7 seats",
    powertrain: "Petrol / CNG",
    image: "/assets/images/fleet/ertiga.jpg?v=2",
    imageAlt: "Maruti Suzuki Ertiga Tour M",
    imageCredit: "Photo: CarDekho",
    imageCreditUrl: "https://www.cardekho.com/maruti/ertiga",
  },
  {
    model: "Toyota Innova Crysta",
    segment: "MPV",
    capacity: "7 seats",
    powertrain: "Diesel",
    image: "/assets/images/fleet/innova-crysta.jpg?v=2",
    imageAlt: "Toyota Innova Crysta",
    imageCredit: "Photo: CarDekho",
    imageCreditUrl: "https://www.cardekho.com/toyota/innova-crysta",
  },
  {
    model: "Toyota Innova HyCross",
    segment: "MPV",
    capacity: "7 seats",
    powertrain: "Petrol / Hybrid",
    image: "/assets/images/fleet/innova-hycross.jpg?v=2",
    imageAlt: "Toyota Innova Hycross",
    imageCredit: "Photo: CarDekho",
    imageCreditUrl: "https://www.cardekho.com/toyota/innova-hycross",
  },
  {
    model: "Kia Carens",
    segment: "MPV",
    capacity: "7 seats",
    powertrain: "Petrol / Diesel",
    image: "/assets/images/fleet/kia-carens.jpg?v=2",
    imageAlt: "Kia Carens",
    imageCredit: "Photo: CarDekho",
    imageCreditUrl: "https://www.cardekho.com/kia/carens",
  },
  {
    model: "VinFast Limogreen",
    segment: "Premium MPV",
    capacity: "7 seats",
    powertrain: "Electric",
    image: "/assets/images/fleet/vinfast-limogreen.jpg?v=2",
    imageAlt: "VinFast Limogreen",
    imageCredit: "Photo: CarDekho",
    imageCreditUrl: "https://www.cardekho.com/vinfast/limo-green",
  },
  {
    model: "Tempo Traveller",
    segment: "Mass passenger",
    capacity: "Group travel",
    powertrain: "Configuration on request",
    image: "/assets/images/fleet/tempo-traveller.jpg?v=2",
    imageAlt: "Tempo Traveller",
    imageCredit: "Photo: CarDekho",
    imageCreditUrl: "https://www.cardekho.com/force/urbania",
  },
  {
    model: "Tata Winger",
    segment: "Mass passenger",
    capacity: "Group travel",
    powertrain: "Configuration on request",
    image: "/assets/images/fleet/tata-winger.jpg?v=2",
    imageAlt: "Tata Winger",
    imageCredit: "Photo: CarDekho",
    imageCreditUrl: "https://www.cardekho.com/tata/winger",
  },
  {
    model: "Force Urbania",
    segment: "Mass passenger",
    capacity: "Group travel",
    powertrain: "Configuration on request",
    image: "/assets/images/fleet/force-urbania.jpg?v=2",
    imageAlt: "Force Urbania",
    imageCredit: "Photo: CarDekho",
    imageCreditUrl: "https://www.cardekho.com/force/urbania",
  }
] satisfies Omit<FleetVehicle, "id">[];

function createFleet(prefix: string): FleetVehicle[] {
  return vehicleCatalog.map((vehicle, index) => ({
    id: `${prefix}${String(index + 1).padStart(2, "0")}`,
    ...vehicle
  }));
}

const airportFleet = createFleet("AP");
const cityFleet = createFleet("SD");
const intercityFleet = createFleet("VP");

const fleet = {
  airport: airportFleet,
  city: cityFleet,
  outstation: cityFleet,
  intercity: intercityFleet,
  "self-drive": cityFleet,
  "vision-plus": intercityFleet
};

export type FleetServiceType = keyof typeof fleet;
export type CompanyConfig = typeof company;

export const siteConfig = {
  company,
  fleet,
  googleRating: {
    rating: 0,
    reviewCount: 0,
    profileUrl:
      "https://www.google.com/maps/place/PariShree+Tours+and+Travels/@18.4810742,73.958323,17z/data=!3m1!4b1!4m6!3m5!1s0x3bc2e9d93005ac3d:0x4846afab32e90e9e!8m2!3d18.4810742!4d73.958323!16s%2Fg%2F11_284tp8y?entry=ttu&g_ep=EgoyMDI2MTIxNS4wIKXMDSoASAFQAw%3D%3D",
    reviews: []
  },
  travelGallery: [] as TravelGalleryItem[],
  booking: {
    vehicleCategories: [
      { value: "all", label: "All Categories" },
      { value: "hatchback", label: "Hatchback" },
      { value: "sedan", label: "Sedan" },
      { value: "mpv", label: "MPV" },
      { value: "mass-passenger", label: "Mass passenger vehicles" },
      { value: "electric", label: "Electric" }
    ],
    locations: [
      "Pune, Maharashtra",
      "Mumbai, Maharashtra",
      "Nashik, Maharashtra",
      "Pune Airport, Lohegaon",
      "Pune Railway Station",
      "Bhekrai Nagar, Hadapsar, Pune",
      "Hinjewadi, Pune",
      "Baner, Pune",
      "Koregaon Park, Pune",
      "Viman Nagar, Pune",
      "Kharadi, Pune",
      "Pimpri-Chinchwad, Pune",
      "Lonavala, Maharashtra",
      "Mahabaleshwar, Maharashtra",
      "Kolhapur, Maharashtra",
      "Chhatrapati Sambhaji Nagar, Maharashtra",
      "Shirdi, Maharashtra",
      "Nagpur, Maharashtra",
      "Solapur, Maharashtra",
      "Satara, Maharashtra",
      "Ratnagiri, Maharashtra",
      "Thane, Maharashtra",
      "Navi Mumbai, Maharashtra",
      "Mumbai International Airport, T2"
    ]
  },
  popularRoutes: [
    {
      name: "Pune to Mumbai",
      duration: "~3.5 hrs",
      priceLabel: "Affordable fares",
      image: "/assets/images/fleet/innova-crysta.jpg?v=2"
    },
    {
      name: "Pune to Nashik",
      duration: "~4 hrs",
      priceLabel: "Affordable fares",
      image: "/assets/images/fleet/ertiga.jpg?v=2"
    },
    {
      name: "Pune to Shirdi",
      duration: "~4.5 hrs",
      priceLabel: "Affordable fares",
      image: "/assets/images/fleet/wagonr.jpg?v=2"
    },
    {
      name: "Pune to Hyderabad",
      duration: "~8 hrs",
      priceLabel: "Affordable fares",
      image: "/assets/images/fleet/innova-hycross.jpg?v=2"
    }
  ]
};

export const fleetServiceTypes = Object.keys(fleet) as FleetServiceType[];

export function isFleetServiceType(value: string): value is FleetServiceType {
  return Object.hasOwn(fleet, value);
}
