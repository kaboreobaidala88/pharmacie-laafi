// la parti du modele vente, tout les information quon a besoin pour vendre
export interface Vente {
  id: number;
  medicamentId: number;
  medicamentNom: string;
  quantite: number;
  prixUnitaire: number;
  montantTotal: number;
  date: string;
  utilisateurId?: number;

}
