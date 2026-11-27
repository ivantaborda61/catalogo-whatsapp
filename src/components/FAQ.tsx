const QA = [
  {
    q: "¿Cuál es el pedido mínimo para precio mayorista?",
    a: "Cada producto tiene su propia escala. Por ejemplo, las gomitas aplican desde 20 unidades. Revisa la tabla de cada producto.",
  },
  {
    q: "¿Hacen entregas?",
    a: "Sí, coordinamos la entrega por WhatsApp según tu zona en Medellín.",
  },
  {
    q: "¿Con cuánta anticipación debo pedir para un evento?",
    a: "Te recomendamos pedir con al menos 3 días de anticipación, y con más tiempo para bodas o eventos grandes.",
  },
  {
    q: "¿Cómo confirmo mi pedido?",
    a: "Genera la cotización, se abrirá WhatsApp con el resumen y el código LD-XXXX. Envíalo y te confirmamos disponibilidad y pago.",
  },
];

export default function FAQ() {
  return (
    <section className="px-5 py-8">
      <h2 className="text-2xl font-extrabold text-pink-700">Preguntas frecuentes</h2>
      <div className="mt-4 space-y-3">
        {QA.map((item) => (
          <details key={item.q} className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-pink-100">
            <summary className="cursor-pointer font-semibold">{item.q}</summary>
            <p className="mt-2 text-sm text-stone-600">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}