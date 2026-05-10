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
    latitude: 19.076,
    longitude: 72.8777,
    imageUrl: "https://picsum.photos/seed/mumbai/800/500",
  },
  {
    name: "Delhi",
    country: "India",
    region: "Delhi",
    costIndex: 2.4,
    popularity: 90,
    latitude: 28.6139,
    longitude: 77.209,
    imageUrl: "https://picsum.photos/seed/delhi/800/500",
  },
  {
    name: "Goa",
    country: "India",
    region: "Goa",
    costIndex: 2.2,
    popularity: 88,
    latitude: 15.2993,
    longitude: 74.124,
    imageUrl: "https://picsum.photos/seed/goa/800/500",
  },
  {
    name: "Jaipur",
    country: "India",
    region: "Rajasthan",
    costIndex: 2.0,
    popularity: 85,
    latitude: 26.9124,
    longitude: 75.7873,
    imageUrl: "https://picsum.photos/seed/jaipur/800/500",
  },
  {
    name: "Paris",
    country: "France",
    region: "Île-de-France",
    costIndex: 4.2,
    popularity: 98,
    latitude: 48.8566,
    longitude: 2.3522,
    imageUrl: "https://picsum.photos/seed/paris/800/500",
  },
  {
    name: "Tokyo",
    country: "Japan",
    region: "Kanto",
    costIndex: 4.0,
    popularity: 97,
    latitude: 35.6762,
    longitude: 139.6503,
    imageUrl: "https://picsum.photos/seed/tokyo/800/500",
  },
  {
    name: "Bangkok",
    country: "Thailand",
    region: "Central",
    costIndex: 2.1,
    popularity: 93,
    latitude: 13.7563,
    longitude: 100.5018,
    imageUrl: "https://picsum.photos/seed/bangkok/800/500",
  },
  {
    name: "Dubai",
    country: "UAE",
    region: "Dubai",
    costIndex: 3.8,
    popularity: 95,
    latitude: 25.2048,
    longitude: 55.2708,
    imageUrl: "https://picsum.photos/seed/dubai/800/500",
  },
  {
    name: "Bali",
    country: "Indonesia",
    region: "Bali",
    costIndex: 2.3,
    popularity: 91,
    latitude: -8.3405,
    longitude: 115.092,
    imageUrl: "https://picsum.photos/seed/bali/800/500",
  },
  {
    name: "Singapore",
    country: "Singapore",
    region: "Singapore",
    costIndex: 3.5,
    popularity: 94,
    latitude: 1.3521,
    longitude: 103.8198,
    imageUrl: "https://picsum.photos/seed/singapore/800/500",
  },
];

function activityTemplates(cityName) {
  return [
    {
      name: `${cityName} Walking Tour`,
      type: "SIGHTSEEING",
      cost: 2999,
      duration: 180,
      description: "Guided orientation walk through highlights.",
    },
    {
      name: `Local Flavors — ${cityName}`,
      type: "FOOD",
      cost: 3999,
      duration: 120,
      description: "Tasting menu featuring regional specialties.",
    },
    {
      name: `Sunset Viewpoint`,
      type: "ADVENTURE",
      cost: 4499,
      duration: 150,
      description: "Scenic trek or ride to a panoramic viewpoint.",
    },
    {
      name: `Airport ↔ Hotel Transfer`,
      type: "TRANSPORT",
      cost: 3499,
      duration: 60,
      description: "Private or premium shared transfer.",
    },
    {
      name: `Boutique Stay Night`,
      type: "STAY",
      cost: 11999,
      duration: 720,
      description: "One night at a highly rated boutique property.",
    },
  ];
}

async function main() {
  await prisma.commentLike.deleteMany();
  await prisma.comment.deleteMany({ where: { parentId: { not: null } } });
  await prisma.comment.deleteMany({ where: { parentId: null } });
  await prisma.postLike.deleteMany();
  await prisma.postTag.deleteMany();
  await prisma.post.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.follow.deleteMany();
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
      bio: "Curating calm itineraries and community stories for curious travelers.",
      location: "Paris, France",
    },
  });

  const user = await prisma.user.create({
    data: {
      name: "Jamie Traveler",
      email: "user@traveloop.com",
      password: hashed,
      role: "USER",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user",
      bio: "Weekend warrior. Coffee first, maps second.",
      location: "Berlin, Germany",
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

  const tripRajasthan = await prisma.trip.findFirst({
    where: { name: "Royal Rajasthan Circuit" },
  });
  const tripCoastal = await prisma.trip.findFirst({
    where: { name: "Coastal India & Bali" },
  });

  const tagNames = ["europe", "budget travel", "solo", "foodie", "adventure"];
  const tags = [];
  for (const name of tagNames) {
    tags.push(await prisma.tag.create({ data: { name } }));
  }

  await prisma.follow.create({
    data: { followerId: user.id, followingId: admin.id },
  });

  const postsData = [
    {
      title: "Two weeks across Rajasthan — full route",
      content:
        "Here is how we sequenced Jaipur, Udaipur, and Jodhpur without burning out. **Morning trains**, afternoon heritage walks, and one slow day mid-trip. Book guides two weeks ahead in peak season and carry cash for small temples.",
      category: "ITINERARY",
      coverImage: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1200&q=80",
      userId: admin.id,
      tripId: tripRajasthan?.id ?? null,
      tagSlugs: ["adventure", "solo", "foodie"],
      isPinned: true,
    },
    {
      title: "Coastal India into Bali — beaches to terraces",
      content:
        "We chained Goa, Singapore, and Bali with **48-hour buffers** between long flights. Ferry timings in Bali change seasonally — confirm the night before. This mirrors the public trip in my profile if you want the exact stops.",
      category: "ITINERARY",
      coverImage: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80",
      userId: user.id,
      tripId: tripCoastal?.id ?? null,
      tagSlugs: ["budget travel", "foodie", "adventure"],
    },
    {
      title: "Paris museum days: skip the midday lines",
      content:
        "Book the first slot or last slot at the Louvre. Pair with a **long lunch** in the Marais so you are not racing across the river twice. Free museum nights exist — check the official calendar before you go.",
      category: "TIP",
      userId: admin.id,
      tripId: null,
      tagSlugs: ["europe", "solo"],
    },
    {
      title: "Stretching a tight budget in Southeast Asia",
      content:
        "Street food stalls with a queue of locals are usually safest and cheapest. Use **grab-and-go breakfasts** from markets and splurge on one dinner per city. Track spend daily — small ATM fees add up fast.",
      category: "TIP",
      userId: user.id,
      tripId: null,
      tagSlugs: ["budget travel", "foodie"],
    },
    {
      title: "Best season for Japan cherry blossoms without crowds?",
      content:
        "Planning Tokyo and Kyoto for spring but worried about peak crowds and pricing. Has anyone had a better experience **going a week early** to secondary cities first? Would love real-world timing tips.",
      category: "QUESTION",
      userId: user.id,
      tripId: null,
      tagSlugs: ["solo", "adventure"],
    },
    {
      title: "First-timer's guide to Dubai stopovers",
      content:
        "Use a **48-hour stopover** to see Old Dubai and the creek, then one modern highlight like the frame or a desert evening. Dress modestly in historic districts, carry a light layer for aggressive AC, and pre-book airport taxis.",
      category: "GUIDE",
      coverImage: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200&q=80",
      userId: admin.id,
      tripId: null,
      tagSlugs: ["adventure", "budget travel"],
    },
  ];

  const createdPosts = [];
  for (const p of postsData) {
    const { tagSlugs, ...rest } = p;
    const tagRecords = tags.filter((t) => tagSlugs.includes(t.name));
    const post = await prisma.post.create({
      data: {
        title: rest.title,
        content: rest.content,
        category: rest.category,
        coverImage: rest.coverImage ?? null,
        userId: rest.userId,
        tripId: rest.tripId,
        isPinned: rest.isPinned ?? false,
        views: Math.floor(Math.random() * 120) + 20,
        tags: {
          create: tagRecords.map((t) => ({ tagId: t.id })),
        },
      },
    });
    createdPosts.push(post);
  }

  async function seedCommentsForPost(post, authorA, authorB) {
    for (let i = 0; i < 3; i++) {
      const top = await prisma.comment.create({
        data: {
          postId: post.id,
          userId: i % 2 === 0 ? authorA.id : authorB.id,
          content:
            i === 0
              ? "This is super helpful — especially the pacing notes. Thanks for sharing!"
              : i === 1
                ? "Saving this for my next trip. The practical details make a difference."
                : "Agree on the timing tip — we did something similar and it worked well.",
        },
      });
      await prisma.comment.create({
        data: {
          postId: post.id,
          userId: i % 2 === 0 ? authorB.id : authorA.id,
          parentId: top.id,
          content: "Totally — small tweaks like that saved us hours on the ground.",
        },
      });
    }
  }

  for (const post of createdPosts) {
    await seedCommentsForPost(post, admin, user);
  }

  for (let i = 0; i < createdPosts.length; i++) {
    const post = createdPosts[i];
    if (i % 2 === 0) {
      await prisma.postLike.create({ data: { userId: user.id, postId: post.id } });
    }
    if (i !== 2) {
      await prisma.postLike.create({ data: { userId: admin.id, postId: post.id } });
    }
  }

  const sampleComments = await prisma.comment.findMany({
    where: { parentId: null },
    take: 12,
  });
  for (let i = 0; i < sampleComments.length; i++) {
    const c = sampleComments[i];
    const liker = i % 2 === 0 ? admin.id : user.id;
    await prisma.commentLike.create({ data: { userId: liker, commentId: c.id } });
  }

  console.log("Seed completed: users, cities, activities, trips, packing, notes, community.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
