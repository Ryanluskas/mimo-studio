export const products = [
  { id: "canecas", name: "Canecas", alt: "Duas canecas de cerâmica com estampas gráficas de recortes", tone: "clay", size: "wide", width: 880, height: 682 },
  { id: "copos", name: "Copos e squeezes", alt: "Dois squeezes de alumínio em amarelo e terracota", tone: "sage", size: "narrow", width: 880, height: 822 },
  { id: "camiseta", name: "Camisetas", alt: "Camiseta de algodão cru com três estrelas terracota", tone: "lilac", size: "narrow", width: 880, height: 815 },
  { id: "ecobag", name: "Ecobags", alt: "Ecobag de lona natural com estampa escura e costura terracota", tone: "gold", size: "wide", width: 880, height: 733 },
  { id: "presentes", name: "Presentes personalizados", alt: "Caixas de presente coral e dourado com fitas", tone: "pink", size: "wide", width: 880, height: 662 },
  { id: "kits", name: "Kits especiais", alt: "Kit com caneca e duas caixas embaladas em cores diferentes", tone: "linen", size: "narrow", width: 880, height: 715 },
] as const;

export type Product = (typeof products)[number];
