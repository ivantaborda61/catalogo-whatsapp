export const formatMXN = (n: number) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(n);

// Alias para que los imports anteriores sigan funcionando
export const formatCOP = formatMXN;