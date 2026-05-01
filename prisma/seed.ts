import "dotenv/config";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../src/generated/prisma/client";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const adapter = new PrismaNeon({ connectionString: url });
const prisma = new PrismaClient({ adapter });

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const providers = [
  {
    name: "Sharma Ji's Kitchen",
    cuisine: "North Indian",
    description: "Home-style Punjabi tiffins. Roti, sabzi, dal, rice, salad, sweet.",
    area: "Koramangala",
    city: "Bengaluru",
    address: "5th Block, 80 Feet Road",
    phone: "+91 98450 12345",
    whatsapp: "+91 98450 12345",
    pricePerMeal: 120,
    vegOnly: true,
    rating: 4.6,
    weeklyMenu: {
      Mon: ["Aloo Gobi", "Dal Tadka", "Jeera Rice"],
      Tue: ["Bhindi Masala", "Rajma", "Roti"],
      Wed: ["Paneer Butter Masala", "Dal Fry", "Pulao"],
      Thu: ["Mix Veg", "Chana Masala", "Plain Rice"],
      Fri: ["Palak Paneer", "Yellow Dal", "Roti"],
      Sat: ["Kadhi Pakora", "Aloo Matar", "Jeera Rice"],
      Sun: ["Chole", "Bhature", "Salad"],
    },
  },
  {
    name: "Anjali's Tiffin Service",
    cuisine: "Gujarati",
    description: "Authentic Gujarati thali — sweet, spicy, balanced. Includes farsan.",
    area: "Indiranagar",
    city: "Bengaluru",
    address: "100 Feet Road, near CMH",
    phone: "+91 98800 23456",
    whatsapp: "+91 98800 23456",
    pricePerMeal: 140,
    vegOnly: true,
    rating: 4.8,
    weeklyMenu: {
      Mon: ["Dhokla", "Undhiyu", "Khichdi", "Kadhi"],
      Tue: ["Khaman", "Sev Tameta", "Rotli", "Dal"],
      Wed: ["Methi Thepla", "Bhindi Sambhariya", "Dal Bhat"],
      Thu: ["Patra", "Gujarati Kadhi", "Khichdi"],
      Fri: ["Fafda", "Aloo Sabzi", "Rotli", "Dal"],
      Sat: ["Handvo", "Ringan no Olo", "Khichdi"],
      Sun: ["Surti Locho", "Dudhi Chana", "Puri", "Shrikhand"],
    },
  },
  {
    name: "Amma's Meals",
    cuisine: "South Indian",
    description: "Traditional Tamil meals on banana leaf. Sambar, rasam, kootu, poriyal.",
    area: "Jayanagar",
    city: "Bengaluru",
    address: "4th Block, near Cool Joint",
    phone: "+91 99000 34567",
    whatsapp: null,
    pricePerMeal: 110,
    vegOnly: true,
    rating: 4.7,
    weeklyMenu: {
      Mon: ["Sambar", "Rasam", "Beans Poriyal", "Curd Rice"],
      Tue: ["Vatha Kuzhambu", "Cabbage Kootu", "Rice"],
      Wed: ["Mor Kuzhambu", "Beetroot Poriyal", "Rasam Rice"],
      Thu: ["Sambar", "Avial", "Curd Rice"],
      Fri: ["Pulikuzhambu", "Carrot Poriyal", "Rasam"],
      Sat: ["Kara Kuzhambu", "Keerai Masiyal", "Rice"],
      Sun: ["Bisi Bele Bath", "Raita", "Payasam"],
    },
  },
  {
    name: "Bong Bhog",
    cuisine: "Bengali",
    description: "Bengali home cooking — fish curry, posto, shukto. Non-veg available.",
    area: "HSR Layout",
    city: "Bengaluru",
    address: "Sector 7, near BDA Complex",
    phone: "+91 96860 45678",
    whatsapp: "+91 96860 45678",
    pricePerMeal: 180,
    vegOnly: false,
    rating: 4.5,
    weeklyMenu: {
      Mon: ["Macher Jhol", "Aloo Posto", "Bhaat", "Dal"],
      Tue: ["Shukto", "Cholar Dal", "Luchi"],
      Wed: ["Chicken Kosha", "Basanti Pulao", "Salad"],
      Thu: ["Doi Maach", "Aloo Bhaja", "Rice"],
      Fri: ["Mochar Ghonto", "Macher Kalia", "Bhaat"],
      Sat: ["Kosha Mangsho", "Luchi", "Chutney"],
      Sun: ["Ilish Bhapa", "Bhaat", "Mishti Doi"],
    },
  },
  {
    name: "Maharashtra Mess",
    cuisine: "Maharashtrian",
    description: "Pure veg Marathi food — pithla bhakri, varan bhaat, usal.",
    area: "Koramangala",
    city: "Bengaluru",
    address: "6th Block, near Forum Mall",
    phone: "+91 97400 56789",
    whatsapp: "+91 97400 56789",
    pricePerMeal: 130,
    vegOnly: true,
    rating: 4.4,
    weeklyMenu: {
      Mon: ["Pithla", "Bhakri", "Bharli Vangi", "Varan"],
      Tue: ["Misal", "Pav", "Koshimbir"],
      Wed: ["Aamti", "Bhaat", "Batata Bhaji"],
      Thu: ["Matki Usal", "Chapati", "Dal"],
      Fri: ["Zunka", "Bhakri", "Thecha"],
      Sat: ["Puran Poli", "Katachi Aamti", "Bhaat"],
      Sun: ["Sabudana Khichdi", "Aloo Bhaji", "Shrikhand"],
    },
  },
  {
    name: "Mughal Dastarkhan",
    cuisine: "Mughlai",
    description: "Slow-cooked Awadhi meals — biryani, korma, kebabs. Halal.",
    area: "Frazer Town",
    city: "Bengaluru",
    address: "Mosque Road, near Empire",
    phone: "+91 98455 67890",
    whatsapp: "+91 98455 67890",
    pricePerMeal: 220,
    vegOnly: false,
    rating: 4.7,
    weeklyMenu: {
      Mon: ["Chicken Korma", "Sheermal", "Salad"],
      Tue: ["Mutton Biryani", "Raita", "Mirchi ka Salan"],
      Wed: ["Nihari", "Roti", "Kachumber"],
      Thu: ["Chicken Biryani", "Raita", "Kebab"],
      Fri: ["Haleem", "Naan"],
      Sat: ["Mutton Korma", "Sheermal", "Phirni"],
      Sun: ["Galouti Kebab", "Ulte Tawa Paratha", "Biryani"],
    },
  },
];

async function main() {
  await prisma.menuItem.deleteMany();
  await prisma.provider.deleteMany();

  for (const p of providers) {
    const { weeklyMenu, ...providerData } = p;
    const menuItemsData = DAYS.flatMap((day) =>
      (weeklyMenu[day as keyof typeof weeklyMenu] ?? []).map((name) => ({
        name,
        description: "",
        dayOfWeek: day,
        mealType: "Lunch",
      }))
    );
    await prisma.provider.create({
      data: {
        ...providerData,
        menuItems: { create: menuItemsData },
      },
    });
  }

  const count = await prisma.provider.count();
  console.log(`Seeded ${count} providers.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
