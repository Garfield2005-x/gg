export interface Product {
  id: string;
  code: string;
  name: string;
  category: string;
  grade: string;
  origin: string;
  weightKg: number;
  approxPieces: string;
  priceDisplay: string;
  shortDesc: string;
  fullDesc: string;
  highlights: string[];
  imageUrl: string;
  featured: boolean;
  visible: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ProductInput = Omit<Product, "id" | "createdAt" | "updatedAt">;
