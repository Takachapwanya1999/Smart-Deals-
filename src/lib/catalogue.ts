export type Field = {
  name: string;
  label: string;
  type?: string;
  options?: string[];
  suggestions?: string[];
  optional?: boolean;
};
const field = (
  name: string,
  label: string,
  type = "text",
  optional = false,
): Field => ({ name, label, type, optional });
const select = (name: string, label: string, options: string[]): Field => ({
  name,
  label,
  options,
});
export const southAfricanVisaServices = [
  "General work visa",
  "Critical skills visa",
  "Corporate visa",
  "Intra-company transfer visa",
  "Permanent residence",
  "Life partner visa",
  "Spousal visa",
  "Waivers",
  "Visa extension",
  "Relative visa",
  "Medical visa",
  "Volunteer visa",
  "Study visa",
  "Treaty visa",
  "Tourism visa",
];

export const internationalVisaDestinations = [
  "Australia",
  "Canada",
  "China",
  "Czech Republic",
  "Finland",
  "Germany",
  "Hungary",
  "Ireland",
  "Israel",
  "Lithuania",
  "Malaysia",
  "New Zealand",
  "Poland",
  "Thailand",
  "United Arab Emirates (Dubai)",
  "United Kingdom",
  "United States (USA)",
];

export const services = [
  {
    id: "immigration",
    name: "Immigration & Relocation",
    slug: "immigration-relocation",
    searchTitle: "Immigration, Visa & Relocation Support",
    title: "Build Your Future Beyond Borders.",
    tagline: "Build Your Future.",
    description:
      "Get help preparing visa documents, coordinating appointments and planning your relocation to South Africa or abroad.",
    offerings: [
      "Visa application administration enquiries",
      "Document preparation and checklists",
      "Relocation planning",
      "Appointment coordination",
      "Settlement planning",
    ],
    fields: [
      {
        ...field("destination", "Destination country"),
        suggestions: ["South Africa", ...internationalVisaDestinations],
      },
      select("category", "Visa category or service", [
        ...southAfricanVisaServices,
        "Visitor",
        "Study",
        "Work",
        "Business",
        "Family or spouse",
        "Renewal or extension",
        "Unsure",
      ]),
      field("consultation", "Preferred consultation date", "date", true),
    ],
    faq: "Can you guarantee a visa outcome?",
    answer:
      "Visa decisions are made by the relevant immigration authorities and approval cannot be guaranteed. Ask us about administrative and relocation support for your circumstances.",
  },
  {
    id: "travel",
    name: "Travel & Mobility",
    slug: "travel-mobility",
    searchTitle: "Flights, Accommodation & Travel Planning",
    title: "Explore More. Travel with Confidence.",
    tagline: "Explore More.",
    description:
      "Plan domestic and international trips with help arranging flights, accommodation, airport transfers and group travel.",
    offerings: [
      "Flight booking assistance",
      "Accommodation assistance",
      "Airport transfers",
      "Corporate and group travel",
      "Holiday and itinerary planning",
      "Travel insurance enquiries",
    ],
    fields: [
      field("origin", "Departure country"),
      field("city", "Departure city"),
      field("destination", "Destination"),
      field("departure", "Departure date", "date"),
      field("returnDate", "Return date", "date", true),
      field("travellers", "Number of travellers", "number"),
      select("class", "Travel class", [
        "Economy",
        "Premium Economy",
        "Business",
        "First",
        "Flexible",
      ]),
      field("budget", "Estimated budget and currency", "text", true),
    ],
    faq: "Can I book flights directly on the website?",
    answer:
      "Submit a travel quotation request with your itinerary. Availability and pricing are confirmed during consultation.",
  },
  {
    id: "vehicles",
    name: "Motor Vehicles",
    slug: "motor-vehicles",
    searchTitle: "Vehicle Sourcing, Imports & Transport",
    title: "Drive Your Dreams.",
    tagline: "Drive Your Dreams.",
    description:
      "Browse published vehicle listings or ask for help sourcing, importing, exporting or transporting a specific vehicle.",
    offerings: [
      "Vehicle sourcing and sales",
      "Vehicle import and export coordination",
      "Procurement support",
      "Vehicle transportation",
      "Documentation and customs coordination",
    ],
    fields: [
      field("make", "Manufacturer", "text", true),
      field("model", "Model", "text", true),
      field("budget", "Budget and currency", "text", true),
      field("vehicle", "Listing reference", "text", true),
    ],
    faq: "Can you source a vehicle that is missing from the marketplace?",
    answer:
      "Submit a sourcing enquiry with your preferred model, condition and budget so we can discuss the options.",
  },
  {
    id: "logistics",
    name: "Logistics & Clearing",
    slug: "logistics-clearing",
    searchTitle: "Freight, Logistics & Customs Clearing",
    title: "From Origin to Destination.",
    tagline: "From Origin to Destination.",
    description:
      "Plan road, air or sea freight with help coordinating cross-border transport, cargo handling and customs clearance.",
    offerings: [
      "Road, air and sea freight",
      "Cross-border transportation",
      "Customs clearance coordination",
      "Cargo handling and warehousing coordination",
      "Freight forwarding",
      "Vehicle transportation",
    ],
    fields: [
      field("origin", "Country of origin"),
      field("collection", "Collection address"),
      field("destination", "Destination country"),
      field("delivery", "Delivery address"),
      field("cargo", "Cargo description"),
      field("weight", "Cargo weight (kg)", "number"),
      field("dimensions", "Cargo dimensions and units"),
      select("method", "Transport method", ["Road", "Air", "Sea", "Flexible"]),
      field("deliveryDate", "Expected delivery date", "date", true),
    ],
    faq: "How can I check my shipment status?",
    answer:
      "Sign in to the client portal and use your reference to access verified updates for your request.",
  },
  {
    id: "trade",
    name: "Import & Export",
    slug: "import-export",
    searchTitle: "Import, Export & Product Sourcing",
    title: "Global Trade. Local Support.",
    tagline: "Global Trade. Local Support.",
    description:
      "Get help sourcing products, coordinating suppliers and preparing import and export documents for international shipments.",
    offerings: [
      "International product sourcing",
      "Supplier and procurement coordination",
      "Import and export assistance",
      "Trade documentation",
      "Customs compliance coordination",
      "Commercial cargo transportation",
    ],
    fields: [
      select("direction", "Trade direction", ["Import", "Export"]),
      field("product", "Product description"),
      field("quantity", "Quantity and units"),
      field("origin", "Country of origin"),
      field("destination", "Destination country"),
      field("value", "Estimated shipment value and currency"),
      select("method", "Shipping method", ["Road", "Air", "Sea", "Flexible"]),
      field("timeframe", "Required delivery timeframe"),
      field("documents", "Documentation requirements", "text", true),
    ],
    faq: "What information helps you assess a trade enquiry?",
    answer:
      "Share the product description, quantity, origin, destination and timeframe. Your consultant can confirm the documents required for your shipment.",
  },
] satisfies {
  id: "immigration" | "travel" | "vehicles" | "logistics" | "trade";
  name: string;
  slug: string;
  searchTitle: string;
  title: string;
  tagline: string;
  description: string;
  offerings: string[];
  fields: Field[];
  faq: string;
  answer: string;
}[];
export const company = {
  brand: "Smart Deals Global",
  name: "Smart Deals Global (Pty) Ltd",
  description:
    "Smart Deals Global helps people and businesses plan relocations, arrange travel, source vehicles, move freight and manage imports and exports.",
  slogan: "Moving People. Moving Goods. Moving Opportunities.",
  registrationNumber: "2026/915101/07",
  taxReferenceNumber: "9394822234",
  address:
    "269 Von Willich, 66 Corporate Park Office, Centurion, Gauteng, South Africa",
  founder: "Antony Muzambi",
};
export const stages = [
  "Request Received",
  "Quotation Issued",
  "Booking Confirmed",
  "Cargo Collected",
  "In Transit",
  "Customs Clearance",
  "Out for Delivery",
  "Delivered",
  "Documents Requested",
  "Documents Received",
  "Application Submitted",
  "Decision Received",
  "Completed",
] as const;
