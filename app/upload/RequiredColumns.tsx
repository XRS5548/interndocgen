"use client";

export function RequiredColumns() {
  const columns = [
    "Name",
    "Email",
    "Position",
    "Duration",
    "DOJ",
    "OfferID",
    "Location",
    "HRName",
  ];

  return (
    <div className="mt-10 rounded-3xl bg-zinc-900 border border-zinc-800 p-6">
      <h3 className="font-semibold text-xl mb-4">Required Excel Columns</h3>
      <div className="flex flex-wrap gap-3">
        {columns.map((item) => (
          <div
            key={item}
            className="px-4 py-2 rounded-xl bg-zinc-800 text-sm"
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}