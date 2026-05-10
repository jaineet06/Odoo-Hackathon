import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const PASSWORD = "Test@1234";

const citiesSeed = [
  {
    name: "Mumbai",
    country: "India",
    region: "Maharashtra",
    costIndex: 2.5,
    popularity: 92,
    imageUrl:
      "https://images.unsplash.com/photo-1567157577867-3c846052921b?w=1200&q=80",
  },
  {
    name: "Delhi",
    country: "India",
    region: "Delhi",
    costIndex: 2.4,
    popularity: 90,
    imageUrl:
      "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1200&q=80",
  },
  {
    name: "Goa",
    country: "India",
    region: "Goa",
    costIndex: 2.2,
    popularity: 88,
    imageUrl:
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1200&q=80",
  },
  {
    name: "Jaipur",
    country: "India",
    region: "Rajasthan",
    costIndex: 2.0,
    popularity: 85,
    imageUrl:
      "https://images.unsplash.com/photo-1477587458889-47151bcd702f?w=1200&q=80",
  },
  {
    name: "Paris",
    country: "France",
    region: "Île-de-France",
    costIndex: 4.2,
    popularity: 98,
    imageUrl:
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200&q=80",
  },
  {
    name: "Tokyo",
    country: "Japan",
    region: "Kanto",
    costIndex: 4.0,
    popularity: 97,
    imageUrl:
      "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1200&q=80",
  },
  {
    name: "Bangkok",
    country: "Thailand",
    region: "Central",
    costIndex: 2.1,
    popularity: 93,
    imageUrl:
      "https://images.unsplash.com/photo-1563499595398-9deaeffaf9ef?w=1200&q=80",
  },
  {
    name: "Dubai",
    country: "UAE",
    region: "Dubai",
    costIndex: 3.8,
    popularity: 95,
    imageUrl:
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200&q=80",
  },
  {
    name: "Bali",
    country: "Indonesia",
    region: "Bali",
    costIndex: 2.3,
    popularity: 91,
    imageUrl:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1200&q=80",
  },
  {
    name: "Singapore",
    country: "Singapore",
    region: "Singapore",
    costIndex: 3.5,
    popularity: 94,
    imageUrl:
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=1200&q=80",
  },
];

function activityTemplates(cityName) {
  return [
    {
      name: `${cityName} Walking Tour`,
      type: "SIGHTSEEING",
      cost: 35,
      duration: 180,
      description: "Guided orientation walk through highlights.",
    },
    {
      name: `Local Flavors — ${cityName}`,
      type: "FOOD",
      cost: 48,
      duration: 120,
      description: "Tasting menu featuring regional specialties.",
    },
    {
      name: `Sunset Viewpoint`,
      type: "ADVENTURE",
      cost: 55,
      duration: 150,
      description: "Scenic trek or ride to a panoramic viewpoint.",
    },
    {
      name: `Airport ↔ Hotel Transfer`,
      type: "TRANSPORT",
      cost: 42,
      duration: 60,
      description: "Private or premium shared transfer.",
    },
    {
      name: `Boutique Stay Night`,
      type: "STAY",
      cost: 140,
      duration: 720,
      description: "One night at a highly rated boutique property.",
    },
  ];
}

async function main() {
  await prisma.stopActivity.deleteMany();
  await prisma.stop.deleteMany();
  await prisma.packingItem.deleteMany();
  await prisma.note.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.city.deleteMany();
  await prisma.user.deleteMany();

  const hashed = await bcrypt.hash(PASSWORD, 12);

  const admin = await prisma.user.create({
    data: {
      name: "Traveloop Admin",
      email: "admin@traveloop.com",
      password: hashed,
      role: "ADMIN",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=admin",
    },
  });

  const user = await prisma.user.create({
    data: {
      name: "Jamie Traveler",
      email: "user@traveloop.com",
      password: hashed,
      role: "USER",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user",
    },
  });

  const cityRecords = [];
  for (const c of citiesSeed) {
    const city = await prisma.city.create({ data: c });
    cityRecords.push(city);
  }

  const cityByName = Object.fromEntries(cityRecords.map((c) => [c.name, c]));

  const activityByCityId = new Map();

  for (const city of cityRecords) {
    const templates = activityTemplates(city.name);
    const ids = [];
    for (const t of templates) {
      const act = await prisma.activity.create({
        data: {
          ...t,
          cityId: city.id,
        },
      });
      ids.push(act);
    }
    activityByCityId.set(city.id, ids);
  }

  const tripPlans = [
    {
      userId: admin.id,
      trips: [
        {
          name: "Royal Rajasthan Circuit",
          description: "Heritage cities and desert sunsets.",
          startDate: new Date("2026-06-01"),
          endDate: new Date("2026-06-14"),
          coverImage:
            "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600&q=80",
          isPublic: true,
          stops: [
            {
              city: "Mumbai",
              arrival: "2026-06-01",
              depart: "2026-06-04",
            },
            {
              city: "Jaipur",
              arrival: "2026-06-05",
              depart: "2026-06-09",
            },
            {
              city: "Delhi",
              arrival: "2026-06-10",
              depart: "2026-06-14",
            },
          ],
        },
        {
          name: "Metro Worlds Collide",
          description: "Pacific rim cities in one sweep.",
          startDate: new Date("2026-09-01"),
          endDate: new Date("2026-09-18"),
          coverImage:
            "https://images.unsplash.com/photo-1480796927426-f609979314bd?w=1600&q=80",
          isPublic: false,
          stops: [
            {
              city: "Tokyo",
              arrival: "2026-09-01",
              depart: "2026-09-06",
            },
            {
              city: "Singapore",
              arrival: "2026-09-07",
              depart: "2026-09-12",
            },
            {
              city: "Bangkok",
              arrival: "2026-09-13",
              depart: "2026-09-18",
            },
          ],
        },
      ],
    },
    {
      userId: user.id,
      trips: [
        {
          name: "Coastal India & Bali",
          description: "Beaches, spice routes, and rice terraces.",
          startDate: new Date("2026-07-05"),
          endDate: new Date("2026-07-20"),
          coverImage:
            "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=80",
          isPublic: true,
          stops: [
            {
              city: "Goa",
              arrival: "2026-07-05",
              depart: "2026-07-09",
            },
            {
              city: "Singapore",
              arrival: "2026-07-10",
              depart: "2026-07-14",
            },
            {
              city: "Bali",
              arrival: "2026-07-15",
              depart: "2026-07-20",
            },
          ],
        },
        {
          name: "City Lights Weekend",
          description: "Short urban escape with skyline dining.",
          startDate: new Date("2026-08-10"),
          endDate: new Date("2026-08-16"),
          coverImage:
            "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1600&q=80",
          isPublic: false,
          stops: [
            {
              city: "Dubai",
              arrival: "2026-08-10",
              depart: "2026-08-12",
            },
            {
              city: "Paris",
              arrival: "2026-08-13",
              depart: "2026-08-15",
            },
            {
              city: "Mumbai",
              arrival: "2026-08-15",
              depart: "2026-08-16",
            },
          ],
        },
      ],
    },
  ];

  for (const plan of tripPlans) {
    for (const t of plan.trips) {
      const trip = await prisma.trip.create({
        data: {
          userId: plan.userId,
          name: t.name,
          description: t.description,
          startDate: t.startDate,
          endDate: t.endDate,
          coverImage: t.coverImage,
          isPublic: t.isPublic,
        },
      });

      let localOrder = 0;
      for (const s of t.stops) {
        const city = cityByName[s.city];
        const stop = await prisma.stop.create({
          data: {
            tripId: trip.id,
            cityId: city.id,
            arrivalDate: new Date(s.arrival),
            departureDate: new Date(s.depart),
            order: localOrder++,
          },
        });

        const acts = activityByCityId.get(city.id).slice(0, 3);
        let h = 9;
        for (const act of acts) {
          await prisma.stopActivity.create({
            data: {
              stopId: stop.id,
              activityId: act.id,
              scheduledAt: new Date(`${s.arrival}T${String(h).padStart(2, "0")}:30:00.000Z`),
              notes: `Book ahead — ${act.name}`,
            },
          });
          h += 4;
        }
      }

      const packingItems = [
        { name: "Passport", category: "DOCUMENTS", subCategory: "Essentials" },
        { name: "Comfortable sneakers", category: "CLOTHING", subCategory: "Footwear" },
        { name: "Light jacket", category: "CLOTHING", subCategory: "Layers" },
        { name: "Universal adapter", category: "ELECTRONICS", subCategory: "Power" },
        { name: "Noise-canceling earbuds", category: "ELECTRONICS", subCategory: "Audio" },
        { name: "Toothbrush kit", category: "TOILETRIES", subCategory: "Daily care" },
        { name: "Sunscreen SPF 50", category: "TOILETRIES", subCategory: "Outdoor" },
        { name: "Daypack", category: "OTHER", subCategory: "Carry" },
        { name: "Reusable water bottle", category: "OTHER", subCategory: "Hydration" },
        { name: "Portable charger", category: "ELECTRONICS", subCategory: "Power" },
      ];

      for (const p of packingItems) {
        await prisma.packingItem.create({
          data: {
            tripId: trip.id,
            name: p.name,
            category: p.category,
            subCategory: p.subCategory,
            isPacked: Math.random() > 0.7,
          },
        });
      }

      const notes = [
        "Remember to download offline maps for Day 1.",
        "Restaurant reservations open 30 days ahead.",
        "Swap SIM at airport kiosk — faster queue mornings.",
      ];

      for (const content of notes) {
        await prisma.note.create({
          data: {
            tripId: trip.id,
            content,
          },
        });
      }
    }
  }

  console.log("Seed completed: users, cities, activities, trips, packing, notes.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
