"use client";

import { AuthProvider } from '../context/AuthContext';
import { PatientsProvider } from '../context/PatientsContext';
import { DoctorsProvider } from '../context/DoctorsContext';

// ⭐ Añadidos nuevos
import { DiagnosisTemplatesProvider } from "../context/DiagnosisTemplatesContext";
import { DiagnosesProvider } from "../context/DiagnosesContext";
import { TreatmentTemplatesProvider } from "../context/TreatmentTemplatesContext";

export default function Providers({ children }) {
  return (
    <AuthProvider>
      <PatientsProvider>
        <DoctorsProvider>

          {/* ⭐ Plantillas de diagnósticos */}
          <DiagnosisTemplatesProvider>

            {/* ⭐ Diagnósticos reales */}
            <DiagnosesProvider>

              {/* ⭐ Plantillas de tratamientos */}
              <TreatmentTemplatesProvider>

                {children}

              </TreatmentTemplatesProvider>
            </DiagnosesProvider>
          </DiagnosisTemplatesProvider>

        </DoctorsProvider>
      </PatientsProvider>
    </AuthProvider>
  );
}
