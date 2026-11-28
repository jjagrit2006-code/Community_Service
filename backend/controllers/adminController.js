import Event from "../models/Event.js";
import ImpactMetric from "../models/ImpactMetric.js";
import Program from "../models/Program.js";
import SocialPost from "../models/SocialPost.js";
import Volunteer from "../models/Volunteer.js";
import Donation from "../models/Donation.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const resources = {
  events: { model: Event, fields: ["title", "slug", "description", "location", "startsAt", "endsAt", "imageUrl", "status"] },
  programs: { model: Program, fields: ["title", "slug", "summary", "description", "category", "imageUrl", "active", "sortOrder"] },
  volunteers: { model: Volunteer, fields: ["status"] },
  donations: { model: Donation, fields: ["donorName", "email", "amount", "receivedAt", "method", "reference", "notes", "includeInPublicTotal"] },
  impact: { model: ImpactMetric, fields: ["label", "value", "unit", "description", "sortOrder", "public"] },
  "social-posts": { model: SocialPost, fields: ["imageUrl", "caption", "permalink", "publishedAt", "active", "sortOrder"] },
};

function pickFields(body, fields) {
  return Object.fromEntries(fields.filter((field) => body[field] !== undefined).map((field) => [field, body[field]]));
}

export async function dashboard(req, res) {
  const [
    newVolunteers,
    totalVolunteers,
    volunteerStats,
    upcomingEventsCount,
    activePrograms,
    totalPrograms,
    donations,
    recentVolunteers,
    upcomingEventsList,
    impactCount,
  ] = await Promise.all([
    Volunteer.countDocuments({ status: "new" }),
    Volunteer.countDocuments(),
    Volunteer.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Event.countDocuments({ status: "upcoming", startsAt: { $gte: new Date() } }),
    Program.countDocuments({ active: true }),
    Program.countDocuments(),
    Donation.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
          count: { $sum: 1 },
          publicTotal: {
            $sum: { $cond: [{ $eq: ["$includeInPublicTotal", true] }, "$amount", 0] },
          },
          publicCount: {
            $sum: { $cond: [{ $eq: ["$includeInPublicTotal", true] }, 1, 0] },
          },
        },
      },
    ]),
    Volunteer.find().sort({ createdAt: -1 }).limit(6),
    Event.find().sort({ startsAt: -1 }).limit(4),
    ImpactMetric.countDocuments(),
  ]);

  const vStatsMap = { new: 0, contacted: 0, accepted: 0, declined: 0 };
  volunteerStats.forEach((s) => {
    if (s._id) vStatsMap[s._id] = s.count;
  });

  res.json({
    stats: {
      newVolunteers,
      totalVolunteers,
      volunteerBreakdown: vStatsMap,
      upcomingEvents: upcomingEventsCount,
      activePrograms,
      totalPrograms,
      donationTotal: donations[0]?.total || 0,
      donationCount: donations[0]?.count || 0,
      donationPublicTotal: donations[0]?.publicTotal || 0,
      donationPublicCount: donations[0]?.publicCount || 0,
      impactMetricsCount: impactCount,
    },
    recentVolunteers,
    upcomingEvents: upcomingEventsList,
  });
}

export function listResource(resource) {
  return async (req, res) => {
    const config = resources[resource];
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(200, Math.max(1, Number.parseInt(req.query.limit, 10) || 50));
    const filter = {};

    if (req.query.status) {
      filter.status = req.query.status;
    }
    if (req.query.active !== undefined) {
      filter.active = req.query.active === "true";
    }
    if (req.query.category) {
      filter.category = req.query.category;
    }
    if (req.query.search) {
      const regex = new RegExp(String(req.query.search).trim(), "i");
      if (resource === "events") filter.$or = [{ title: regex }, { location: regex }, { slug: regex }];
      else if (resource === "programs") filter.$or = [{ title: regex }, { category: regex }, { summary: regex }];
      else if (resource === "volunteers") filter.$or = [{ name: regex }, { email: regex }, { phone: regex }, { location: regex }];
      else if (resource === "donations") filter.$or = [{ donorName: regex }, { email: regex }, { reference: regex }, { method: regex }];
      else if (resource === "impact") filter.$or = [{ label: regex }, { description: regex }];
      else if (resource === "social-posts") filter.$or = [{ caption: regex }];
    }

    const sortOption = resource === "events" ? { startsAt: -1 } : resource === "impact" || resource === "programs" || resource === "social-posts" ? { sortOrder: 1, createdAt: -1 } : { createdAt: -1 };

    const [items, total] = await Promise.all([
      config.model.find(filter).sort(sortOption).skip((page - 1) * limit).limit(limit),
      config.model.countDocuments(filter),
    ]);
    res.json({ items, page, total, pages: Math.ceil(total / limit) });
  };
}

export function createResource(resource) {
  return async (req, res) => {
    const config = resources[resource];
    const data = pickFields(req.body, config.fields);
    if (resource === "donations") data.recordedBy = req.admin.id;
    const item = await config.model.create(data);
    res.status(201).json({ item });
  };
}

export function updateResource(resource) {
  return async (req, res) => {
    const config = resources[resource];
    const item = await config.model.findByIdAndUpdate(
      req.params.id,
      { $set: pickFields(req.body, config.fields) },
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ message: "Record not found." });
    res.json({ item });
  };
}

export function deleteResource(resource) {
  return async (req, res) => {
    const item = await resources[resource].model.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Record not found." });
    res.status(204).end();
  };
}

export function registerRoutes(router) {
  for (const resource of Object.keys(resources)) {
    router.get(`/${resource}`, asyncHandler(listResource(resource)));
    router.post(`/${resource}`, asyncHandler(createResource(resource)));
    router.patch(`/${resource}/:id`, asyncHandler(updateResource(resource)));
    router.delete(`/${resource}/:id`, asyncHandler(deleteResource(resource)));
  }
  router.get("/dashboard", asyncHandler(dashboard));
}
