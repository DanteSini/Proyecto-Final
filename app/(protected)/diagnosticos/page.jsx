"use client";

import { useState, useEffect } from "react";
import { usePatients } from "@/context/PatientsContext";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";

export default function DiagnosticosPage() {
  const { user } = useAuth();
  const { patients, fetchPatients } = usePatients();

  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [doctorId, setDoctorId] = useState(null);

  const [symptoms, setSymptoms] = useState([]);
  const [signs, setSigns] = useState([]);

  const [diagnoses, setDiagnoses] = useState([]);

  const [loadingPatientData, setLoadingPatientData] = useState(false);
  const [savingDiagnosis, setSavingDiagnosis] = useState(false);

  // Formulario de diagnóstico final
  const [diagTitle, setDiagTitle] = useState("");
  const [diagDescription, setDiagDescription] = useState("");
  const [diagICD10, setDiagICD10] = useState("");
  const [diagStatus, setDiagStatus] = useState("provisional");

  // Mensaje corto de sugerencia / score
  const [suggestionInfo, setSuggestionInfo] = useState("");

  // Cargar pacientes
  useEffect(() => {
    if (fetchPatients) fetchPatients();
  }, [fetchPatients]);

  // Obtener doctorId
  useEffect(() => {
    const loadDoctorId = async () => {
      if (!user?.id) {
        setDoctorId(null);
        return;
      }
      const { data, error } = await supabase
        .from("doctors")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) {
        console.warn("Error cargando doctor_id:", error.message);
        setDoctorId(null);
        return;
      }
      setDoctorId(data?.id ?? null);
    };
    loadDoctorId();
  }, [user]);

  // Cargar síntomas, signos y diagnósticos cuando cambie el paciente
  useEffect(() => {
    const loadData = async () => {
      if (!selectedPatientId || !user?.id) {
        setSymptoms([]);
        setSigns([]);
        setDiagnoses([]);
        setSuggestionInfo("");
        setDiagTitle("");
        setDiagDescription("");
        setDiagICD10("");
        setDiagStatus("provisional");
        return;
      }

      setLoadingPatientData(true);
      try {
        // Síntomas
        const { data: symData, error: symErr } = await supabase
          .from("symptoms")
          .select("id, symptom, notes")
          .eq("patient_id", selectedPatientId)
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (symErr) throw symErr;

        setSymptoms(
          (symData ?? []).map((row) => ({
            id: row.id,
            desc: row.symptom,
            notes: row.notes || "",
          }))
        );

        // Signos
        const { data: signData, error: signErr } = await supabase
          .from("signs")
          .select("id, sign, value, notes")
          .eq("patient_id", selectedPatientId)
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (signErr) throw signErr;

        setSigns(
          (signData ?? []).map((row) => ({
            id: row.id,
            desc: row.sign,
            value: row.value || "",
            notes: row.notes || "",
          }))
        );

        // Diagnósticos previos
        const { data: diagData, error: diagErr } = await supabase
          .from("diagnoses")
          .select("id, title, description, icd10_code, status, diagnosed_at")
          .eq("patient_id", selectedPatientId)
          .eq("user_id", user.id)
          .order("diagnosed_at", { ascending: false });

        if (diagErr) throw diagErr;

        setDiagnoses(diagData ?? []);
      } catch (e) {
        console.error("Error cargando datos del paciente para diagnósticos:", e);
      } finally {
        setLoadingPatientData(false);
      }
    };

    loadData();
  }, [selectedPatientId, user]);

  const selectedPatient =
    patients.find((p) => p.id === selectedPatientId) || null;

  // === Normalización de texto (quita acentos, minúsculas) ===
  const normalizeText = (str) =>
    (str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();

  // === Generar diagnóstico sugerido (motor de inferencia) ===
// === Generar diagnóstico sugerido (motor de inferencia) ===
const handleGenerateDiagnosis = async () => {
  if (!selectedPatientId) {
    alert("Selecciona un paciente primero.");
    return;
  }

  if (!symptoms.length && !signs.length) {
    alert("No hay signos ni síntomas registrados para este paciente.");
    return;
  }

  try {
    // 1) Plantillas globales + del doctor (si las hubiera)
    const { data: templates, error } = await supabase
      .from("diagnosis_templates")
      .select("*");

    if (error) throw error;

    if (!templates || !templates.length) {
      setSuggestionInfo("No hay plantillas de diagnóstico configuradas.");
      return;
    }

    // 2) Texto normalizado de síntomas y signos del paciente
    const sintomasPaciente = symptoms.map((s) => normalizeText(s.desc));
    const signosPaciente = signs.map((s) => normalizeText(s.desc));

    // 3) Scoring avanzado pero ligero (60% síntomas, 40% signos)
    const candidates = templates
      .map((tpl) => {
        const tplSymptoms = Array.isArray(tpl.symptoms) ? tpl.symptoms : [];
        const tplSigns = Array.isArray(tpl.signs) ? tpl.signs : [];

        const normSymTpl = tplSymptoms.map((x) => normalizeText(x));
        const normSignTpl = tplSigns.map((x) => normalizeText(x));

        const matchedSymptoms = normSymTpl.filter((kw) =>
          sintomasPaciente.some((s) => s.includes(kw) || kw.includes(s))
        );

        const matchedSigns = normSignTpl.filter((kw) =>
          signosPaciente.some((g) => g.includes(kw) || kw.includes(g))
        );

        const totalSym = normSymTpl.length || 1;
        const totalSign = normSignTpl.length || 1;

        const symRatio = matchedSymptoms.length / totalSym;
        const signRatio = matchedSigns.length / totalSign;

        const score = symRatio * 0.6 + signRatio * 0.4; // 0–1

        return {
          tpl,
          score,
          matchedSymptoms,
          matchedSigns,
        };
      })
      .filter((c) => c.score > 0)
      .sort((a, b) => b.score - a.score);

    if (!candidates.length) {
      const sintomasTxt =
        sintomasPaciente.filter(Boolean).join(", ") || "N/A";
      const signosTxt =
        signosPaciente.filter(Boolean).join(", ") || "N/A";

      setSuggestionInfo(
        "No se encontró un diagnóstico coincidente. Requiere valoración clínica completa."
      );

      setDiagDescription(
        `Diagnóstico provisional basado en signos y síntomas.\n\n` +
          `Síntomas: ${sintomasTxt}.\n` +
          `Signos: ${signosTxt}.`
      );
      return;
    }

    const best = candidates[0];
    const { tpl, score, matchedSymptoms, matchedSigns } = best;

    const pct = Math.round(score * 100);

    // Llenamos formulario
    setDiagTitle(tpl.title || "");
    setDiagICD10(tpl.icd10_code || "");

    const sintomasCoinciden =
      (matchedSymptoms || []).join(", ") || "N/A";
    const signosCoinciden =
      (matchedSigns || []).join(", ") || "N/A";

    const baseDesc = tpl.description || "";

    setDiagDescription(
      `Diagnóstico sugerido: ${tpl.title} (ICD-10: ${
        tpl.icd10_code || "N/A"
      }).\n\n` +
        `Coincidencias de síntomas: ${sintomasCoinciden}.\n` +
        `Coincidencias de signos: ${signosCoinciden}.\n` +
        `Confianza aproximada: ${pct}%.\n\n` +
        `${baseDesc}`
    );

    setDiagStatus("provisional");

    setSuggestionInfo(
      `Mejor coincidencia: ${tpl.title} (ICD-10: ${
        tpl.icd10_code || "N/A"
      }) — confianza aproximada: ${pct}%.`
    );
  } catch (e) {
    console.error("Error generando diagnóstico sugerido:", e);
    setSuggestionInfo(
      "Ocurrió un error al generar el diagnóstico sugerido."
    );
  }
};


  // === Guardar diagnóstico final en diagnoses ===
  const handleSaveDiagnosis = async (e) => {
    e.preventDefault();

    if (!selectedPatientId) {
      alert("Selecciona un paciente antes de guardar.");
      return;
    }
    if (!user?.id) {
      alert("No hay usuario autenticado.");
      return;
    }
    if (!diagTitle.trim()) {
      alert("El título del diagnóstico es obligatorio.");
      return;
    }

    setSavingDiagnosis(true);
    try {
      const { error } = await supabase.from("diagnoses").insert({
        user_id: user.id,
        patient_id: selectedPatientId,
        doctor_id: doctorId || null,
        title: diagTitle.trim(),
        description: diagDescription.trim() || null,
        icd10_code: diagICD10.trim() || null,
        status: diagStatus, // 'provisional', 'confirmado', etc.
      });

      if (error) throw error;

      alert("Diagnóstico guardado correctamente.");

      // Recargar lista de diagnósticos
      const { data: diagData, error: diagErr } = await supabase
        .from("diagnoses")
        .select("id, title, description, icd10_code, status, diagnosed_at")
        .eq("patient_id", selectedPatientId)
        .eq("user_id", user.id)
        .order("diagnosed_at", { ascending: false });

      if (!diagErr) setDiagnoses(diagData ?? []);

      // Opcional: limpiar formulario o dejarlo
      // Aquí lo dejo para que el médico pueda ajustar si quiere.
    } catch (e) {
      console.error("Error guardando diagnóstico:", e);
      alert("No se pudo guardar el diagnóstico.");
    } finally {
      setSavingDiagnosis(false);
    }
  };

  return (
    <div className="view-container" style={{ padding: "12px 16px" }}>
      <div
        style={{
          background: "rgba(255,255,255,0.97)",
          borderRadius: 18,
          border: "2px solid rgba(148,163,184,0.30)",
          boxShadow: "0 18px 45px rgba(15,23,42,0.28)",
          padding: "24px 24px 28px",
          maxWidth: 1100,
          margin: "0 auto",
        }}
      >
        {/* CABECERA SUPERIOR: TÍTULO + BOTÓN DE PLANTILLAS */}
<div
  style={{
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    marginTop: -4,
  }}
>
  <h2
    style={{
      fontSize: 26,
      fontWeight: 700,
      color: "#0f172a",
      margin: 0,
    }}
  >
    Diagnósticos
  </h2>

  <a
    href="/diagnosticos/plantillas"
    style={{
      padding: "10px 20px",
      borderRadius: 999,
      background: "#6366f1",
      color: "white",
      fontWeight: 600,
      fontSize: 14,
      boxShadow: "0 10px 20px rgba(99,102,241,0.35)",
      textDecoration: "none",
      transition: "0.25s",
    }}
    onMouseOver={(e) => (e.target.style.background = "#4f46e5")}
    onMouseOut={(e) => (e.target.style.background = "#6366f1")}
  >
    Administrar plantillas
  </a>
</div>

        
        {/* CABECERA: SELECCIONAR PACIENTE */}
        <div
          style={{
            marginBottom: "16px",
            padding: "14px 16px",
            borderRadius: "14px",
            border: "1px solid rgba(148,163,184,0.35)",
            background: "rgba(248,250,252,0.9)",
          }}
        >
          <label
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: "#0f172a",
              marginBottom: 6,
              display: "block",
            }}
          >
            Seleccionar paciente
          </label>

          <select
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: 12,
              border: "2px solid rgba(203,213,225,0.9)",
              fontSize: 14,
              background: "white",
              outline: "none",
              cursor: "pointer",
            }}
          >
            <option value="">-- Selecciona un paciente --</option>
            {patients.map((p) => {
              const nombre = p.nombre || p.name || "";
              const apellido = p.apellido || p.lastname || "";
              return (
                <option key={p.id} value={p.id}>
                  {nombre} {apellido}
                </option>
              );
            })}
          </select>

          {!selectedPatient && (
            <p
              style={{
                marginTop: 6,
                color: "#ef4444",
                fontSize: 13,
              }}
            >
              Debes seleccionar un paciente para registrar diagnósticos.
            </p>
          )}

          {selectedPatient && (
            <p
              style={{
                marginTop: 6,
                color: "#64748b",
                fontSize: 13,
              }}
            >
              Registrando diagnóstico para:{" "}
              <strong>
                {selectedPatient.nombre || selectedPatient.name}{" "}
                {selectedPatient.apellido || selectedPatient.lastname}
              </strong>
            </p>
          )}

          {loadingPatientData && (
            <p
              style={{
                marginTop: 4,
                color: "#64748b",
                fontSize: 12,
              }}
            >
              Cargando signos, síntomas y diagnósticos del paciente…
            </p>
          )}
        </div>

        {/* GRID PRINCIPAL: RESUMEN CLÍNICO + LISTA DIAGNÓSTICOS */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.2fr 1fr",
            gap: 20,
            marginBottom: 24,
          }}
        >
          {/* IZQUIERDA: RESUMEN CLÍNICO + BOTÓN MOTOR */}
          <div
            style={{
              borderRadius: 16,
              border: "1px solid #cbd5e1",
              background: "white",
              padding: 16,
              boxShadow: "0 6px 16px rgba(15,23,42,0.12)",
            }}
          >
            <h3
              style={{
                marginTop: 0,
                marginBottom: 8,
                fontSize: 17,
                color: "#111827",
              }}
            >
              Resumen clínico
            </h3>

            <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 10 }}>
              Signos y síntomas actualmente registrados para este paciente.
            </p>

            <div style={{ marginBottom: 10 }}>
              <p style={sectionTitleStyle}>Síntomas</p>
              {symptoms.length === 0 ? (
                <p style={mutedTextStyle}>Sin síntomas registrados.</p>
              ) : (
                <ul
                  style={{
                    paddingLeft: 18,
                    margin: 0,
                    color: "#111827",
                    fontSize: 14,
                  }}
                >
                  {symptoms.map((s) => (
                    <li key={s.id}>
                      <strong>{s.desc}</strong>
                      {s.notes && (
                        <span style={{ color: "#6b7280" }}>
                          {" "}
                          — {s.notes}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <p style={sectionTitleStyle}>Signos</p>
              {signs.length === 0 ? (
                <p style={mutedTextStyle}>Sin signos registrados.</p>
              ) : (
                <ul
                  style={{
                    paddingLeft: 18,
                    margin: 0,
                    color: "#111827",
                    fontSize: 14,
                  }}
                >
                  {signs.map((g) => (
                    <li key={g.id}>
                      <strong>{g.desc}</strong>
                      {g.value && (
                        <span style={{ color: "#4b5563" }}>
                          {" "}
                          ({g.value})
                        </span>
                      )}
                      {g.notes && (
                        <span style={{ color: "#6b7280" }}>
                          {" "}
                          — {g.notes}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button
              type="button"
              onClick={handleGenerateDiagnosis}
              disabled={!selectedPatientId}
              style={{
                width: "100%",
                marginTop: 14,
                padding: "10px 16px",
                borderRadius: "999px",
                background: "#e5e7eb",
                color: "#374151",
                border: "none",
                fontWeight: 600,
                cursor: selectedPatientId ? "pointer" : "not-allowed",
              }}
            >
              Generar diagnóstico sugerido
            </button>

            {suggestionInfo && (
              <div
                style={{
                  marginTop: 10,
                  padding: "8px 10px",
                  borderRadius: 10,
                  background: "#dbeafe",
                  color: "#1d4ed8",
                  fontSize: 13,
                }}
              >
                {suggestionInfo}
              </div>
            )}
          </div>

          {/* DERECHA: LISTA DE DIAGNÓSTICOS PREVIOS */}
          <div
            style={{
              borderRadius: 16,
              border: "1px solid #cbd5e1",
              background: "white",
              padding: 16,
              boxShadow: "0 6px 16px rgba(15,23,42,0.12)",
            }}
          >
            <h3
              style={{
                marginTop: 0,
                marginBottom: 8,
                fontSize: 17,
                color: "#111827",
              }}
            >
              Diagnósticos previos
            </h3>

            {diagnoses.length === 0 ? (
              <p style={mutedTextStyle}>Sin diagnósticos registrados.</p>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  maxHeight: 260,
                  overflowY: "auto",
                }}
              >
                {diagnoses.map((d) => (
                  <div
                    key={d.id}
                    style={{
                      padding: "8px 10px",
                      borderRadius: 10,
                      border: "1px solid #e5e7eb",
                      background: "#f9fafb",
                      fontSize: 13,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: 4,
                      }}
                    >
                      <strong style={{ color: "#111827" }}>
                        {d.title}
                      </strong>
                      <span
                        style={{
                          padding: "2px 10px",
                          borderRadius: 999,
                          fontSize: 11,
                          background:
                            d.status === "confirmado"
                              ? "#dcfce7"
                              : "#e0f2fe",
                          color:
                            d.status === "confirmado"
                              ? "#15803d"
                              : "#0369a1",
                          fontWeight: 600,
                        }}
                      >
                        {d.status}
                      </span>
                    </div>
                    {d.icd10_code && (
                      <div
                        style={{
                          fontSize: 12,
                          color: "#4b5563",
                          marginBottom: 2,
                        }}
                      >
                        CIE-10: {d.icd10_code}
                      </div>
                    )}
                    {d.description && (
                      <div
                        style={{
                          fontSize: 12,
                          color: "#6b7280",
                          whiteSpace: "pre-line",
                        }}
                      >
                        {d.description}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* FORMULARIO DE DIAGNÓSTICO FINAL */}
        <div
          style={{
            borderRadius: 16,
            border: "1px solid #cbd5e1",
            background: "white",
            padding: 18,
            boxShadow: "0 10px 24px rgba(15,23,42,0.18)",
          }}
        >
          <h3
            style={{
              marginTop: 0,
              marginBottom: 12,
              fontSize: 18,
              color: "#0f172a",
            }}
          >
            Registrar diagnóstico final
          </h3>

          <form onSubmit={handleSaveDiagnosis}>
            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>Título del diagnóstico *</label>
              <input
                type="text"
                value={diagTitle}
                onChange={(e) => setDiagTitle(e.target.value)}
                style={inputStyle}
                required
              />
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>Descripción / Comentarios</label>
              <textarea
                value={diagDescription}
                onChange={(e) => setDiagDescription(e.target.value)}
                style={{ ...inputStyle, height: 120, resize: "vertical" }}
              />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 16,
                marginBottom: 12,
              }}
            >
              <div>
                <label style={labelStyle}>Código CIE-10</label>
                <input
                  type="text"
                  value={diagICD10}
                  onChange={(e) => setDiagICD10(e.target.value)}
                  placeholder="Ej. J00, A08..."
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Estado</label>
                <select
                  value={diagStatus}
                  onChange={(e) => setDiagStatus(e.target.value)}
                  style={{
                    ...inputStyle,
                    background: "white",
                    cursor: "pointer",
                  }}
                >
                  <option value="provisional">Provisional</option>
                  <option value="confirmado">Confirmado</option>
                  <option value="descartado">Descartado</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingDiagnosis || !selectedPatientId}
              style={{
                width: "100%",
                padding: "12px 18px",
                borderRadius: 999,
                border: "none",
                background: "#10b981",
                color: "white",
                fontSize: 15,
                fontWeight: 600,
                cursor:
                  savingDiagnosis || !selectedPatientId
                    ? "not-allowed"
                    : "pointer",
                boxShadow: "0 12px 28px rgba(16,185,129,0.4)",
              }}
            >
              {savingDiagnosis ? "Guardando..." : "Guardar diagnóstico"}
            </button>
          </form>
          
        </div>
      </div>
    </div>
  );
}
/* === estilos reutilizables (inline) === */

const labelStyle = {
  display: "block",
  fontSize: 13,
  fontWeight: 600,
  marginBottom: 4,
  color: "#4b5563",
};

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: 12,
  border: "2px solid rgba(203,213,225,0.9)",
  fontSize: 14,
  outline: "none",
  background: "white",
};

const sectionTitleStyle = {
  fontSize: 13,
  fontWeight: 600,
  marginBottom: 4,
  color: "#111827",
};

const mutedTextStyle = {
  fontSize: 13,
  color: "#9ca3af",
};
