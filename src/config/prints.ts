export const patterns = [
  { id: "recorte", name: "Recorte" },
  { id: "jardim", name: "Jardim" },
  { id: "traco", name: "Traço" },
  { id: "festa", name: "Festa" },
] as const;

export const colors = [
  { id: "coral", name: "Coral", hex: "#c74233" },
  { id: "lavanda", name: "Lavanda", hex: "#7551a4" },
  { id: "folha", name: "Verde folha", hex: "#38684c" },
  { id: "mostarda", name: "Mostarda", hex: "#9d5c18" },
] as const;

export type PatternId = (typeof patterns)[number]["id"];
export type PrintColor = (typeof colors)[number];
export type Customization = {
  pattern: PatternId;
  color: PrintColor;
  inscription: string;
};

export const inscriptionLimit = 24;
export const defaultCustomization: Customization = {
  pattern: "recorte",
  color: colors[0],
  inscription: "",
};

export const narrativePrint = { pattern: "recorte", ink: "#c74233", inscription: "de ideia\nem mimo" } as const;
export const closingPrint = { pattern: "festa", ink: "#c74233", inscription: "bora\ncriar?" } as const;
