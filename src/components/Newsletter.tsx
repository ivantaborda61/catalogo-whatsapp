"use client";

import { useState } from "react";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [ok, setOk] = useState(false);

  return (
    <section id="nosotros" className="scroll-mt-20 bg-brand-mint px-4 py-8 md:px-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-stone-800">Suscríbete y ahorra 10%</h2>
          <p className="text-stone-700">Recibe promos, recetas dulces y novedades directo a tu correo.</p>
        </div>

        {ok ? (
          <p className="font-semibold text-emerald-800">¡Listo! Revisa tu correo 🎉</p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (email.includes("@")) setOk(true);
            }}
            className="flex gap-2"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Tu correo electrónico"
              className="w-full rounded-full border border-pink-200 bg-brand-cream px-4 py-3 md:w-72"
            />
            <button className="rounded-full bg-brand-pink px-5 font-semibold text-white">Suscribirme</button>
          </form>
        )}
      </div>
    </section>
  );
}