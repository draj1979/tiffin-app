import Link from "next/link";
import { prisma } from "@/lib/db";

type SearchParams = Promise<{ area?: string; veg?: string; q?: string }>;

export default async function Home({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { area, veg, q } = await searchParams;

  const allAreas = await prisma.provider.findMany({
    select: { area: true },
    distinct: ["area"],
    orderBy: { area: "asc" },
  });

  const providers = await prisma.provider.findMany({
    where: {
      ...(area ? { area } : {}),
      ...(veg === "1" ? { vegOnly: true } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q } },
              { cuisine: { contains: q } },
              { description: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: { rating: "desc" },
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <section className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight mb-2">
          Find a tiffin near you
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Home-cooked meals from local providers. Browse menus, then reach out directly.
        </p>
      </section>

      <form
        method="GET"
        className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 mb-8 grid gap-3 sm:grid-cols-[1fr_auto_auto_auto] items-end"
      >
        <label className="block">
          <span className="text-xs uppercase tracking-wide text-zinc-500">Search</span>
          <input
            name="q"
            defaultValue={q ?? ""}
            placeholder="cuisine, name, or keyword"
            className="mt-1 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 outline-none focus:ring-2 focus:ring-orange-500"
          />
        </label>
        <label className="block">
          <span className="text-xs uppercase tracking-wide text-zinc-500">Area</span>
          <select
            name="area"
            defaultValue={area ?? ""}
            className="mt-1 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="">All areas</option>
            {allAreas.map((a) => (
              <option key={a.area} value={a.area}>
                {a.area}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 px-2 pb-2">
          <input
            type="checkbox"
            name="veg"
            value="1"
            defaultChecked={veg === "1"}
            className="h-4 w-4 accent-orange-600"
          />
          <span className="text-sm">Veg only</span>
        </label>
        <button
          type="submit"
          className="rounded-lg bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 text-sm font-medium"
        >
          Filter
        </button>
      </form>

      <p className="text-sm text-zinc-500 mb-4">
        {providers.length} {providers.length === 1 ? "provider" : "providers"} found
      </p>

      {providers.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 p-12 text-center text-zinc-500">
          No providers match your filters. Try widening your search.
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {providers.map((p) => (
            <li
              key={p.id}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 hover:border-orange-500 transition-colors"
            >
              <Link href={`/providers/${p.id}`} className="block">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h2 className="text-lg font-semibold">{p.name}</h2>
                  <span className="text-sm flex items-center gap-1 text-amber-600 font-medium">
                    ★ {p.rating.toFixed(1)}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 text-xs mb-3">
                  <span className="px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300">
                    {p.cuisine}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {p.area}
                  </span>
                  {p.vegOnly && (
                    <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300">
                      Pure veg
                    </span>
                  )}
                </div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3 line-clamp-2">
                  {p.description}
                </p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-500">From ₹{p.pricePerMeal}/meal</span>
                  <span className="text-orange-600 font-medium">View menu →</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
