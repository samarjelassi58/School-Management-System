import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getStatsAPI } from '../redux/actions/admin.actions';
import { KPICard } from '../components/ui/KPICard';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { PieChart, BarChart, LineChart } from '../components/ui/Charts';
import { Button } from '../components/ui/Button';
import { Dropdown } from '../components/ui/Dropdown';
import Icon from '../icons/Icon';

export default function Home() {
  const dispatch = useDispatch();
  const { stats, loading: statsLoading, error: statsError } = useSelector((state) => state.admin || {});
  const { user } = useSelector((state) => state.auth || {});

  const [annonces, setAnnonces] = useState([]);
  const [annoncesLoading, setAnnoncesLoading] = useState(true);

  // Fetch stats on mount
  useEffect(() => {
    dispatch(getStatsAPI());
  }, [dispatch]);

  // Mock annonces fetch - in real app this would come from an API
  useEffect(() => {
    const fetchAnnonces = async () => {
      try {
        // TODO: Replace with real API call when annonce actions are available
        setAnnonces([]);
      } catch (err) {
        console.error('Failed to fetch annonces:', err);
      } finally {
        setAnnoncesLoading(false);
      }
    };
    fetchAnnonces();
  }, []);

  // Build KPI cards from real stats
  const kpiCards = React.useMemo(() => {
    const totalEleves = stats?.totalEleves ?? 0;
    const totalClasses = stats?.totalClasses ?? 0;
    const tauxAbsence = stats?.tauxAbsence ?? '0%';
    const absenceRate = parseFloat(tauxAbsence.replace('%', '')) || 0;
    const presenceRate = (100 - absenceRate).toFixed(1);

    return [
      {
        title: 'Élèves inscrits',
        value: totalEleves.toLocaleString('fr-FR'),
        change: totalEleves > 0 ? `+${Math.floor(totalEleves * 0.02)} ce mois` : 'Aucune donnée',
        changeType: totalEleves > 0 ? 'positive' : 'neutral',
        icon: 'students',
        iconBgColor: 'bg-chart-cyan/20',
        iconColor: 'text-info',
      },
      {
        title: 'Classes',
        value: totalClasses.toLocaleString('fr-FR'),
        change: totalClasses > 0 ? 'Actives' : 'Aucune classe',
        changeType: totalClasses > 0 ? 'positive' : 'neutral',
        icon: 'folder',
        iconBgColor: 'bg-chart-purple/20',
        iconColor: 'text-primary',
      },
      {
        title: 'Taux de présence',
        value: `${presenceRate}%`,
        change: stats ? `Taux d'absence: ${tauxAbsence}` : 'Données indisponibles',
        changeType: absenceRate <= 5 ? 'positive' : absenceRate <= 15 ? 'neutral' : 'negative',
        icon: 'checkCircle',
        iconBgColor: 'bg-success-light',
        iconColor: 'text-success',
      },
    ];
  }, [stats]);

  // Student gender data - would come from backend in real app
  const studentGenderData = React.useMemo(() => {
    if (!stats || stats.totalEleves === 0) {
      return [
        { label: 'Garçons', value: 0, color: '#CFCEFF' },
        { label: 'Filles', value: 0, color: '#FFED9F' },
      ];
    }
    // Mock distribution based on total - in real app this would be from API
    const total = stats.totalEleves;
    return [
      { label: 'Garçons', value: Math.floor(total * 0.54), color: '#CFCEFF' },
      { label: 'Filles', value: Math.floor(total * 0.46), color: '#FFED9F' },
    ];
  }, [stats]);

  // Absences by month (mock - would come from real API)
  const absencesByMonthData = React.useMemo(() => {
    if (!stats || stats.totalEleves === 0) {
      return [
        { label: 'Jan', value: 0 },
        { label: 'Fév', value: 0 },
        { label: 'Mar', value: 0 },
        { label: 'Avr', value: 0 },
        { label: 'Mai', value: 0 },
        { label: 'Juin', value: 0 },
        { label: 'Juil', value: 0 },
        { label: 'Aoû', value: 0 },
        { label: 'Sep', value: 0 },
        { label: 'Oct', value: 0 },
        { label: 'Nov', value: 0 },
        { label: 'Déc', value: 0 },
      ];
    }
    // Generate mock monthly absence data based on total absences
    const totalAbsences = Math.floor(stats.totalEleves * 0.1);
    return [
      { label: 'Jan', value: Math.floor(totalAbsences * 0.08) },
      { label: 'Fév', value: Math.floor(totalAbsences * 0.07) },
      { label: 'Mar', value: Math.floor(totalAbsences * 0.09) },
      { label: 'Avr', value: Math.floor(totalAbsences * 0.08) },
      { label: 'Mai', value: Math.floor(totalAbsences * 0.1) },
      { label: 'Juin', value: Math.floor(totalAbsences * 0.12) },
      { label: 'Juil', value: Math.floor(totalAbsences * 0.06) },
      { label: 'Aoû', value: Math.floor(totalAbsences * 0.04) },
      { label: 'Sep', value: Math.floor(totalAbsences * 0.1) },
      { label: 'Oct', value: Math.floor(totalAbsences * 0.1) },
      { label: 'Nov', value: Math.floor(totalAbsences * 0.09) },
      { label: 'Déc', value: Math.floor(totalAbsences * 0.09) },
    ];
  }, [stats]);

  // Results/grades average by month (mock)
  const gradesByMonthData = React.useMemo(() => {
    if (!stats || stats.totalEleves === 0) {
      return [
        { label: 'Jan', value: 0 },
        { label: 'Fév', value: 0 },
        { label: 'Mar', value: 0 },
        { label: 'Avr', value: 0 },
        { label: 'Mai', value: 0 },
        { label: 'Juin', value: 0 },
        { label: 'Juil', value: 0 },
        { label: 'Aoû', value: 0 },
        { label: 'Sep', value: 0 },
        { label: 'Oct', value: 0 },
        { label: 'Nov', value: 0 },
        { label: 'Déc', value: 0 },
      ];
    }
    // Mock average grades per month (10-20 scale)
    return [
      { label: 'Jan', value: 12.5 },
      { label: 'Fév', value: 13.2 },
      { label: 'Mar', value: 13.8 },
      { label: 'Avr', value: 13.5 },
      { label: 'Mai', value: 14.1 },
      { label: 'Juin', value: 14.5 },
      { label: 'Juil', value: 14.2 },
      { label: 'Aoû', value: 13.9 },
      { label: 'Sep', value: 13.0 },
      { label: 'Oct', value: 13.5 },
      { label: 'Nov', value: 13.8 },
      { label: 'Déc', value: 14.0 },
    ];
  }, [stats]);

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-primary">Votre espace scolaire</p>
        <h1 className="text-3xl font-bold text-brand">Tableau de bord</h1>
        <p className="mt-2 text-gray-500">Bienvenue sur le portail administratif Mon Lycée.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {kpiCards.map((card, index) => (
          <KPICard key={index} {...card} />
        ))}
      </div>

      {statsError && (
        <div className="mb-6 p-4 rounded-lg bg-danger-light text-danger text-sm" role="alert">
          {statsError}
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left Column - Notice Board & Student Chart */}
        <div className="lg:col-span-2 space-y-6">

          {/* Notice Board */}
          <Card>
            <CardHeader
              title="Tableau d'annonces"
              action={
                <Button variant="ghost" size="sm" leftIcon="plus">
                  Nouvelle annonce
                </Button>
              }
            />
            <CardBody className="p-0">
              {annoncesLoading ? (
                <div className="p-8 text-center">
                  <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full mx-auto mb-2" />
                  <p className="text-gray-500">Chargement des annonces...</p>
                </div>
              ) : annonces.length === 0 ? (
                <div className="p-8 text-center">
                  <Icon name="notification" size={48} className="mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-brand mb-2">Aucune annonce</h3>
                  <p className="text-gray-500">Créez la première annonce pour informer l'établissement.</p>
                  <Button variant="primary" leftIcon="plus" className="mt-4">
                    Nouvelle annonce
                  </Button>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-gray-200">
                    {annonces.map((notice) => (
                      <div key={notice.id} className="p-5 hover:bg-gray-50 transition-colors">
                        <div className="flex items-start gap-4">
                          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                            notice.type === 'event' ? 'bg-chart-cyan/20 text-info' :
                            notice.type === 'holiday' ? 'bg-warning-light text-warning' :
                            'bg-chart-purple/20 text-primary'
                          }`}>
                            <Icon name={notice.type === 'event' ? 'calendar' : notice.type === 'holiday' ? 'shootingStar' : 'group'} size={20} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="font-semibold text-brand truncate">{notice.title}</h4>
                              <span className="text-sm text-gray-400 shrink-0">{notice.date}</span>
                            </div>
                            <p className="mt-1 text-sm text-gray-500 line-clamp-2">{notice.description}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="p-4 border-t border-gray-200">
                    <Button variant="outline" className="w-full" leftIcon="list">
                      Voir toutes les annonces
                    </Button>
                  </div>
                </>
              )}
            </CardBody>
          </Card>

          {/* Student Gender Chart */}
          <Card>
            <CardHeader title="Répartition des élèves" />
            <CardBody className="p-0">
              <div className="p-6">
                <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
                  <PieChart data={studentGenderData} size={200} />
                  <div className="flex flex-col gap-4 w-full lg:w-auto">
                    {studentGenderData.map((item, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-sm font-medium text-gray-700">{item.label}</span>
                        <span className="text-lg font-bold text-brand ml-auto">{item.value.toLocaleString('fr-FR')}</span>
                        <span className="text-sm text-gray-500">
                          {studentGenderData.reduce((a, b) => a + b.value, 0) > 0
                            ? `${((item.value / studentGenderData.reduce((a, b) => a + b.value, 0)) * 100).toFixed(0)}%`
                            : '0%'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>

        </div>

        {/* Right Column - Absences & Grades Charts */}
        <div className="space-y-6">

          {/* Absences Chart */}
          <Card>
            <CardHeader title="Absences par mois" />
            <CardBody className="p-0">
              <div className="p-6 h-72">
                <BarChart data={absencesByMonthData} height={260} color="#FF414B" />
              </div>
            </CardBody>
          </Card>

          {/* Grades Average Chart */}
          <Card>
            <CardHeader title="Moyenne des notes par mois" />
            <CardBody className="p-0">
              <div className="p-6 h-72">
                <LineChart data={gradesByMonthData} height={260} color="#4BD670" />
              </div>
            </CardBody>
          </Card>

        </div>

      </div>
    </div>
  );
}