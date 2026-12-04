import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import Icon from '../icons/Icon';

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bg p-6">
      <Card className="w-full max-w-md text-center" padded>
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-danger/10">
          <Icon name="alertCircle" size={48} className="text-danger" />
        </div>
        <h1 className="text-3xl font-bold text-brand mb-2">Page introuvable</h1>
        <p className="text-gray-500 mb-6">Cette page n'existe pas ou a été déplacée. Veuillez vérifier l'URL ou retourner à l'accueil.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button variant="primary" leftIcon="home" onClick={() => window.history.back()}>
            Page précédente
          </Button>
          <Link to="/">
            <Button variant="outline" leftIcon="home">
              Accueil
            </Button>
          </Link>
        </div>
      </Card>
    </main>
  );
}