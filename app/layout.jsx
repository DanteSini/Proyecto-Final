import "./globals.css";

import { AuthProvider } from "../context/AuthContext";
import { AdminProvider } from "../context/AdminContext";
import { DoctorsProvider } from "../context/DoctorsContext";
import { TreatmentsProvider } from "../context/TreatmentsContext";
import { DiagnosisTemplatesProvider } from "../context/DiagnosisTemplatesContext";
import { PatientsProvider } from "../context/PatientsContext";

export const metadata = {
  title: "Sistema de Diagnóstico",
  description: "Aplicación para diagnóstico médico",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <AuthProvider>
          <AdminProvider>
            <DoctorsProvider>
              <PatientsProvider>   {/* 👈 ESTE FALTABA */}
                <TreatmentsProvider>
                  <DiagnosisTemplatesProvider>
                    {children}
                  </DiagnosisTemplatesProvider>
                </TreatmentsProvider>
              </PatientsProvider>
            </DoctorsProvider>
          </AdminProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
