import React from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import Icon from '../icons/Icon';

const testCredentials = {
  admin: { login: 'demo.admin', motDePasse: 'DemoAdmin123!' },
  parent: { login: 'demo.parent', motDePasse: 'DemoParent123!' },
  eleve: { login: 'demo.student', motDePasse: 'DemoStudent123!' },
};

const routes = [
  { role: 'admin', method: 'POST', route: '/api/auth/login', desc: 'Connexion administrateur' },
  { role: 'admin', method: 'GET', route: '/api/admin/stats', desc: 'Statistiques du tableau de bord' },
  { role: 'admin', method: 'GET', route: '/api/eleves', desc: 'Liste des élèves' },
  { role: 'admin', method: 'GET', route: '/api/parents', desc: 'Liste des parents' },
  { role: 'admin', method: 'GET', route: '/api/classes', desc: 'Liste des classes' },
  { role: 'admin', method: 'GET', route: '/api/matieres', desc: 'Liste des matières' },
  { role: 'admin', method: 'GET', route: '/api/emplois', desc: 'Liste des emplois du temps' },
  { role: 'admin', method: 'GET', route: '/api/absences', desc: 'Liste des absences' },
  { role: 'admin', method: 'GET', route: '/api/resultats', desc: 'Liste des résultats' },
  { role: 'parent', method: 'GET', route: '/api/parent/:id/enfants', desc: 'Enfants du parent connecté' },
  { role: 'eleve', method: 'GET', route: '/api/eleves/:id', desc: 'Informations élève' },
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
                    <Badge variant={r.method === 'GET' ? 'success' : r.method === 'POST' ? 'info' : 'warning'} size="sm">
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
          <pre className="font-mono text-sm text-green-300"><code>{`const response = await fetch("http://localhost:5000/api/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ login: "admin@example.com", motDePasse: "Admin123!" }),
});
const data = await response.json();
const token = data.token;`}</code></pre>
        </div>
      </Card>
    </div>
  );
}

export default Code;