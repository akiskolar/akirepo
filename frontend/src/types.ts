export type ProjectVisual = "pwa" | "table" | "angular";

export interface Project {
  id: string;
  title: string;
  description: string;
  url: string;
  visual: ProjectVisual;
  featured: boolean;
  sortOrder: number;
}
