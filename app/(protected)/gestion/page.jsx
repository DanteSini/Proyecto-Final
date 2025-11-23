"use client";
import { useState, useMemo, useEffect } from 'react';
import { usePatients } from '../../../context/PatientsContext';
import Link from 'next/link';
import { supabase } from "@/lib/supabase";

export default function GestionPage() {
  const { patients, removePatient, loading } = usePatients();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('todos');
  const [page, setPage] = useState(1);

  // ⭐ HISTORIAL CLÍNICO
  const [showHistory, setShowHistory] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyData, setHistoryData] = useState({
    patient: null,
    diagnoses: [],
    treatments: [],
  });

  const pageSize = 10;

  const filteredPatients = useMemo(() => {
    return patients.filter(patient => {
      const matchesSearch = searchTerm === '' || 
        patient.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.email.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = filterStatus === 'todos' || patient.estado === filterStatus;
      
      return matchesSearch && matchesStatus;
    });
  }, [patients, searchTerm, filterStatus]);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, filterStatus]);

  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const currentPagePatients = filteredPatients.slice(startIndex, endIndex);

  const handleDelete = async (patientId) => {
    if (confirm('¿Estás seguro de eliminar este paciente?')) {
      try {
        await removePatient(patientId);
      } catch (error) {
        alert('Error al eliminar paciente: ' + error.message);
      }
    }
  };

  // ⭐ CARGAR HISTORIAL CLÍNICO
  const openHistory = async (patient) => {
    setShowHistory(true);
    setHistoryLoading(true);

    const { data: diagnoses } = await supabase
      .from("diagnoses")
      .select("*")
      .eq("patient_id", patient.id)
      .order("diagnosed_at", { ascending: false });

    const { data: treatments } = await supabase
      .from("treatments")
      .select("*")
      .eq("patient_id", patient.id)
      .order("created_at", { ascending: false });

    setHistoryData({
      patient,
      diagnoses: diagnoses || [],
      treatments: treatments || [],
    });

    setHistoryLoading(false);
  };

  const closeHistory = () => setShowHistory(false);

  // ⭐ ELIMINAR TRATAMIENTO
  const handleDeleteTreatment = async (treatmentId) => {
    const ok = confirm("¿Eliminar este tratamiento definitivamente?");
    if (!ok) return;

    const { error } = await supabase
      .from("treatments")
      .delete()
      .eq("id", treatmentId);

    if (error) {
      alert("Error al eliminar el tratamiento.");
      console.error(error);
      return;
    }

    // Actualiza el modal sin recargar
    setHistoryData(prev => ({
      ...prev,
      treatments: prev.treatments.filter(t => t.id !== treatmentId)
    }));
  };

  // ⭐ ELIMINAR DIAGNÓSTICO
  const handleDeleteDiagnosis = async (diagnosisId) => {
    const ok = confirm("¿Eliminar este diagnóstico definitivamente?");
    if (!ok) return;

    const { error } = await supabase
      .from("diagnoses")
      .delete()
      .eq("id", diagnosisId);

    if (error) {
      alert("Error al eliminar el diagnóstico.");
      console.error(error);
      return;
    }

    // Actualiza la lista de diagnósticos en el modal
    setHistoryData(prev => ({
      ...prev,
      diagnoses: prev.diagnoses.filter(dx => dx.id !== diagnosisId)
    }));
  };

  if (loading) {
    return (
      <div className="view-container">
        <div className="list-header">
          <h2>Gestión de Pacientes</h2>
        </div>
        <p style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>Cargando pacientes...</p>
      </div>
    );
  }

  return (
    <div className="view-container">
      <div className="list-header">
        <h2>Gestión de Pacientes</h2>
        <Link href="/formulario" className="btn primary">Agregar Paciente</Link>
      </div>

      {/* Barra de búsqueda + filtros */}
      <div style={{ 
        marginBottom: '24px', 
        display: 'flex', 
        gap: '16px', 
        flexWrap: 'wrap',
        background: 'rgba(255, 255, 255, 0.95)',
        padding: '20px 24px',
        borderRadius: '16px',
        border: '2px solid rgba(59, 130, 246, 0.1)',
        boxShadow: '0 4px 16px rgba(31, 38, 135, 0.08)'
      }}>
        {/* ... TU BARRA DE BÚSQUEDA ... */}
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>F. Nacimiento</th>
            <th>Email</th>
            <th>Teléfono</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>

        <tbody>
          {currentPagePatients.map((p) => (
            <tr key={p.id}>
              <td>{p.nombre}</td>
              <td>{p.fecha_nacimiento}</td>
              <td>{p.email}</td>
              <td>{p.telefono}</td>
              <td>
                <span className={`status-badge status-${p.estado}`}>
                  {p.estado}
                </span>
              </td>

              <td style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                <Link href={`/formulario?id=${p.id}`} className="btn small">Editar</Link>

                <button className="btn small danger" onClick={() => handleDelete(p.id)}>
                  Eliminar
                </button>

                <button
                  className="btn small info"
                  style={{ background: "#6366f1", color: "white" }}
                  onClick={() => openHistory(p)}
                >
                  Historial
                </button>
              </td>

            </tr>
          ))}
        </tbody>
      </table>

      {/* === ⭐ MODAL CON HISTORIAL CLÍNICO === */}
      {showHistory && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.45)",
            backdropFilter: "blur(6px)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
            zIndex: 9999
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "700px",
              maxHeight: "90vh",
              overflowY: "auto",
              background: "white",
              borderRadius: "20px",
              padding: "30px",
              boxShadow: "0 10px 40px rgba(0,0,0,0.2)",
              animation: "fadeIn 0.2s ease"
            }}
          >
            <h2 style={{ fontSize: "24px", fontWeight: "700", marginBottom: "10px" }}>
              Historial clínico
            </h2>

            <p style={{ color: "#475569", marginBottom: "20px" }}>
              Paciente: <strong>{historyData.patient?.nombre}</strong>
            </p>

            {historyLoading ? (
              <p>Cargando historial...</p>
            ) : (
              <>
                {/* === DIAGNÓSTICOS === */}
                <h3 style={{ fontSize: "18px", marginTop: "10px" }}>Diagnósticos</h3>
                {historyData.diagnoses.length === 0 ? (
                  <p style={{ color: "#64748b" }}>Sin diagnósticos registrados.</p>
                ) : (
                  historyData.diagnoses.map((dx) => (
                    <div
                      key={dx.id}
                      style={{
                        border: "1px solid #e2e8f0",
                        borderRadius: "12px",
                        padding: "12px",
                        marginTop: "10px"
                      }}
                    >
                      <strong>{dx.title}</strong>
                      <p>{dx.description}</p>
                      <small style={{ color: "#64748b", display: "block", marginBottom: 8 }}>
                        CIE-10: {dx.icd10_code} — {dx.status}
                      </small>

                      {/* ⭐ BOTÓN ELIMINAR DIAGNÓSTICO */}
                      <button
                        onClick={() => handleDeleteDiagnosis(dx.id)}
                        style={{
                          marginTop: 4,
                          padding: "6px 10px",
                          borderRadius: 8,
                          border: "none",
                          background: "#f97316", // naranja para diferenciar de tratamiento si quieres
                          color: "white",
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer"
                        }}
                      >
                        Eliminar diagnóstico
                      </button>
                    </div>
                  ))
                )}

                {/* === TRATAMIENTOS === */}
                <h3 style={{ fontSize: "18px", marginTop: "20px" }}>Tratamientos</h3>
                {historyData.treatments.length === 0 ? (
                  <p style={{ color: "#64748b" }}>Sin tratamientos registrados.</p>
                ) : (
                  historyData.treatments.map((t) => (
                    <div
                      key={t.id}
                      style={{
                        border: "1px solid #e2e8f0",
                        borderRadius: "12px",
                        padding: "12px",
                        marginTop: "10px"
                      }}
                    >
                      <strong>{t.name}</strong>
                      {t.dosage && <p>Dosis: {t.dosage}</p>}
                      {t.frequency && <p>Frecuencia: {t.frequency}</p>}
                      {t.notes && <p>Notas: {t.notes}</p>}
                      <small style={{ color: "#64748b", display: "block", marginBottom: 8 }}>
                        Estado: {t.status}
                      </small>

                      {/* ⭐ BOTÓN ELIMINAR TRATAMIENTO */}
                      <button
                        onClick={() => handleDeleteTreatment(t.id)}
                        style={{
                          marginTop: 4,
                          padding: "6px 10px",
                          borderRadius: 8,
                          border: "none",
                          background: "#ef4444",
                          color: "white",
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer"
                        }}
                      >
                        Eliminar tratamiento
                      </button>
                    </div>
                  ))
                )}
              </>
            )}

            <button
              className="btn"
              onClick={closeHistory}
              style={{
                marginTop: "20px",
                background: "#1e293b",
                color: "white",
                padding: "10px 20px",
                borderRadius: "10px"
              }}
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
