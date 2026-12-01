import React, { useState } from "react";
import ModalAjoutClasse from "../components/modals/ModalAjoutClasse";
import TableClasse from "../components/tables/TableClasse";
import Header from "../components/header/Header";

export default function Classe() {
  const [showModal, setShowModal] = useState(false);

  const handleAddSuccess = () => {
    // La liste des classes est déjà rafraîchie dans ModalAjoutClasse via onSuccess
  };

  return (
    <div className="min-h-screen bg-[#f8faf6]">
      <Header />
      
      <main className="max-w-6xl mx-auto p-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-xl font-medium">Liste des Classes</h1>
          <button
            onClick={() => setShowModal(true)}
            className="button-primary px-4 py-2"
          >
            + Ajouter une classe
          </button>
        </div>

        <TableClasse />

        <ModalAjoutClasse
          show={showModal}
          onClose={() => setShowModal(false)}
          onSuccess={handleAddSuccess}
        />
      </main>
    </div>
  );
}