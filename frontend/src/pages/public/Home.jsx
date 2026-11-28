import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, HeartHandshake, Leaf, MoveUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import ImpactCounter from "../../components/ImpactCounter";
import { photos } from "../../data/photos";

const image = {
  hero: photos.hero,
  learning: photos.learning,
  garden: photos.garden,
  food: photos.food,
};

const featuredPrograms = [
  { title: "Learning Together", category: "Education", imageUrl: image.learning, summary: "A welcoming space where children can learn, explore, and grow in confidence." },
  { title: "Care & Nourishment", category: "Community care", imageUrl: image.food, summary: "Practical care and shared meals that bring neighbours closer together." },
  { title: "Green Neighbourhoods", category: "Environment", imageUrl: image.garden, summary: "Small steps toward a healthier and more sustainable community." },
];

export default function Home() {
  const [events, setEvents] = useState([]);
  const [programs, setPrograms] = useState(featuredPrograms);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    Promise.all([api.get("/events"), api.get("/programs")])
      .then(([eventResponse, programResponse]) => {
        setEvents(eventResponse.data.events.slice(0, 2));
        if (programResponse.data.programs.length) setPrograms(programResponse.data.programs.slice(0, 3));
      })
      .catch(() => setFallback(true));
  }, []);

  return (
    <>
      <section className="hero">
        <img className="hero-image" src={image.hero} alt="A village educator helping children learn outdoors in India" />
        <div className="hero-shade" />
        <div className="container hero-content">
          <span className="hero-kicker"><span /> सेवा • करुणा • समुदाय</span>
          <h1>Where care becomes<br /><em>community.</em></h1>
          <p>Maharshi Dayanand Sneh Ashram works alongside children and families to create a kinder, more hopeful tomorrow.</p>
          <div className="hero-actions"><Link className="button" to="/volunteer">Become a volunteer <ArrowRight size={17} /></Link><Link className="button button-outline" to="/donate">Support our cause</Link></div>
          <div className="hero-note"><span className="note-line" />Rooted in seva. Growing together.</div>
        </div>
      </section>

      <ImpactCounter />

      <section className="section container">
        <div className="section-heading split-heading"><div><span className="eyebrow">A little care goes a long way</span><h2>Our work, shaped around people</h2></div><Link className="text-link" to="/programs">Explore all our work <ArrowRight size={17} /></Link></div>
        <div className="program-grid">{programs.map((program, index) => <article className="program-card" key={program._id || program.slug || program.title}><img src={program.imageUrl || [image.learning, image.food, image.garden][index % 3]} alt="" loading="lazy" /><div className="program-card-body"><span className="eyebrow">{program.category || "Community care"}</span><h3>{program.title}</h3><p>{program.summary}</p><Link className="text-link" to="/programs">Learn more <MoveUpRight size={16} /></Link></div></article>)}</div>
        {fallback && <p className="quiet-note">Showing our community highlights while live updates reconnect.</p>}
      </section>

      <section className="belief-band">
        <div className="container belief-grid">
          <div><span className="eyebrow">Together, we make room for hope</span><h2>Every person deserves to be seen, supported, and included.</h2><p>We believe lasting change begins with listening and grows through everyday acts of kindness.</p><Link className="text-link" to="/about">Get to know us <ArrowRight size={17} /></Link></div>
          <div className="belief-list"><div><BookOpen /><span><b>Learning with dignity</b><small>Encouraging curiosity and confidence</small></span></div><div><HeartHandshake /><span><b>Care with compassion</b><small>Showing up for people and families</small></span></div><div><Leaf /><span><b>Growing together</b><small>Building a stronger shared future</small></span></div></div>
        </div>
      </section>

      <section className="section container">
        <div className="section-heading split-heading"><div><span className="eyebrow">Come spend a day with us</span><h2>Upcoming gatherings</h2></div><Link className="text-link" to="/events">See all events <ArrowRight size={17} /></Link></div>
        {events.length ? <div className="event-grid">{events.map((event) => <article className="event-card" key={event._id}><div className="event-date"><span>{new Date(event.startsAt).toLocaleDateString("en-IN", { day: "2-digit" })}</span>{new Date(event.startsAt).toLocaleDateString("en-IN", { month: "short" })}</div><div><span className="eyebrow">{event.location}</span><h3>{event.title}</h3><p>{event.description}</p></div></article>)}</div> : <div className="empty-events"><p>Community gatherings, learning days, and more are on the way.</p><Link className="text-link" to="/events">Discover our events <ArrowRight size={16} /></Link></div>}
      </section>

      <section className="closing-cta"><div className="container closing-inner"><div><span className="eyebrow">There is a place for you here</span><h2>Bring your time, your skills, or simply your kind heart.</h2></div><Link className="button button-light" to="/volunteer">Join our community <ArrowRight size={17} /></Link></div></section>
    </>
  );
}
