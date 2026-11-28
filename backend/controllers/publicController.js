import Event from "../models/Event.js";
import ImpactMetric from "../models/ImpactMetric.js";
import Program from "../models/Program.js";
import SocialPost from "../models/SocialPost.js";
import Donation from "../models/Donation.js";
import Volunteer from "../models/Volunteer.js";

export async function listEvents(req, res) {
  const filter = req.query.all === "true" ? {} : { status: "upcoming" };
  const events = await Event.find(filter).sort({ startsAt: 1 }).limit(100);
  res.json({ events });
}

export async function getEvent(req, res) {
  const event = await Event.findOne({ slug: req.params.slug });
  if (!event) return res.status(404).json({ message: "Event not found." });
  res.json({ event });
}

export async function listPrograms(req, res) {
  const programs = await Program.find({ active: true }).sort({ sortOrder: 1, title: 1 });
  res.json({ programs });
}

export async function getProgram(req, res) {
  const program = await Program.findOne({ slug: req.params.slug, active: true });
  if (!program) return res.status(404).json({ message: "Program not found." });
  res.json({ program });
}

export async function listImpact(req, res) {
  const metrics = await ImpactMetric.find({ public: true }).sort({ sortOrder: 1, label: 1 });
  const donations = await Donation.aggregate([
    { $match: { includeInPublicTotal: true } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  res.json({ metrics, publicDonationTotal: donations[0]?.total || 0 });
}

export async function listSocialPosts(req, res) {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (token) {
    try {
      const url = new URL("https://graph.instagram.com/me/media");
      url.search = new URLSearchParams({
        fields: "id,caption,media_type,media_url,permalink,timestamp",
        access_token: token,
        limit: "12",
      }).toString();
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Instagram returned HTTP ${response.status}.`);
      const result = await response.json();
      const posts = (result.data || [])
        .filter((post) => post.media_url && ["IMAGE", "CAROUSEL_ALBUM"].includes(post.media_type))
        .map((post) => ({
          _id: post.id,
          imageUrl: post.media_url,
          caption: post.caption || "",
          permalink: post.permalink,
          publishedAt: post.timestamp,
        }));
      if (posts.length) return res.json({ posts, source: "instagram" });
    } catch (error) {
      console.warn("Instagram feed unavailable; using the curated gallery.", error.message);
    }
  }

  const posts = await SocialPost.find({ active: true }).sort({ sortOrder: 1, publishedAt: -1 }).limit(12);
  res.json({ posts, source: "curated" });
}

export async function createVolunteer(req, res) {
  const { name, email, phone, location, interests, availability, message } = req.body;
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof phone !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !phone.trim()
  ) {
    return res.status(400).json({ message: "Name, email, and phone are required." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ message: "Please provide a valid email address." });
  }
  const volunteer = await Volunteer.create({
    name,
    email,
    phone,
    location,
    interests: Array.isArray(interests) ? interests : [],
    availability,
    message,
  });
  res.status(201).json({ message: "Thank you for offering to volunteer. Our team will be in touch.", id: volunteer.id });
}
