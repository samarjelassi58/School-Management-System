export default function GridShape() {
  return (
    <div className="relative hidden overflow-hidden bg-[#e2f4eb] px-12 py-16 lg:flex lg:flex-col lg:justify-between">
      <div aria-hidden="true" className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#fff3d4]" />
      <div aria-hidden="true" className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-[#ffebe5]" />
      <div className="relative">
        <span className="inline-flex rounded-full bg-white/70 px-4 py-2 text-sm font-semibold text-[#216b58]">
          Un espace pensé pour votre école
        </span>
        <h2 className="mt-8 max-w-md text-4xl font-bold leading-tight text-[#233d39]">
          La vie scolaire, tout simplement.
        </h2>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-[#526a64]">
          Retrouvez les informations essentielles de votre établissement dans un espace clair et accueillant.
        </p>
      </div>
      <div className="surface-card relative max-w-sm p-7">
        <div className="flex items-center gap-4">
          <div aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff3d4] text-2xl">✦</div>
          <div>
            <p className="font-semibold text-[#233d39]">Tout à portée de main</p>
            <p className="mt-1 text-sm text-[#526a64]">Élèves, classes et suivi scolaire</p>
          </div>
        </div>
      </div>
    </div>
  );
}
