import { storeConfig } from "@/lib/store-config";

export type Product = {
  id: string;
  slug?: string;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  image: string;
  description: string;
  tag?: string;
  stock: number;
  isNew?: boolean;
  featured?: boolean;
};

const catalog = [
  { category: "Juguetes", image: "photo-1596461404969-9ae70f2830c1", names: ["Set de bloques creativos", "Robot explorador", "Set de té mini", "Pista de carreras", "Kit de arte infantil"] },
  { category: "Peluches", image: "photo-1559454403-b8fb88521f11", names: ["Osito abrazo suave", "Conejito de nube", "Panda mini", "Gatito dormilón", "Llavero peluche"] },
  { category: "Mochilas", image: "photo-1553062407-98eeb64c6a62", names: ["Mochila urbana daily", "Mochila escolar arcoíris", "Mochila mini explorer", "Mochila ligera pastel", "Mochila clásica travel"] },
  { category: "Maletas", image: "photo-1565026057447-bc90a3dceb87", names: ["Maleta cabina compacta", "Maleta rígida weekend", "Neceser de viaje", "Organizadores de equipaje", "Maleta city trip"] },
  { category: "Escolar", image: "photo-1455390582262-044cdead277a", names: ["Set escolar color pop", "Cuaderno espiral A5", "Agenda semanal", "Set de marcadores", "Notas adhesivas kawaii"] },
  { category: "Papelería", image: "photo-1517842645767-c639042777db", names: ["Diario de ideas", "Set de bolígrafos gel", "Washi tape floral", "Estuche organizador", "Planificador mensual"] },
  { category: "Accesorios", image: "photo-1523275335684-37898b6baf30", names: ["Botella térmica daily", "Taza cerámica cloud", "Lámpara de lectura", "Bolso crossbody", "Organizador de escritorio"] },
  { category: "Regalos", image: "photo-1513475382585-d06e58bcb0e0", names: ["Caja sorpresa happy", "Set de regalo cozy", "Vela aroma suave", "Kit de cuidado personal", "Tarjeta para celebrar"] },
];

const blurbs: Record<string, string> = {
  Juguetes: "Ideas para jugar, crear historias y compartir momentos. Un detalle divertido para cada día.",
  Peluches: "Texturas suaves y compañía para regalar, decorar o llevar a todas partes.",
  Mochilas: "Diseño práctico, compartimentos útiles y colores que acompañan cada aventura.",
  Maletas: "Organiza tus esenciales y disfruta cada viaje con comodidad y estilo.",
  Escolar: "Todo lo que necesitas para volver a clases con ganas y mucha creatividad.",
  Papelería: "Pequeños esenciales para escribir, planificar y darle color a tus ideas.",
  Accesorios: "Detalles funcionales para hacer más bonito y práctico tu día a día.",
  Regalos: "Encuentra ese detalle especial para sorprender en cualquier ocasión.",
};

export const categories = catalog.map(({ category, image }) => ({ category, image: `https://images.unsplash.com/${image}?auto=format&fit=crop&w=800&q=85` }));

export const products: Product[] = catalog.flatMap((group, groupIndex) =>
  group.names.map((name, itemIndex) => {
    const number = groupIndex * 5 + itemIndex;
    const price = 39 + ((number * 29) % 181);
    const sale = number % 4 === 1;
    return {
      id: `mimo-${number + 1}`,
      name,
      category: group.category,
      price: sale ? Math.round(price * 0.8) : price,
      oldPrice: sale ? price : undefined,
      image: `https://images.unsplash.com/${group.image}?auto=format&fit=crop&w=900&q=85&sat=${itemIndex * 4}`,
      description: blurbs[group.category],
      tag: sale ? "-20%" : undefined,
      stock: number % 9 === 0 ? 0 : (number % 7) + 2,
      isNew: number % 6 === 0,
      featured: number < 16 || number % 3 === 0,
    };
  }),
);

export const formatPrice = (amount: number) => `${storeConfig.currencySymbol} ${amount.toFixed(2).replace(".", ",")}`;

