import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loginAction } from '../../redux/actions/auth.actions';
import { Input } from '../ui/FormFields';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import Icon from '\.\./\.\./icons/Icon';

export default function SignInForm() {
  const dispatch = useDispatch();
  const { loading, error, warning } = useSelector((state) => state.auth);

  const [login, setLogin] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    if (!login || !motDePasse) return;
    dispatch(loginAction({ login, motDePasse }));
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <Card className="w-full max-w-md mx-auto" padded={true}>
      <div className="text-center mb-8">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary">
          <Icon name="home" size={28} className="text-white" />
        </div>
        <h1 className="text-2xl font-bold text-brand">Bienvenue</h1>
        <p className="mt-2 text-gray-500">Connectez-vous pour accéder à votre espace Mon Lycée</p>
      </div>

      {(error || warning) && (
        <div className="mb-6 p-4 rounded-lg bg-danger-light text-danger text-sm" role="alert">
          {error || warning}
        </div>
      )}

      <form className="space-y-5" onSubmit={handleLogin}>
        <Input
          label="Identifiant"
          value={login}
          onChange={(e) => setLogin(e.target.value)}
          type="text"
          autoComplete="username"
          placeholder="Entrez votre identifiant"
          required
          autoFocus
        />

        <Input
          label="Mot de passe"
          value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="Entrez votre mot de passe"
          required
          rightElement={
            <button
              type="button"
              onClick={togglePasswordVisibility}
              className="text-sm font-medium text-primary hover:underline"
              aria-label={showPassword ? 'Cacher le mot de passe' : 'Afficher le mot de passe'}
            >
              {showPassword ? 'Masquer' : 'Afficher'}
            </button>
          }
        />

        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={loading}
          disabled={loading || !login || !motDePasse}
        >
          {loading ? 'Connexion en cours...' : 'Se connecter'}
        </Button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-sm text-gray-500">
          Identifiants de test :
        </p>
        <div className="mt-2 space-y-1 text-xs text-gray-400 font-mono">
          <p>Admin : demo.admin / DemoAdmin123!</p>
          <p>Parent : demo.parent / DemoParent123!</p>
          <p>Élève : demo.student / DemoStudent123!</p>
        </div>
      </div>
    </Card>
  );
}
