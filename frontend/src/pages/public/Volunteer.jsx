import { useState } from "react";
import { ArrowRight, HeartHandshake } from "lucide-react";
import api from "../../services/api";

const interests = ["Learning support", "Community care", "Events", "Environment", "Administration"];

export default function Volunteer() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", location: "", availability: "", message: "" });
  const [selected, setSelected] = useState([]);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function toggleInterest(value) {
    setSelected((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
  }

  async function submit(event) {
    event.preventDefault();
    setSubmitting(true);
    setStatus({ type: "", message: "" });
    try {
      const { data } = await api.post("/volunteers", { ...form, interests: selected });
      setStatus({ type: "success", message: data.message });
      setForm({ name: "", email: "", phone: "", location: "", availability: "", message: "" });
      setSelected([]);
    } catch (error) {
      setStatus({ type: "error", message: error.response?.data?.message || "We couldn’t send your details just now. Please try again shortly." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <section className="page-intro volunteer-intro"><div className="container page-intro-grid"><div><span className="eyebrow">Offer your time. Share your heart.</span><h1>Be part of <em>something good.</em></h1><p>Bring your skills, your curiosity, or simply your willingness to help. There is a place for you in our community.</p></div><div className="volunteer-stamp"><HeartHandshake size={42} /><span>Seva begins<br />with showing up.</span></div></div></section>
      <section className="section container volunteer-layout"><div className="volunteer-aside"><span className="eyebrow">A little of your time can mean a lot</span><h2>Many hands, one caring community.</h2><p>Tell us what you enjoy and when you’re available. Our team will be in touch to find a way to make your contribution meaningful.</p><ul><li>Learning and reading support</li><li>Community events and activities</li><li>Care, outreach, and practical help</li></ul></div>
        <form className="form-card" onSubmit={submit}>
          <h2>Volunteer with us</h2><p className="form-intro">Fields marked with * are required.</p>
          {status.message && <div className={`form-message ${status.type}`} role="status">{status.message}</div>}
          <div className="form-row"><label>Full name *<input name="name" value={form.name} onChange={update} required maxLength="120" autoComplete="name" /></label><label>Email address *<input name="email" type="email" value={form.email} onChange={update} required maxLength="254" autoComplete="email" /></label></div>
          <div className="form-row"><label>Phone number *<input name="phone" type="tel" value={form.phone} onChange={update} required maxLength="30" autoComplete="tel" /></label><label>City or area<input name="location" value={form.location} onChange={update} maxLength="160" autoComplete="address-level2" /></label></div>
          <fieldset><legend>What would you like to help with?</legend><div className="checkbox-grid">{interests.map((interest) => <label className="checkbox-label" key={interest}><input type="checkbox" checked={selected.includes(interest)} onChange={() => toggleInterest(interest)} />{interest}</label>)}</div></fieldset>
          <label>When are you usually available?<input name="availability" value={form.availability} onChange={update} maxLength="200" placeholder="For example, weekday evenings" /></label>
          <label>Anything else you’d like us to know?<textarea name="message" rows="4" value={form.message} onChange={update} maxLength="2000" /></label>
          <button className="button" type="submit" disabled={submitting}>{submitting ? "Sending…" : "Send my interest"} <ArrowRight size={17} /></button>
          <p className="privacy-note">Your details are shared with the Ashram team only to follow up on your volunteer interest.</p>
        </form>
      </section>
    </>
  );
}
