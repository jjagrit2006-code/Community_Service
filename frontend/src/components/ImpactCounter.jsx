import { useEffect, useState } from "react";
import api from "../services/api";

const fallbackMetrics = [
  { label: "Children supported", value: 240, unit: "+" },
  { label: "Community meals shared", value: 1800, unit: "+" },
  { label: "Dedicated volunteers", value: 65, unit: "+" },
];

export default function ImpactCounter() {
  const [metrics, setMetrics] = useState(fallbackMetrics);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    api.get("/impact")
      .then(({ data }) => { if (data.metrics?.length) setMetrics(data.metrics); })
      .catch(() => setFallback(true));
  }, []);
  return (
    <section className="impact-section">
      <div className="container">
        <div className="section-heading centered"><span className="eyebrow">Small acts, lasting change</span><h2>Seva that touches lives</h2><p>Every number represents a neighbour, a new possibility, and a community that cares.</p></div>
        <div className="impact-grid">{metrics.map((metric) => <article className="impact-item" key={metric._id || metric.label}><strong>{Number(metric.value).toLocaleString("en-IN")}{metric.unit}</strong><span>{metric.label}</span></article>)}</div>
        {fallback && <p className="quiet-note centered">Illustrative figures for preview. Replace these with Ashram-verified impact data.</p>}
      </div>
    </section>
  );
}
