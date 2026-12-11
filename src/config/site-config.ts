export interface FleetVehicle {
  id: string;
  model: string;
  segment: string;
  capacity: string;
  rate_per_day: number;
  image?: string;
  image_path?: string;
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
Travel date: {{travelDate}}`
      },
      enquiryCustomer: {
        subject: "We received your ride enquiry",
        body: `Hello {{name}},

Thank you for contacting {{companyName}} about {{enquiryAbout}}. We have received your enquiry and will review your trip details. Our team will contact you soon to confirm the arrangements.

Pickup: {{pickup}}
Drop: {{drop}}
Travel date: {{travelDate}}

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
    model: "Maruti Swift",
    segment: "Hatchback",
    capacity: "5 Passengers",
    rate_per_day: 1800,
    image: "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=600&q=80"
  },
  {
    model: "Hyundai i20",
    segment: "Hatchback",
    capacity: "5 Passengers",
    rate_per_day: 1900,
    image: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=600&q=80"
  },
  {
    model: "Honda City",
    segment: "Sedan",
    capacity: "5 Passengers",
    rate_per_day: 2200,
    image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=600&q=80"
  },
  {
    model: "Toyota Innova",
    segment: "SUV",
    capacity: "7 Passengers",
    rate_per_day: 3800,
    image: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=600&q=80"
  },
  {
    model: "Mahindra XUV",
    segment: "SUV",
    capacity: "7 Passengers",
    rate_per_day: 4000,
    image: "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=600&q=80"
  },
  {
    model: "Tata Nexon",
    segment: "SUV",
    capacity: "5 Passengers",
    rate_per_day: 2500,
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80"
  },
  {
    model: "Kia Seltos",
    segment: "SUV",
    capacity: "5 Passengers",
    rate_per_day: 2700,
    image: "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=600&q=80"
  },
  {
    model: "BMW 3 Series",
    segment: "Luxury",
    capacity: "5 Passengers",
    rate_per_day: 8500,
    image: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=600&q=80"
  },
  {
    model: "Mercedes C-Class",
    segment: "Luxury",
    capacity: "5 Passengers",
    rate_per_day: 9000,
    image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=600&q=80"
  },
  {
    model: "Audi A4",
    segment: "Luxury",
    capacity: "5 Passengers",
    rate_per_day: 8800,
    image: "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=600&q=80"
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
  booking: {
    vehicleCategories: [
      { value: "all", label: "All Categories" },
      { value: "hatchback", label: "Hatchback" },
      { value: "sedan", label: "Sedan" },
      { value: "suv", label: "SUV" },
      { value: "luxury", label: "Luxury" }
    ]
  },
  popularRoutes: [
    {
      name: "Pune to Mumbai",
      duration: "~3.5 hrs",
      price: "₹1,499",
      image: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=600&q=80"
    },
    {
      name: "Pune to Nashik",
      duration: "~4 hrs",
      price: "₹1,299",
      image: "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=600&q=80"
    },
    {
      name: "Pune to Shirdi",
      duration: "~4.5 hrs",
      price: "₹1,699",
      image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80"
    },
    {
      name: "Pune to Hyderabad",
      duration: "~8 hrs",
      price: "₹3,999",
      image: "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=600&q=80"
    }
  ]
};

export const fleetServiceTypes = Object.keys(fleet) as FleetServiceType[];

export function isFleetServiceType(value: string): value is FleetServiceType {
  return Object.hasOwn(fleet, value);
}
