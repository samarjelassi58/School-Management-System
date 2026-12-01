import React from "react";
import Header from "../components/header/Header";

export default function Home() {
  // Données de démonstration
  const stats = [
    { title: "Élèves inscrits", value: "423", change: "+12 ce mois", icon: "👨‍🎓", color: "bg-[#e2f4eb]" },
    { title: "Parents", value: "28", change: "+12 ce mois", icon: "👩‍🏫", color: "bg-[#fff3d4]" },
    { title: "Taux d'absence", value: "4.2%", change: "-1.1% vs hier", icon: "❌", color: "bg-[#e6f4f4]" },
  ];



  return (
    <div className="min-h-screen bg-[#f8faf6]">
      <Header />
      
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
        {/* En-tête */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-[#216b58]">Votre espace scolaire</p>
          <h1 className="text-3xl font-bold text-[#233d39]">Tableau de bord</h1>
          <p className="mt-2 text-[#526a64]">Bienvenue sur le portail administratif.</p>
          <p className="mt-4 inline-block rounded-full bg-[#fff3d4] px-4 py-2 text-sm text-[#6e5222]">Statistiques de démonstration, non reliées à l'API.</p>
        </div>

        {/* Cartes de statistiques */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div 
              key={index} 
              className="surface-card flex items-start p-6"
            >
              <div className={`rounded-full p-3 mr-4 ${stat.color}`}>
                <span className="text-xl">{stat.icon}</span>
              </div>
              <div>
                <p className="text-sm text-gray-500">{stat.title}</p>
                <p className="text-2xl font-bold my-1">{stat.value}</p>
                <p className="text-xs text-gray-400">{stat.change}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Contenu principal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">


         
        </div>

        {/* Section secondaire */}

      </main>
    </div>
  );
}