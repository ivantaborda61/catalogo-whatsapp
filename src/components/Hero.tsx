export default function Hero() {
  return (
    <section id="inicio" className="bg-gradient-to-r from-brand-cream to-[#F9DCD8]">
      <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 py-10 md:grid-cols-2 md:px-6 md:py-16">
        <div>
          <h1 className="text-4xl font-extrabold leading-tight text-stone-800 md:text-5xl">
            Dulzura en cada <span className="text-brand-pink">bocado</span>
          </h1>
          <p className="mt-3 max-w-md text-lg text-stone-600">
            Chocolates, gomitas y dulces artesanales hechos con amor para endulzar tu día.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#catalogo" className="rounded-full bg-brand-pink px-6 py-3 font-semibold text-white shadow">
              Comprar ahora
            </a>
            <a href="#catalogo" className="rounded-full border border-stone-400 bg-white/60 px-6 py-3 font-semibold text-stone-700">
              Ver catálogo
            </a>
          </div>
        </div>

        <div className="relative mx-auto h-64 w-full max-w-md md:h-80" aria-hidden>
          <div className="absolute inset-x-10 inset-y-8 rounded-full bg-white/60 blur-sm" />
          <span className="absolute left-0 top-4 text-7xl">🍭</span>
          <span className="absolute right-6 top-0 text-8xl">🧸</span>
          <span className="absolute left-1/3 top-1/3 text-8xl">🍫</span>
          <span className="absolute bottom-2 right-0 text-7xl">🌈</span>
          <span className="absolute bottom-6 left-10 text-6xl">🍬</span>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-3 px-4 pb-8 md:grid-cols-3 md:px-6">
        {[
          ["🚚", "Envío gratis", "En compras +$500 MXN"],
          ["⭐", "Productos artesanales", "Hechos con ingredientes naturales"],
          ["🛡️", "Pago seguro", "Compra 100% protegida"],
        ].map(([icon, title, sub]) => (
          <div key={title} className="flex items-center gap-3 rounded-xl bg-white/70 px-4 py-3 shadow-sm">
            <span className="text-2xl">{icon}</span>
            <div>
              <p className="text-sm font-bold text-stone-800">{title}</p>
              <p className="text-xs text-stone-500">{sub}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}