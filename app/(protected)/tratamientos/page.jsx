"use client";

import { useState, useEffect } from "react";
import { usePatients } from "@/context/PatientsContext";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";

export default function TratamientosPage() {
  // Auth (para user_id y doctor_id)
  const { user } = useAuth();

  // Pacientes desde el contexto
  const { patients, fetchPatients } = usePatients();
  const [selectedPatientId, setSelectedPatientId] = useState("");

  // ID del doctor (fila en doctors)
  const [doctorId, setDoctorId] = useState(null);

  // FORM STATES
  const [symptomDesc, setSymptomDesc] = useState("");
  const [symptomNotes, setSymptomNotes] = useState("");
  const [signDesc, setSignDesc] = useState("");
  const [signValue, setSignValue] = useState("");
  const [signNotes, setSignNotes] = useState("");

  const [symptoms, setSymptoms] = useState([]);
  const [signs, setSigns] = useState([]);
  const [suggestion, setSuggestion] = useState("");

  // Mini plantilla de tratamiento final
  const [treatName, setTreatName] = useState("");
  const [treatDosage, setTreatDosage] = useState("");
  const [treatFrequency, setTreatFrequency] = useState("");
  const [treatNotes, setTreatNotes] = useState("");

  const [loadingPatientData, setLoadingPatientData] = useState(false);

  // Cargar pacientes al entrar
  useEffect(() => {
    if (fetchPatients) fetchPatients();
  }, [fetchPatients]);

  // Obtener doctorId desde tabla doctors usando user.id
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

  // Cargar síntomas y signos del paciente seleccionado desde Supabase
  useEffect(() => {
    const loadPatientData = async () => {
      if (!selectedPatientId || !user?.id) {
        setSymptoms([]);
        setSigns([]);
        setSuggestion("");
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

        const mappedSymptoms =
          symData?.map((row) => ({
            id: row.id,
            desc: row.symptom,
            notes: row.notes || "",
          })) ?? [];

        setSymptoms(mappedSymptoms);

        // Signos
        const { data: signData, error: signErr } = await supabase
          .from("signs")
          .select("id, sign, value, notes")
          .eq("patient_id", selectedPatientId)
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (signErr) throw signErr;

        const mappedSigns =
          signData?.map((row) => ({
            id: row.id,
            desc: row.sign,
            value: row.value || "",
            notes: row.notes || "",
          })) ?? [];

        setSigns(mappedSigns);

        setSuggestion("");
      } catch (e) {
        console.error("Error cargando signos/síntomas del paciente:", e);
      } finally {
        setLoadingPatientData(false);
      }
    };

    loadPatientData();
  }, [selectedPatientId, user]);

  // Añadir síntoma (guardar en DB + estado)
  const handleAddSymptom = async () => {
    if (!selectedPatientId) {
      alert("Selecciona un paciente antes de registrar síntomas.");
      return;
    }
    if (!user?.id) {
      alert("No hay usuario autenticado.");
      return;
    }
    if (!symptomDesc.trim()) return;

    try {
      const { data, error } = await supabase
        .from("symptoms")
        .insert({
          user_id: user.id,
          patient_id: selectedPatientId,
          doctor_id: doctorId || null,
          symptom: symptomDesc.trim(),
          notes: symptomNotes.trim() || null,
          status: "active",
        })
        .select("id, symptom, notes")
        .single();

      if (error) throw error;

      setSymptoms((prev) => [
        {
          id: data.id,
          desc: data.symptom,
          notes: data.notes || "",
        },
        ...prev,
      ]);

      setSymptomDesc("");
      setSymptomNotes("");
    } catch (e) {
      console.error("Error guardando síntoma:", e);
      alert("No se pudo guardar el síntoma.");
    }
  };

  // Añadir signo (guardar en DB + estado)
  const handleAddSign = async () => {
    if (!selectedPatientId) {
      alert("Selecciona un paciente antes de registrar signos.");
      return;
    }
    if (!user?.id) {
      alert("No hay usuario autenticado.");
      return;
    }
    if (!signDesc.trim()) return;

    try {
      const { data, error } = await supabase
        .from("signs")
        .insert({
          user_id: user.id,
          patient_id: selectedPatientId,
          doctor_id: doctorId || null,
          sign: signDesc.trim(),
          value: signValue.trim() || null,
          notes: signNotes.trim() || null,
        })
        .select("id, sign, value, notes")
        .single();

      if (error) throw error;

      setSigns((prev) => [
        {
          id: data.id,
          desc: data.sign,
          value: data.value || "",
          notes: data.notes || "",
        },
        ...prev,
      ]);

      setSignDesc("");
      setSignValue("");
      setSignNotes("");
    } catch (e) {
      console.error("Error guardando signo:", e);
      alert("No se pudo guardar el signo.");
    }
  };

  const handleDeleteSymptom = async (id) => {
    try {
      const { error } = await supabase.from("symptoms").delete().eq("id", id);
      if (error) throw error;
      setSymptoms((prev) => prev.filter((s) => s.id !== id));
    } catch (e) {
      console.error("Error eliminando síntoma:", e);
      alert("No se pudo eliminar el síntoma.");
    }
  };

  const handleDeleteSign = async (id) => {
    try {
      const { error } = await supabase.from("signs").delete().eq("id", id);
      if (error) throw error;
      setSigns((prev) => prev.filter((g) => g.id !== id));
    } catch (e) {
      console.error("Error eliminando signo:", e);
      alert("No se pudo eliminar el signo.");
    }
  };

  // Generar tratamiento sugerido usando treatment_templates
  const handleGenerateSuggestion = async () => {
    if (!selectedPatientId) {
      alert("Selecciona un paciente antes de generar un tratamiento.");
      return;
    }

    if (!symptoms.length && !signs.length) {
      setSuggestion("No hay datos suficientes para sugerir un tratamiento.");
      return;
    }

    try {
      // 1) Obtener plantillas (globales + personales, según RLS)
      const { data: templates, error } = await supabase
        .from("treatment_templates")
        .select("*");

      if (error) throw error;

      if (!templates || !templates.length) {
        setSuggestion("No existen plantillas de tratamiento configuradas.");
        return;
      }

      // 2) Obtener síntomas y signos del paciente (normalizados)
      const sintomasPaciente = symptoms.map((s) =>
        (s.desc || "").toLowerCase()
      );
      const signosPaciente = signs.map((s) =>
        (s.desc || "").toLowerCase()
      );

      // 3) Buscar coincidencias por keywords
      const matches = templates
        .map((tpl) => {
          const sym_keywords = Array.isArray(tpl.symptom_keywords)
            ? tpl.symptom_keywords
            : [];

          const sign_keywords = Array.isArray(tpl.sign_keywords)
            ? tpl.sign_keywords
            : [];

          const foundSymptoms = sym_keywords.filter((kw) =>
            sintomasPaciente.some((s) =>
              s.includes((kw || "").toLowerCase())
            )
          );

          const foundSigns = sign_keywords.filter((kw) =>
            signosPaciente.some((g) =>
              g.includes((kw || "").toLowerCase())
            )
          );

          const score = foundSymptoms.length + foundSigns.length;

          return { tpl, score };
        })
        .filter((m) => m.score > 0)
        .sort((a, b) => b.score - a.score);

      // 4) Sin coincidencias → mensaje estándar (pero dejamos la mini plantilla para uso manual)
      if (!matches.length) {
        const sintomasTxt = sintomasPaciente.join(", ") || "N/A";
        const signosTxt = signosPaciente.join(", ") || "N/A";

        setSuggestion(
          "No se encontró un tratamiento basado en signos o síntomas. " +
            "Requiere valoración clínica. " +
            `Síntomas: ${sintomasTxt}. Signos: ${signosTxt}.`
        );
        // NO tocamos treatName/Dosage/etc para que el doctor pueda escribir manual
        return;
      }

      // 5) Elegir mejor tratamiento
      const best = matches[0].tpl;

      // 6) Construir mensaje final
      const tratamiento = `
Tratamiento sugerido: ${best.name}
Descripción: ${best.description || "N/A"}
Medicamento: ${best.default_dosage || "N/A"}
Frecuencia: ${best.default_frequency || "N/A"}
Notas: ${best.default_notes || "N/A"}
    `.trim();

      setSuggestion(tratamiento);

      // 7) Autorellenar mini plantilla con la sugerencia (el doctor puede editar)
      setTreatName(best.name || "");
      setTreatDosage(best.default_dosage || "");
      setTreatFrequency(best.default_frequency || "");
      setTreatNotes(best.default_notes || "");
    } catch (e) {
      console.error("Error generando sugerencia:", e);
      setSuggestion("Ocurrió un error generando el tratamiento sugerido.");
    }
  };

  // Guardar tratamiento final en tabla treatments
  const handleSaveTreatment = async () => {
    if (!selectedPatientId) {
      alert("Selecciona un paciente antes de guardar.");
      return;
    }

    if (!user?.id) {
      alert("No hay usuario autenticado.");
      return;
    }

    if (!treatName.trim()) {
      alert("El nombre del tratamiento es obligatorio.");
      return;
    }

    try {
      const { error } = await supabase.from("treatments").insert({
        user_id: user.id,
        patient_id: selectedPatientId,
        doctor_id: doctorId || null,
        kind: "medication",
        name: treatName.trim(),
        dosage: treatDosage.trim() || null,
        frequency: treatFrequency.trim() || null,
        status: "planificado",
        notes: treatNotes.trim() || null,
      });

      if (error) throw error;

      alert("Tratamiento guardado correctamente.");

      // Limpiar mini plantilla (opcional: puedes comentar esto si no quieres limpiar)
      setTreatName("");
      setTreatDosage("");
      setTreatFrequency("");
      setTreatNotes("");
    } catch (e) {
      console.error("Error guardando tratamiento:", e);
      alert("No se pudo guardar el tratamiento.");
    }
  };

  const selectedPatient =
    patients.find((p) => p.id === selectedPatientId) || null;

  return (
    <div className="view-container" style={{ padding: "12px 16px" }}>
      <div
        style={{
          background: "rgba(255,255,255,0.96)",
          borderRadius: "18px",
          border: "2px solid rgba(148,163,184,0.30)",
          boxShadow: "0 18px 45px rgba(15,23,42,0.28)",
          padding: "24px 24px 28px",
          maxWidth: "960px",
          margin: "0 auto",
        }}
      >
        {/* SELECCIONAR PACIENTE */}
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
              fontSize: "14px",
              fontWeight: 600,
              color: "#0f172a",
              marginBottom: "6px",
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
              borderRadius: "12px",
              border: "2px solid rgba(203,213,225,0.9)",
              fontSize: "14px",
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
                marginTop: "6px",
                color: "#ef4444",
                fontSize: "13px",
              }}
            >
              Debes seleccionar un paciente para registrar signos, síntomas o
              tratamientos.
            </p>
          )}

          {selectedPatient && (
            <p
              style={{
                marginTop: "6px",
                color: "#64748b",
                fontSize: "13px",
              }}
            >
              Registrando tratamiento para:{" "}
              <strong>
                {selectedPatient.nombre || selectedPatient.name}{" "}
                {selectedPatient.apellido || selectedPatient.lastname}
              </strong>
            </p>
          )}

          {loadingPatientData && (
            <p
              style={{
                marginTop: "4px",
                color: "#64748b",
                fontSize: "12px",
              }}
            >
              Cargando signos y síntomas del paciente…
            </p>
          )}
        </div>

        <h2
          style={{
            marginTop: 0,
            marginBottom: "18px",
            fontSize: "22px",
            color: "#0f172a",
          }}
        >
          Signos y síntomas del paciente
        </h2>

        {/* BLOQUE SÍNTOMA + SIGNO */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr)",
            gap: "32px",
            marginBottom: "28px",
          }}
        >
          {/* Agregar síntoma */}
          <div>
            <h3
              style={{
                marginTop: 0,
                marginBottom: "10px",
                fontSize: "17px",
                color: "#111827",
              }}
            >
              Agregar síntoma
            </h3>

            <div style={{ marginBottom: "14px" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "13px",
                  fontWeight: 600,
                  marginBottom: "4px",
                  color: "#4b5563",
                }}
              >
                Descripción
              </label>
              <input
                type="text"
                value={symptomDesc}
                onChange={(e) => setSymptomDesc(e.target.value)}
                placeholder="Ej. fiebre, tos seca"
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: "14px" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "13px",
                  fontWeight: 600,
                  marginBottom: "4px",
                  color: "#4b5563",
                }}
              >
                Notas
              </label>
              <input
                type="text"
                value={symptomNotes}
                onChange={(e) => setSymptomNotes(e.target.value)}
                placeholder="Notas (opcional)"
                style={inputStyle}
              />
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
              }}
            >
              <button
                type="button"
                className="btn"
                onClick={handleAddSymptom}
                style={btnGrey}
              >
                Guardar síntoma
              </button>
            </div>
          </div>

          {/* Separador visual */}
          <div
            style={{
              borderTop: "1px solid rgba(148,163,184,0.35)",
              margin: "4px 0",
            }}
          />

          {/* Agregar signo */}
          <div>
            <h3
              style={{
                marginTop: 0,
                marginBottom: "10px",
                fontSize: "17px",
                color: "#111827",
              }}
            >
              Agregar signo
            </h3>

            <div style={{ marginBottom: "14px" }}>
              <label style={labelStyle}>Descripción</label>
              <input
                type="text"
                value={signDesc}
                onChange={(e) => setSignDesc(e.target.value)}
                placeholder="Ej. presión arterial elevada"
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: "14px" }}>
              <label style={labelStyle}>Valor</label>
              <input
                type="text"
                value={signValue}
                onChange={(e) => setSignValue(e.target.value)}
                placeholder="Valor (ej. 140/90) (opcional)"
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: "14px" }}>
              <label style={labelStyle}>Notas</label>
              <input
                type="text"
                value={signNotes}
                onChange={(e) => setSignNotes(e.target.value)}
                placeholder="Notas (opcional)"
                style={inputStyle}
              />
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
              }}
            >
              <button
                type="button"
                className="btn"
                onClick={handleAddSign}
                style={btnGrey}
              >
                Guardar signo
              </button>
            </div>
          </div>
        </div>

        {/* LISTAS REGISTRADAS */}
        <div style={{ marginBottom: "24px" }}>
          <h4 style={sectionTitleStyle}>Síntomas registrados</h4>
          {symptoms.length === 0 ? (
            <p style={mutedTextStyle}>Sin síntomas registrados.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {symptoms.map((s) => (
                <div
                  key={s.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "9px 12px",
                    borderRadius: "10px",
                    background: "#f9fafb",
                    border: "1px solid rgba(209,213,219,0.8)",
                  }}
                >
                  <div style={{ fontSize: 14, color: "#111827" }}>
                    <strong>{s.desc}</strong>
                    {s.notes && (
                      <span style={{ color: "#6b7280" }}> — {s.notes}</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteSymptom(s.id)}
                    style={btnRed}
                  >
                    Eliminar
                  </button>
                </div>
              ))}
            </div>
          )}

          <h4 style={{ ...sectionTitleStyle, marginTop: 24 }}>
            Signos registrados
          </h4>
          {signs.length === 0 ? (
            <p style={mutedTextStyle}>Sin signos registrados.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {signs.map((g) => (
                <div
                  key={g.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "9px 12px",
                    borderRadius: "10px",
                    background: "#f9fafb",
                    border: "1px solid rgba(209,213,219,0.8)",
                  }}
                >
                  <div style={{ fontSize: 14, color: "#111827" }}>
                    <strong>{g.desc}</strong>
                    {g.value && (
                      <span style={{ color: "#4b5563" }}> ({g.value})</span>
                    )}
                    {g.notes && (
                      <span style={{ color: "#6b7280" }}> — {g.notes}</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteSign(g.id)}
                    style={btnRed}
                  >
                    Eliminar
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* BOTÓN GENERAR & DIAGNÓSTICO SUGERIDO */}
        <button
          type="button"
          className="btn primary"
          onClick={handleGenerateSuggestion}
          style={{
            width: "100%",
            padding: "13px 18px",
            borderRadius: "999px",
            background: "#e5e7eb",
            color: "#374151",
            fontWeight: 600,
            border: "none",
            marginBottom: 18,
          }}
        >
          Generar tratamiento sugerido
        </button>

        <div>
          <p
            style={{
              fontSize: 13,
              fontWeight: 600,
              marginBottom: 6,
              color: "#4b5563",
            }}
          >
            Diagnóstico sugerido
          </p>
          <div
            style={{
              padding: "10px 14px",
              borderRadius: "10px",
              background: "#dbeafe",
              color: "#1e3a8a",
              fontSize: 14,
              minHeight: 38,
              display: "flex",
              alignItems: "center",
              whiteSpace: "pre-line", // para respetar saltos de línea del texto sugerido
            }}
          >
            {suggestion || "Aún no se ha generado un diagnóstico sugerido."}
          </div>
        </div>

        {/* TRATAMIENTO FINAL (mini plantilla simple) */}
        <div style={{ marginTop: 30 }}>
          <h3
            style={{
              fontSize: 17,
              fontWeight: 600,
              color: "#111827",
              marginBottom: 10,
            }}
          >
            Registrar tratamiento final
          </h3>

          <div style={{ marginBottom: 14 }}>
            <label style={labelStyle}>Nombre del tratamiento</label>
            <input
              type="text"
              value={treatName}
              onChange={(e) => setTreatName(e.target.value)}
              placeholder="Ej. Paracetamol para fiebre"
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={labelStyle}>Dosis</label>
            <input
              type="text"
              value={treatDosage}
              onChange={(e) => setTreatDosage(e.target.value)}
              placeholder="Ej. 500 mg"
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={labelStyle}>Frecuencia</label>
            <input
              type="text"
              value={treatFrequency}
              onChange={(e) => setTreatFrequency(e.target.value)}
              placeholder="Ej. cada 8 horas"
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Notas</label>
            <textarea
              value={treatNotes}
              onChange={(e) => setTreatNotes(e.target.value)}
              placeholder="Notas adicionales (opcional)"
              style={{
                ...inputStyle,
                height: "90px",
                resize: "vertical",
              }}
            />
          </div>

          <button
            type="button"
            onClick={handleSaveTreatment}
            style={{
              width: "100%",
              padding: "12px 18px",
              borderRadius: "999px",
              background: "#10b981",
              color: "white",
              fontSize: 15,
              fontWeight: 600,
              border: "none",
              cursor: "pointer",
              boxShadow: "0 12px 28px rgba(16,185,129,0.4)",
            }}
          >
            Guardar tratamiento
          </button>
        </div>
        {/* BOTÓN PARA IR A PLANTILLAS DE TRATAMIENTO */}
        <div style={{ marginTop: 20, textAlign: "center" }}>
          <button
            type="button"
            onClick={() => window.location.href = "/tratamientos/plantillas"}
            style={{
              padding: "10px 22px",
              borderRadius: "999px",
              background: "#6366f1",
              color: "white",
              border: "none",
              cursor: "pointer",
              fontWeight: 600,
              fontSize: 14,
              boxShadow: "0 10px 20px rgba(99,102,241,0.3)",
              marginTop: "10px"
            }}
          >
            Gestionar plantillas de tratamiento
          </button>
        </div>
      </div>
    </div>
  );
}

/* === estilos reutilizables (inline) === */

const inputStyle = {
  width: "100%",
  padding: "11px 14px",
  borderRadius: "12px",
  border: "2px solid rgba(203,213,225,0.9)",
  fontSize: "14px",
  outline: "none",
};

const labelStyle = {
  display: "block",
  fontSize: "13px",
  fontWeight: 600,
  marginBottom: "4px",
  color: "#4b5563",
};

const sectionTitleStyle = {
  fontSize: 14,
  fontWeight: 600,
  marginBottom: 4,
  color: "#111827",
};

const mutedTextStyle = {
  fontSize: 13,
  color: "#9ca3af",
};

const btnGrey = {
  padding: "8px 16px",
  borderRadius: "999px",
  border: "none",
  background: "#e5e7eb",
  color: "#374151",
  fontSize: 13,
  fontWeight: 600,
  cursor: "pointer",
};

const btnRed = {
  padding: "6px 14px",
  borderRadius: "999px",
  border: "none",
  background:
    "radial-gradient(circle at 15% 0, #fecaca 0, #ef4444 40%, #b91c1c 100%)",
  color: "white",
  fontSize: 13,
  fontWeight: 700,
  cursor: "pointer",
  boxShadow: "0 8px 18px rgba(248,113,113,0.5)",
};
