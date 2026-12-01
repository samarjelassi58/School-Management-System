import React, { useState, useEffect, useLayoutEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginAction } from '../../redux/actions/auth.actions';

export default function SignInForm() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isAuthenticated, user, loading, error } = useSelector((state) => state.auth); 

  const [login, setLogin] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [isReady, setIsReady] = useState(false); 
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    if (!login || !motDePasse) return; 
    console.log("debut")
    dispatch(loginAction({ login, motDePasse }));
  };

  useLayoutEffect(() => {
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (isReady && isAuthenticated && user) {
      if (user.role === "admin") {
        navigate('/');
      }
    }
  }, [isReady, isAuthenticated, user, navigate]);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="w-full max-w-md">
      <div className="mb-12 flex items-center gap-3">
        <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e2f4eb] text-xl font-bold text-[#216b58]">M</span>
        <span className="text-lg font-bold tracking-tight text-[#233d39]">Mon Lycée</span>
      </div>
      <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-[#216b58]">Espace administrateur</p>
      <h1 className="text-3xl font-bold tracking-tight text-[#233d39] sm:text-4xl">Bonjour et bienvenue !</h1>
      <p className="mb-8 mt-3 leading-relaxed text-[#526a64]">Connectez-vous pour retrouver votre espace scolaire.</p>

      {error && (
        <div className="state-error mb-5 p-4">
          {error.message || "Erreur de connexion"}
        </div>
      )}

      <form className="space-y-5" onSubmit={handleLogin}>
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#233d39]">
            Login <span className="text-red-500">*</span>
          </label>
          <input
            value={login}
            onChange={(e) => setLogin(e.target.value)}
            type="text"
            placeholder="Entrez votre Login"
            className="field-control px-4 py-3"
            required
            autoFocus
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-[#233d39]">
            Mot de passe <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              type={showPassword ? "text" : "password"}
              placeholder="Entrez votre mot de passe"
              className="field-control px-4 py-3 pr-20"
              required
            />
            <button
              type="button"
              onClick={togglePasswordVisibility}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#216b58]"
              aria-label={showPassword ? "Cacher le mot de passe" : "Afficher le mot de passe"}
            >
              {showPassword ? 'Masquer' : 'Afficher'}
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="button-primary w-full px-4 py-3.5"
          disabled={loading || !login || !motDePasse}
        >
          {loading ? 'Connexion en cours...' : 'Se connecter'}
        </button>
      </form>
    </div>
  );
}