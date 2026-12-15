import type { ReactNode } from "react";

function Pending({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="pending-view">
      <span className="sr-only" role="status">
        Loading {label}…
      </span>
      <div aria-hidden="true">{children}</div>
    </div>
  );
}

function Lines({ count = 3 }: { count?: number }) {
  return (
    <div className="placeholder-lines">
      {Array.from({ length: count }, (_, i) => (
        <span className="placeholder" key={i} />
      ))}
    </div>
  );
}

function Fields({ count = 3 }: { count?: number }) {
  return (
    <div className="panel placeholder-stack">
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <span className="placeholder placeholder-label" />
          <span className="placeholder placeholder-field" />
        </div>
      ))}
      <span className="placeholder placeholder-button" />
    </div>
  );
}

function HeroCopy() {
  return (
    <div className="placeholder-stack placeholder-copy">
      <span className="placeholder placeholder-label" />
      <div>
        <span className="placeholder placeholder-headline" />
        <span className="placeholder placeholder-headline" />
      </div>
      <Lines />
      <div className="placeholder-actions">
        <span className="placeholder placeholder-button" />
        <span className="placeholder placeholder-button" />
      </div>
    </div>
  );
}

function Poster({ home = false }: { home?: boolean }) {
  return (
    <div className="globe-scene" data-halo-clearance={!home}>
      <img className="globe-poster" src="/assets/globe-poster.svg" alt="" />
    </div>
  );
}

export function HomeLoading() {
  return (
    <Pending label="home page">
      <div className="hero hero-home">
        <div className="shell hero-content">
          <HeroCopy />
        </div>
        <div className="hero-globe-wrap">
          <Poster home />
        </div>
      </div>
      <div className="services">
        <div className="shell">
          <span className="placeholder placeholder-title" />
        </div>
      </div>
    </Pending>
  );
}

function GlobeLoading({ label, hero }: { label: string; hero: string }) {
  return (
    <Pending label={label}>
      <div className={hero}>
        <div className={`shell ${hero}-inner`}>
          <HeroCopy />
          <div
            className={`${hero === "service-index-hero" ? "service-index" : hero}-globe`}
          >
            <Poster />
          </div>
        </div>
      </div>
      <div className="section shell">
        <span className="placeholder placeholder-title" />
      </div>
    </Pending>
  );
}

export function ServicesLoading() {
  return <GlobeLoading label="services" hero="service-index-hero" />;
}
export function DivisionLoading() {
  return <GlobeLoading label="service details" hero="service-detail-hero" />;
}
export function InsightsLoading() {
  return <GlobeLoading label="guides" hero="insights-hero" />;
}
export function AboutLoading() {
  return (
    <Pending label="about Smart Deals">
      <div className="about-hero">
        <div className="shell about-hero-grid">
          <HeroCopy />
          <div className="placeholder placeholder-photo" />
        </div>
      </div>
    </Pending>
  );
}

function Page({
  label,
  children,
  layout = "prose",
  summary = false,
}: {
  label: string;
  children: ReactNode;
  layout?: string;
  summary?: boolean;
}) {
  return (
    <Pending label={label}>
      <div className="page-intro">
        <div className="shell placeholder-stack">
          <span className="placeholder placeholder-title" />
          {summary && <Lines count={2} />}
        </div>
      </div>
      <div className="section">
        <div className={`shell ${layout}`}>{children}</div>
      </div>
    </Pending>
  );
}

function Text() {
  return (
    <div className="placeholder-stack">
      <span className="placeholder placeholder-subtitle" />
      <Lines count={4} />
      <Lines />
    </div>
  );
}

export function ArticleLoading() {
  return (
    <Page label="article">
      <Text />
    </Page>
  );
}
export function PolicyLoading() {
  return (
    <Page label="privacy policy" layout="contact-layout" summary>
      <Lines count={8} />
      <Text />
    </Page>
  );
}
export function ContactLoading() {
  return (
    <Page label="contact details" layout="contact-layout" summary>
      <Text />
      <Fields />
    </Page>
  );
}
export function QuoteLoading() {
  return (
    <Page label="enquiry">
      <Fields count={4} />
    </Page>
  );
}
export function TrackLoading() {
  return (
    <Page label="request tracking" summary>
      <Fields count={1} />
    </Page>
  );
}
export function ResetLoading() {
  return (
    <Page label="password reset">
      <Fields count={1} />
    </Page>
  );
}
export function PortalLoading() {
  return (
    <Pending label="client portal">
      <div className="section soft">
        <div className="shell split">
          <span className="placeholder placeholder-title" />
          <Fields count={2} />
        </div>
      </div>
    </Pending>
  );
}

export function WorkspaceLoading() {
  return (
    <Page label="workspace" layout="placeholder-stack" summary>
      <div className="placeholder-actions">
        <span className="placeholder placeholder-button" />
        <span className="placeholder placeholder-button" />
      </div>
      <div className="panel">
        <Lines count={6} />
      </div>
    </Page>
  );
}

function VehicleGrid() {
  return (
    <div className="inventory-grid">
      {[1, 2, 3].map((i) => (
        <div className="placeholder-stack" key={i}>
          <div className="placeholder vehicle-image" />
          <Lines />
        </div>
      ))}
    </div>
  );
}

export function MarketplaceLoading() {
  return (
    <Page label="marketplace" layout="placeholder-stack" summary>
      <span className="placeholder placeholder-subtitle" />
      <VehicleGrid />
    </Page>
  );
}
export function VehiclesLoading() {
  return (
    <Pending label="vehicle listings">
      <VehicleGrid />
    </Pending>
  );
}
export function VehicleLoading() {
  return (
    <Page label="vehicle details" layout="split" summary>
      <span className="placeholder placeholder-photo" />
      <Text />
    </Page>
  );
}
export function ResourcesLoading() {
  return (
    <Pending label="published resources">
      <Lines count={2} />
    </Pending>
  );
}

export function RequestLoading() {
  return (
    <Page label="request details" layout="split">
      <Text />
      <Fields count={2} />
    </Page>
  );
}

// The staff layout already owns the heading and navigation.
export function TableLoading() {
  return (
    <Pending label="records">
      <div className="placeholder-stack">
        <span className="placeholder placeholder-subtitle" />
        <span className="placeholder placeholder-field" />
        <div className="panel">
          <Lines count={7} />
        </div>
      </div>
    </Pending>
  );
}
export function EnquiryLoading() {
  return (
    <Pending label="enquiry details">
      <div className="split">
        <Text />
        <Fields count={2} />
      </div>
    </Pending>
  );
}
export function EditorLoading() {
  return (
    <Pending label="editor">
      <Fields count={5} />
    </Pending>
  );
}
