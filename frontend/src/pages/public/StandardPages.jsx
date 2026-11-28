import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, MapPin, HeartHandshake, BookOpen, Leaf } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { photos } from "../../data/photos";

const fallbackPrograms = [
  { title: "Learning Together", category: "Education", summary: "A welcoming place for children to learn, grow, and imagine a brighter future.", description: "Volunteer-led learning support, reading circles, and creative activities help children build confidence and curiosity.", imageUrl: photos.learning },
  { title: "Care & Nourishment", category: "Community care", summary: "Nutritious meals and compassionate support for families in our community.", description: "We bring neighbours together through meal support, practical care, and regular community check-ins.", imageUrl: photos.food },
  { title: "Green Neighbourhoods", category: "Environment", summary: "Growing a healthier environment through shared gardens and local action.", description: "Community gardening days invite children and families to learn about sustainability through hands-on work.", imageUrl: photos.garden },
];

function PageIntro({ eyebrow, title, copy, image }) {
  return <section className="page-intro"><div className="container page-intro-grid"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{copy}</p></div>{image && <img src={image} alt="" />}</div></section>;
}

export function About() {
  return (
    <>
      <PageIntro eyebrow="Our story" title={<>A place where <em>every person matters.</em></>} copy="Maharshi Dayanand Sneh Ashram is built on a simple belief: when people care for one another, a community can flourish." image={photos.community} />
      <section className="section container story-layout"><div><span className="eyebrow">Seva, with an open heart</span><h2>Rooted in compassion. Focused on possibility.</h2><p>We work alongside children, families, and neighbours—creating opportunities for learning, offering practical support, and making space for people to shape their own futures.</p><p>Our approach is grounded in respect. We listen first, build relationships over time, and believe that meaningful change is something we create together.</p><Link className="button" to="/volunteer">Be part of the story <ArrowRight size={17} /></Link></div><div className="story-values"><div><BookOpen /><h3>Learning</h3><p>Every child deserves encouragement, curiosity, and the freedom to dream.</p></div><div><HeartHandshake /><h3>Care</h3><p>We show up with kindness and stand beside people through everyday challenges.</p></div><div><Leaf /><h3>Community</h3><p>We grow stronger when every neighbour has a voice and a place to belong.</p></div></div></section>
    </>
  );
}

export function Programs() {
  const [programs, setPrograms] = useState(fallbackPrograms);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    api.get("/programs")
      .then(({ data }) => { if (data.programs?.length) setPrograms(data.programs); })
      .catch(() => setFallback(true));
  }, []);
  return (
    <>
      <PageIntro eyebrow="What we do" title={<>Care in action, <em>every day.</em></>} copy="Our programmes respond to what our community needs, built on dignity, trust, and the belief that everyone has something to contribute." />
      <section className="section container"><div className="program-grid program-grid-wide">{programs.map((program, index) => <article className="program-card" key={program._id || program.slug || program.title}><img src={program.imageUrl || fallbackPrograms[index % fallbackPrograms.length].imageUrl} alt="" loading="lazy" /><div className="program-card-body"><span className="eyebrow">{program.category}</span><h2>{program.title}</h2><p>{program.description || program.summary}</p></div></article>)}</div>{fallback && <p className="quiet-note">Showing community programme highlights while live updates reconnect.</p>}</section>
    </>
  );
}

export function Events() {
  const [events, setEvents] = useState([]);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    api.get("/events?all=true")
      .then(({ data }) => setEvents(data.events || []))
      .catch(() => setFallback(true));
  }, []);
  return (
    <>
      <PageIntro eyebrow="Gather with us" title={<>Good things happen <em>together.</em></>} copy="Join us for learning days, community gatherings, and moments of shared service." />
      <section className="section container">
        {fallback && <p className="notice">Live event updates are temporarily unavailable. Please check back soon.</p>}
        {events.length ? <div className="event-list">{events.map((event) => <article className="event-row" key={event._id}><div className="event-date"><span>{new Date(event.startsAt).toLocaleDateString("en-IN", { day: "2-digit" })}</span>{new Date(event.startsAt).toLocaleDateString("en-IN", { month: "short" })}</div><div className="event-row-copy"><span className="eyebrow">{event.status}</span><h2>{event.title}</h2><p>{event.description}</p><span className="event-location"><MapPin size={16} /> {event.location}</span></div><CalendarDays className="event-icon" /></article>)}</div> : !fallback && <p>New community gatherings are being planned. Please visit again soon.</p>}
      </section>
    </>
  );
}

export function Donate() {
  return (
    <>
      <PageIntro eyebrow="Support our cause" title={<>Your generosity makes <em>care possible.</em></>} copy="Every contribution helps us create more opportunities for learning, nourishment, and community care." image={photos.food} />
      <section className="section container donate-layout"><div><span className="eyebrow">A shared act of kindness</span><h2>Support, in the way that feels right to you.</h2><p>Your support can help sustain community programmes and bring practical care to children and families. We do not collect payment details on this website.</p><p>To make a contribution, please contact the Ashram team directly for verified donation instructions and any applicable tax documentation.</p><Link className="button" to="/contact">Get in touch <ArrowRight size={17} /></Link></div><aside className="donate-note"><HeartHandshake size={30} /><h3>Thank you for standing with us</h3><p>Every act of generosity, large or small, helps a community move forward together.</p><span>सर्वे भवन्तु सुखिनः</span></aside></section>
    </>
  );
}

export function Contact() {
  return (
    <>
      <PageIntro eyebrow="We’d love to hear from you" title={<>A conversation can be <em>a beginning.</em></>} copy="Want to learn more, volunteer, or support our work? Reach out and we’ll be glad to connect." />
      <section className="section container contact-layout"><div><span className="eyebrow">Connect with the Ashram</span><h2>Let’s make something good happen.</h2><p>For accurate contact details and donation guidance, please reach out through the Ashram’s verified community channels or visit in person.</p><p className="quiet-note">Contact address, telephone, and email details can be added here by an administrator once confirmed by the organization.</p><Link className="button" to="/volunteer">I’d like to volunteer <ArrowRight size={17} /></Link></div><div className="contact-card"><span className="contact-icon"><HeartHandshake size={25} /></span><h3>Interested in offering your time?</h3><p>Tell us a little about yourself and how you’d like to help.</p><Link className="text-link" to="/volunteer">Fill in the volunteer form <ArrowRight size={16} /></Link></div></section>
    </>
  );
}
