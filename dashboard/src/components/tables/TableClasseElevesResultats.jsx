import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getClassesAPI } from "../../redux/actions/classe.actions";
import { useNavigate } from "react-router-dom";

export default function TableClasseElevesResultats() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const storedToken = localStorage.getItem("token");

  const { classes = [], loading, error } = useSelector((state) => state.classe);

  useEffect(() => {
    if (storedToken) {
      dispatch(getClassesAPI(storedToken)).catch((error) => console.error("Chargement des classes :", error.message));
    }
  }, [dispatch, storedToken]);

  if (loading) return <div className="state-neutral p-4 text-center" role="status">Chargement...</div>;
  if (error) return <div className="state-error p-4 text-center" role="alert">Erreur : {error}</div>;
  if (classes.length === 0) return <div className="state-neutral p-4 text-center">Aucune classe trouvée.</div>;

  return (
    <div className="space-y-10">
      {classes.map((classe) => (
        <div key={classe._id} className="surface-card p-4">
          <h2 className="text-xl font-semibold mb-2">{classe.nom}</h2>

          {classe.enfants && classe.enfants.length > 0 ? (
            <table className="min-w-full border border-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3 text-left">Nom complet</th>
                  <th className="p-3 text-left">Date de naissance</th>
                  <th className="p-3 text-left">Action</th>
                </tr>
              </thead>
              <tbody>
                {classe.enfants.map((eleve) => (
                  <tr key={eleve._id}>
                    <td className="p-3">{eleve.nomComplet}</td>
                    <td className="p-3">
                      {new Date(eleve.dateNaissance).toLocaleDateString()}
                    </td>
                    <td className="p-3">
                      <button
                        className="button-primary px-3 py-2 text-sm"
                        onClick={() =>
                          navigate(`/resultats/eleve/${eleve._id}/${classe._id}`)
                        }
                      >
                        Voir resultats
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="italic text-gray-500">Aucun élève dans cette classe.</p>
          )}
        </div>
      ))}
    </div>
  );
}
