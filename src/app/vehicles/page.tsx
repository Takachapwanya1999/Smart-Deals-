import { publicMetadata } from "@/lib/discovery";
import Form from "next/form";
import { Suspense, type ReactNode } from "react";
import { VehiclesLoading } from "@/components/skeletons";
import Link from "next/link";
import { ArrowRight, CarFront, Fuel, Gauge } from "lucide-react";
import { PageIntro } from "@/components/site";
import { VehicleCards } from "@/components/vehicles";
import { listVehicles } from "@/lib/db";

export const metadata = publicMetadata(
  "/vehicles",
  "Vehicle Marketplace & Sourcing",
  "Search published Smart Deals Global vehicle listings by make, model, fuel, year and more, or request help sourcing a vehicle.",
);

const filters = [
  ["year", "Year"],
  ["price", "Maximum price"],
  ["mileage", "Maximum mileage (km)"],
];
const fuelCategories = ["Petrol", "Diesel", "Hybrid", "Electric"];
const transmissionCategories = ["Automatic", "Manual"];

export default async function Marketplace({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const search = await searchParams;
  const query = Object.fromEntries(
    Object.entries(search).filter(
      (entry): entry is [string, string] => typeof entry[1] === "string",
    ),
  );
  const page = /^\d{1,5}$/.test(query.page ?? "")
    ? Math.max(1, Number(query.page))
    : 1;
  const filtered = Object.entries(query).some(
    ([key, value]) => key !== "page" && key !== "currency" && Boolean(value),
  );
  const categoryLink = (key: string, value?: string) => {
    const next: Record<string, string> = { ...query, page: "1" };
    delete next[key];
    if (value) next[key] = value;
    return "/vehicles?" + new URLSearchParams(next);
  };

  const results = listVehicles(24, { ...query, page: String(page) });
  const queryKey = new URLSearchParams(query).toString();
  // On a filtered page the form is useful even when the result is empty.
  // For an unfiltered visit, keep the existing sourcing-only empty state.
  const showFilters = filtered || page > 1;
  const controls = (
    <>
      <div className="vehicle-search-intro">
        <div>
          <h2>Filter vehicles</h2>
        </div>
        <p>
          Use fuel type and transmission to filter the published inventory.
          Other filters are available in the search below.
        </p>
      </div>
      <div
        className="vehicle-categories"
        aria-label="Filter vehicles by fuel type"
      >
        <Link
          prefetch={false}
          scroll={false}
          className={!query.fuel ? "category-chip selected" : "category-chip"}
          href={categoryLink("fuel")}
        >
          <CarFront size={18} />
          All listings
        </Link>
        {fuelCategories.map((fuel) => (
          <Link
            prefetch={false}
            scroll={false}
            key={fuel}
            className={
              query.fuel === fuel ? "category-chip selected" : "category-chip"
            }
            href={categoryLink("fuel", fuel)}
          >
            <Fuel size={17} />
            {fuel}
          </Link>
        ))}
        {transmissionCategories.map((transmission) => (
          <Link
            prefetch={false}
            scroll={false}
            key={transmission}
            className={
              query.transmission === transmission
                ? "category-chip selected"
                : "category-chip"
            }
            href={categoryLink("transmission", transmission)}
          >
            <Gauge size={17} />
            {transmission}
          </Link>
        ))}
      </div>

      <Form
        className="vehicle-search panel"
        action="/vehicles"
        key={queryKey}
        scroll={false}
      >
        <div className="fields">
          <label className="field vehicle-query">
            Search make, model or details
            <input
              name="q"
              type="search"
              defaultValue={query.q}
              placeholder="For example, Toyota Corolla"
              maxLength={60}
            />
          </label>
          <label className="field">
            Fuel type
            <select name="fuel" defaultValue={query.fuel ?? ""}>
              <option value="">Any fuel</option>
              {fuelCategories.map((fuel) => (
                <option key={fuel}>{fuel}</option>
              ))}
            </select>
          </label>
          <label className="field">
            Transmission
            <select name="transmission" defaultValue={query.transmission ?? ""}>
              <option value="">Any transmission</option>
              {transmissionCategories.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </label>
          {filters.map(([name, label]) => (
            <label className="field" key={name}>
              {label}
              <input
                name={name}
                inputMode="numeric"
                defaultValue={query[name]}
                maxLength={10}
              />
            </label>
          ))}
          <label className="field">
            Availability
            <select name="availability" defaultValue={query.availability ?? ""}>
              <option value="">Any status</option>
              <option>Available</option>
              <option>Reserved</option>
              <option>Sold</option>
            </select>
          </label>
          <input
            type="hidden"
            name="currency"
            value={query.currency ?? "ZAR"}
          />
        </div>
        <div className="actions">
          <button className="button blue">
            Search vehicles <ArrowRight size={16} />
          </button>
          <Link className="button" href="/vehicles">
            Clear filters
          </Link>
        </div>
      </Form>

      <div className="vehicle-results-head">
        <h2>Vehicle listings</h2>
        {filtered && <p>Results for your selected filters</p>}
      </div>
    </>
  );
  return (
    <>
      <PageIntro
        label="Motor Vehicles"
        title="Vehicle marketplace"
        description="Browse available listings or ask us to source a vehicle that fits your budget."
      />
      <section className="section vehicle-market">
        <div className="shell">
          {showFilters && controls}
          <Suspense key={queryKey} fallback={<VehiclesLoading />}>
            <Listings
              results={results}
              query={query}
              page={page}
              filtered={filtered}
              controls={showFilters ? null : controls}
            />
          </Suspense>
        </div>
      </section>
      <Suspense fallback={null}>
        <Sourcing results={results} />
      </Suspense>
    </>
  );
}

type Results = ReturnType<typeof listVehicles>;

async function Listings({
  results,
  query,
  page,
  filtered,
  controls,
}: {
  results: Results;
  query: Record<string, string>;
  page: number;
  filtered: boolean;
  controls: ReactNode;
}) {
  const vehicles = await results;
  const pageLink = (nextPage: number) =>
    "/vehicles?" + new URLSearchParams({ ...query, page: String(nextPage) });
  return (
    <>
      {!!vehicles?.length && controls}
      <VehicleCards vehicles={vehicles} filtered={filtered} />
      <nav className="vehicle-pagination" aria-label="Vehicle listing pages">
        {vehicles && page > 1 && (
          <Link className="button" href={pageLink(page - 1)}>
            Previous page
          </Link>
        )}
        {vehicles?.length === 24 && (
          <Link className="button blue" href={pageLink(page + 1)}>
            More listings <ArrowRight size={16} />
          </Link>
        )}
      </nav>
    </>
  );
}

async function Sourcing({ results }: { results: Results }) {
  if (!(await results)?.length) return null;
  return (
    <section className="section soft sourcing-section">
      <div className="shell sourcing-inner">
        <div>
          <h2>Need a different vehicle?</h2>
        </div>
        <div>
          <p>
            Share the make, model, budget and any preferences. We’ll open the
            Motor Vehicles enquiry form with that division selected.
          </p>
          <Link className="button gold" href="/quote?division=vehicles">
            Ask about sourcing <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
