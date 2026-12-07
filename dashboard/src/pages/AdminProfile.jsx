import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import Icon from '../icons/Icon';

const AdminProfile = () => {
  const dispatch = useDispatch();
  const { user, loading: userLoading } = useSelector((state) => state.auth || {});
  const { stats, loading: statsLoading } = useSelector((state) => state.admin || {});

  // Use real user data from Redux
  const adminData = React.useMemo(() => {
    if (!user) return null;
    return {
      nom: user.nom || '',
      prenom: user.prenom || '',
      email: user.email || user.login || '',
      telephone: user.telephone || 'Non renseigné',
      role: user.role === 'admin' ? 'Administrateur' : user.role,
      dateEmbauche: user.dateCreation ? new Date(user.dateCreation).toLocaleDateString('fr-FR') : 'Non renseignée',
      derniereConnexion: user.derniereConnexion ? new Date(user.derniereConnexion).toLocaleString('fr-FR') : "Aujourd'hui",
      ecole: 'Mon Lycée',
      permissions: [
        { name: 'Gestion des utilisateurs', active: true },
        { name: 'Configuration système', active: true },
        { name: 'Accès aux rapports', active: true },
        { name: 'Modification des notes', active: true },
      ],
      stats: {
        lastLoginDevice: user.lastLoginDevice || 'Non renseigné',
        loginLocation: user.loginLocation || 'Non renseignée',
        accountCreated: user.dateCreation ? new Date(user.dateCreation).toLocaleDateString('fr-FR') : 'Non renseignée',
      },
    };
  }, [user]);

  if (userLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!adminData) {
    return (
      <div className="text-center py-12">
        <Icon name="alertCircle" size={48} className="mx-auto text-gray-300 mb-4" />
        <h3 className="text-lg font-medium text-brand mb-2">Profil non disponible</h3>
        <p className="text-gray-500">Impossible de charger les informations du profil.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mb-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-2xl font-bold text-primary">
            {adminData.prenom.charAt(0)}{adminData.nom.charAt(0)}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-brand">{adminData.prenom} {adminData.nom}</h1>
            <p className="text-gray-500">{adminData.role} • {adminData.ecole}</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <Button variant="outline" leftIcon="edit">Modifier le profil</Button>
          <Button variant="primary" leftIcon="lock">Mot de passe</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader title="Informations personnelles" />
            <CardBody>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-500">Nom complet</label>
                  <p className="mt-1 font-medium text-brand">{adminData.prenom} {adminData.nom}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Email</label>
                  <p className="mt-1 font-medium text-brand">{adminData.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Téléphone</label>
                  <p className="mt-1 font-medium text-brand">{adminData.telephone}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Rôle</label>
                  <p className="mt-1 font-medium text-brand">{adminData.role}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Date d'embauche</label>
                  <p className="mt-1 font-medium text-brand">{adminData.dateEmbauche}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">École</label>
                  <p className="mt-1 font-medium text-brand">{adminData.ecole}</p>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Sécurité du compte" />
            <CardBody>
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Icon name="shield" size={20} className="text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Authentification à deux facteurs</p>
                      <p className="text-sm text-gray-500">Améliorez la sécurité de votre compte</p>
                    </div>
                  </div>
                  <Button variant="primary" size="sm">Activer</Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <p className="text-sm text-gray-500">Dernière connexion</p>
                    <p className="font-medium mt-1">{adminData.derniereConnexion}</p>
                    <p className="text-xs text-gray-400 mt-1">{adminData.stats.lastLoginDevice}</p>
                  </div>
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <p className="text-sm text-gray-500">Localisation</p>
                    <p className="font-medium mt-1">{adminData.stats.loginLocation}</p>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Permissions" />
            <CardBody>
              <div className="space-y-3">
                {adminData.permissions.map((permission, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${permission.active ? 'bg-success' : 'bg-gray-300'}`} />
                      <span className="text-sm text-brand">{permission.name}</span>
                    </div>
                    {permission.active ? (
                      <Badge variant="paid" size="sm">Active</Badge>
                    ) : (
                      <Badge variant="inactive" size="sm">Inactive</Badge>
                    )}
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Actions rapides" />
            <CardBody>
              <div className="space-y-2">
                <Button variant="ghost" fullWidth leftIcon="download" className="justify-start">
                  Exporter les données
                </Button>
                <Button variant="ghost" fullWidth leftIcon="bell" className="justify-start">
                  Paramètres de notifications
                </Button>
                <Button variant="ghost" fullWidth leftIcon="alert" className="justify-start text-danger hover:bg-danger-light">
                  Désactiver le compte
                </Button>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Infos du compte" />
            <CardBody>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Compte créé le</span>
                  <span className="font-medium text-brand">{adminData.stats.accountCreated}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Dernière connexion</span>
                  <span className="font-medium text-brand">{adminData.derniereConnexion}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Appareil</span>
                  <span className="font-medium text-brand">{adminData.stats.lastLoginDevice}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Localisation</span>
                  <span className="font-medium text-brand">{adminData.stats.loginLocation}</span>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;