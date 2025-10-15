// ici ces le modele medicament qui concerne tout ce qui est medicament
export interface Medicament {
  id: number;
  nom: string;
  categorie: string;
  prix: number;
  quantite: number;
  dateExpiration: Date | string;
  seuilAlerte?: number;
}
