import { useEffect, useState } from "react";
import { ArrowUpRight, Instagram } from "lucide-react";
import api from "../services/api";
import { photos } from "../data/photos";

const samplePosts = [
  { imageUrl: photos.learning, caption: "Illustrative photo: school children learning together in Tamil Nadu." },
  { imageUrl: photos.community, caption: "Illustrative photo: an Anganwadi pre-school in India." },
  { imageUrl: photos.garden, caption: "Illustrative photo: women working together in a village field." },
  { imageUrl: photos.food, caption: "Illustrative photo: children sharing a school meal in Uttar Pradesh." },
];

export default function InstagramFeed() {
  const [posts, setPosts] = useState(samplePosts);
  useEffect(() => {
    api.get("/social-feed")
      .then(({ data }) => { if (data.posts?.length) setPosts(data.posts); })
      .catch(() => {});
  }, []);
  return (
    <section className="social-section">
      <div className="container">
        <div className="section-heading social-heading"><div><span className="eyebrow">India in focus</span><h2>Learning, care, and community</h2></div><a className="text-link" href="https://instagram.com" target="_blank" rel="noreferrer">Follow along <ArrowUpRight size={17} /></a></div>
        <div className="social-grid">{posts.slice(0, 4).map((post, index) => <a className="social-card" key={post._id || post.imageUrl} href={post.permalink || "https://instagram.com"} target="_blank" rel="noreferrer" aria-label={post.caption || "View Ashram community post"}><img src={post.imageUrl} alt={post.caption || `Ashram community moment ${index + 1}`} loading="lazy" /><span><Instagram size={18} /> {post.caption}</span></a>)}</div>
      </div>
    </section>
  );
}
