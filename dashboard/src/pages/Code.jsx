import React from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import Icon from '../icons/Icon';

// Test credentials from backend seeding
const testCredentials = {
  admin: { login: 'admin@ecole.fr', motDePasse: 'Admin123!' },
  parent: { login: 'parent@ecole.fr', motDePasse: 'Parent123!' },
  eleve: { login: 'eleve@ecole.fr', motDePasse: 'Eleve123!' },
};

// Actual backend routes from the controllers/routes
const routes = [
  // Auth
  { role: 'all', method: 'POST', route: '/api/auth/login', desc: 'Connexion' },
  { role: 'all', method: 'POST', route: '/api/auth/register', desc: 'Inscription (si ouvert)' },

  // Admin
  { role: 'admin', method: 'GET', route: '/api/admin/stats', desc: 'Statistiques du tableau de bord' },
  { role: 'admin', method: 'GET', route: '/api/admin/stats', desc: 'Statistiques (élèves, classes, absences)' },

  // Annonces
  { role: 'admin', method: 'GET', route: '/api/annonce', desc: 'Liste des annonces (paginée)' },
  { role: 'admin', method: 'POST', route: '/api/annonce', desc: 'Créer une annonce' },
  { role: 'admin', method: 'DELETE', route: '/api/annonce/:id', desc: 'Supprimer une annonce' },

  // Messages
  { role: 'admin', method: 'GET', route: '/api/message', desc: 'Liste des fils de messages' },
  { role: 'admin', method: 'POST', route: '/api/message/admin', desc: 'Créer un message (admin → parent)' },
  { role: 'admin', method: 'POST', route: '/api/message/:messageId/reponse', desc: 'Répondre à un message' },
  { role: 'parent', method: 'PATCH', route: '/api/message/:messageId/lu', desc: 'Marquer comme lu' },

  // Rendez-vous
  { role: 'admin', method: 'GET', route: '/api/rendezVous', desc: 'Liste des rendez-vous (filtre statut)' },
  { role: 'admin', method: 'PATCH', route: '/api/rendezVous/:id', desc: 'Mettre à jour statut/créneau/réponse' },
  { role: 'parent', method: 'POST', route: '/api/rendezVous', desc: 'Demander un rendez-vous' },

  // Élèves
  { role: 'admin', method: 'GET', route: '/api/student/getstudents', desc: 'Liste des élèves (paginée, recherche)' },
  { role: 'admin', method: 'POST', route: '/api/student/student', desc: 'Créer un élève' },
  { role: 'admin', method: 'PUT', route: '/api/student/:id/update', desc: 'Modifier un élève' },
  { role: 'admin', method: 'DELETE', route: '/api/student/:id/delete', desc: 'Supprimer un élève' },

  // Parents
  { role: 'admin', method: 'GET', route: '/api/parent/getparents', desc: 'Liste des parents' },
  { role: 'admin', method: 'POST', route: '/api/parent/addParent', desc: 'Créer un parent avec enfants' },
  { role: 'admin', method: 'PUT', route: '/api/parent/:id/updateParent', desc: 'Modifier un parent' },
  { role: 'admin', method: 'DELETE', route: '/api/parent/:id/deleteParent', desc: 'Supprimer un parent' },
  { role: 'admin', method: 'POST', route: '/api/parent/:parentId/enfants', desc: 'Associer des enfants' },
  { role: 'admin', method: 'DELETE', route: '/api/parent/:parentId/:studentId/enfants', desc: 'Dissocier un enfant' },

  // Classes
  { role: 'admin', method: 'GET', route: '/api/classe/list', desc: 'Liste des classes (avec élèves)' },
  { role: 'admin', method: 'POST', route: '/api/classe/add', desc: 'Créer une classe' },
  { role: 'admin', method: 'PUT', route: '/api/classe/update/:id', desc: 'Modifier une classe' },
  { role: 'admin', method: 'DELETE', route: '/api/classe/delete/:id', desc: 'Supprimer une classe' },
  { role: 'admin', method: 'GET', route: '/api/classe/:id/matieres', desc: 'Matières d\'une classe' },

  // Matières
  { role: 'admin', method: 'GET', route: '/api/matiere/getmatieres', desc: 'Liste des matières (paginée)' },
  { role: 'admin', method: 'POST', route: '/api/matiere/addmatiere', desc: 'Créer une matière' },
  { role: 'admin', method: 'PUT', route: '/api/matiere/:id/updatematiere', desc: 'Modifier une matière' },
  { role: 'admin', method: 'DELETE', route: '/api/matiere/:id/deletematiere', desc: 'Supprimer une matière' },

  // Emplois du temps
  { role: 'admin', method: 'GET', route: '/api/emploi/getEmplois', desc: 'Liste des emplois du temps' },
  { role: 'admin', method: 'POST', route: '/api/emploi/addEmploi', desc: 'Ajouter emploi (upload image)' },
  { role: 'admin', method: 'DELETE', route: '/api/emploi/deleteEmploi/:id', desc: 'Supprimer un emploi' },
  { role: 'admin', method: 'GET', route: '/api/emploi/classe/:classId', desc: 'Emploi d\'une classe' },

  // Absences
  { role: 'admin', method: 'GET', route: '/api/absence/getabsences', desc: 'Liste des absences (paginée)' },
  { role: 'admin', method: 'POST', route: '/api/absence/addabsence', desc: 'Enregistrer une absence' },
  { role: 'admin', method: 'DELETE', route: '/api/absence/deleteabsence/:id', desc: 'Supprimer une absence' },
  { role: 'all', method: 'GET', route: '/api/absence/:ideleve/:idmatiere', desc: 'Absence élève/matière' },

  // Résultats
  { role: 'admin', method: 'GET', route: '/api/resultat/classe/:classId', desc: 'Résultats d\'une classe' },
  { role: 'admin', method: 'POST', route: '/api/resultat', desc: 'Créer un résultat' },
  { role: 'admin', method: 'PUT', route: '/api/resultat/:id', desc: 'Modifier un résultat' },
  { role: 'admin', method: 'DELETE', route: '/api/resultat/:id', desc: 'Supprimer un résultat' },
  { role: 'all', method: 'GET', route: '/api/resultat/eleve/:studentId', desc: 'Résultats d\'un élève' },
];

function Code() {
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-brand">Tests d'intégration</h1>
          <p className="mt-1 text-gray-500">Identifiants de test et routes API pour le développement</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {Object.entries(testCredentials).map(([role, creds]) => (
          <Card key={role} className="border-l-4 border-primary">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-primary capitalize">{role}</h3>
              <Badge variant="default" size="sm">{role}</Badge>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500 mb-1">Identifiant</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 bg-gray-100 px-3 py-2 rounded font-mono text-sm break-all">{creds.login}</code>
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard(creds.login)} leftIcon="copy" />
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Mot de passe</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 bg-gray-100 px-3 py-2 rounded font-mono text-sm break-all text-danger">{creds.motDePasse}</code>
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard(creds.motDePasse)} leftIcon="copy" />
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="mb-8">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-brand">Routes API à tester</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Rôle</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Méthode</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Route</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {routes.map((r, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="p-3">
                    <Badge variant="default" size="sm">{r.role}</Badge>
                  </td>
                  <td className="p-3 font-mono text-xs">
                    <Badge variant={r.method === 'GET' ? 'success' : r.method === 'POST' ? 'info' : r.method === 'PUT' || r.method === 'PATCH' ? 'warning' : 'danger'} size="sm">
                      {r.method}
                    </Badge>
                  </td>
                  <td className="p-3 font-mono text-xs text-brand">{r.route}</td>
                  <td className="p-3 text-sm text-gray-500">{r.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-brand">Exemple de code (JavaScript)</h2>
        </div>
        <div className="bg-gray-900 rounded-lg p-6 overflow-x-auto">
          <pre className="font-mono text-sm text-green-300"><code>{`// Connexion admin
const response = await fetch("http://localhost:5000/api/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ login: "admin@ecole.fr", motDePasse: "Admin123!" }),
});
const data = await response.json();
const token = data.token;

// Récupérer les statistiques
const stats = await fetch("http://localhost:5000/api/admin/stats", {
  headers: { "Authorization": \`Bearer \${token}\` },
}).then(r => r.json());

// Lister les élèves
const eleves = await fetch("http://localhost:5000/api/student/getstudents", {
  headers: { "Authorization": \`Bearer \${token}\` },
}).then(r => r.json());`}</code></pre>
        </div>
      </Card>
    </div>
  );
}

export default Code;