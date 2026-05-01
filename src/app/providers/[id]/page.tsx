import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";

const DAY_ORDER = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY_FULL: Record<string, string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
  Sun: "Sunday",
};

export default async function ProviderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const provider = await prisma.provider.findUnique({
    where: { id },
    include: { menuItems: true },
  });

  if (!provider) notFound();

  const menuByDay = DAY_ORDER.map((day) => ({
    day,
    items: provider.menuItems.filter((m) => m.dayOfWeek === day),
  })).filter((d) => d.items.length > 0);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link
        href="/"
        className="inline-block mb-4 text-sm text-orange-600 hover:underline"
      >
        ← Back to all providers
      </Link>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 mb-8">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight mb-1">
              {provider.name}
            </h1>
            <p className="text-zinc-600 dark:text-zinc-400">
              {provider.cuisine} · {provider.area}, {provider.city}
            </p>
          </div>
          <div className="text-right">
            <div className="text-amber-600 font-medium text-lg">
              ★ {provider.rating.toFixed(1)}
            </div>
            <div className="text-sm text-zinc-500">
              ₹{provider.pricePerMeal}/meal
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 text-xs mb-4">
          {provider.vegOnly && (
            <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300">
              Pure veg
            </span>
          )}
          <span className="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            {provider.address}
          </span>
        </div>

        <p className="text-zinc-700 dark:text-zinc-300 mb-6">
          {provider.description}
        </p>

        <div className="flex flex-wrap gap-3">
          <a
            href={`tel:${provider.phone.replace(/\s/g, "")}`}
            className="inline-flex items-center gap-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 text-sm font-medium"
          >
            Call {provider.phone}
          </a>
          {provider.whatsapp && (
            <a
              href={`https://wa.me/${provider.whatsapp.replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-green-600 hover:bg-green-700 text-white px-4 py-2 text-sm font-medium"
            >
              WhatsApp
            </a>
          )}
        </div>
      </div>

      <section>
        <h2 className="text-xl font-semibold mb-4">Weekly menu</h2>
        {menuByDay.length === 0 ? (
          <p className="text-zinc-500">Menu not yet available.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {menuByDay.map(({ day, items }) => (
              <div
                key={day}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4"
              >
                <h3 className="text-sm font-semibold text-orange-600 mb-2">
                  {DAY_FULL[day]}
                </h3>
                <ul className="text-sm space-y-1 text-zinc-700 dark:text-zinc-300">
                  {items.map((item) => (
                    <li key={item.id}>· {item.name}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
