"use client";

import { useEffect, useState, useMemo } from "react";
import { useAdmin } from "@/context/AdminContext";
import { useDiagnosisTemplates } from "@/context/DiagnosisTemplatesContext";
import Loader from "@/components/Loader";

export default function PlantillasDiagnosticoPage() {
  const { isAdmin, loadingAdmin, user } = useAdmin();
  const {
    templates,
    reloadTemplates,
    createTemplate,
    updateTemplate,
    deleteTemplate,
  } = useDiagnosisTemplates();

  const [loadingPage, setLoadingPage] = useState(true);

  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    icd10_code: "",
    symptoms: "",
    signs: "",
  });

  useEffect(() => {
    if (!loadingAdmin && user) {
      reloadTemplates().then(() => setLoadingPage(false));
    }
  }, [loadingAdmin, user, reloadTemplates]);

  const orderedTemplates = useMemo(() => {
    return [...(templates ?? [])].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [templates]);

  if (loadingAdmin || loadingPage) {
    return (
      <div
        style={{
          padding: 24,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Loader />
        <p style={{ color: "#64748b", fontSize: 13, marginTop: 12 }}>
          Cargando permisos y datos…
        </p>
      </div>
    );
  }

  const canModifyTemplate = (tpl) => {
    if (isAdmin) return true;
    return tpl.created_by === user?.id;
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setEditMode(false);
    setEditingId(null);
    setForm({
      title: "",
      description: "",
      icd10_code: "",
      symptoms: "",
      signs: "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const symptomsList = form.symptoms
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const signsList = form.signs
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const data = {
      title: form.title,
      description: form.description,
      icd10_code: form.icd10_code, // ✔ CAMPO REAL DE SUPABASE
      symptoms: symptomsList,      // ✔ JSONB
      signs: signsList,            // ✔ JSONB
    };

    try {
      if (editMode && editingId) {
        await updateTemplate(editingId, data);
      } else {
        await createTemplate(data);
      }
    } catch (e) {
      console.error("Error guardando plantilla:", e);
    } finally {
      resetForm();
      reloadTemplates();
    }
  };

  const startEdit = (tpl) => {
    setEditMode(true);
    setEditingId(tpl.id);

    setForm({
      title: tpl.title,
      description: tpl.description,
      icd10_code: tpl.icd10_code ?? "",  // ✔ CAMPO REAL
      symptoms: (tpl.symptoms ?? []).join("\n"),
      signs: (tpl.signs ?? []).join("\n"),
    });
  };

  const handleDelete = async (id) => {
    if (!confirm("¿Eliminar la plantilla permanentemente?")) return;
    await deleteTemplate(id);
    reloadTemplates();
  };

  return (
    <div style={{ padding: 12 }}>
      <div
        style={{
          background: "rgba(255,255,255,0.97)",
          borderRadius: 18,
          border: "2px solid rgba(148,163,184,0.30)",
          boxShadow: "0 18px 45px rgba(15,23,42,0.28)",
          padding: 22,
          maxWidth: 1100,
          margin: "0 auto",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: 26,
                fontWeight: 700,
                color: "#0f172a",
              }}
            >
              Plantillas de diagnóstico
            </h1>
            <p style={{ marginTop: 6, color: "#64748b" }}>
              Crea tus propias plantillas y consulta las plantillas globales.
            </p>
          </div>

          <a
            href="/diagnosticos"
            style={{
              padding: "8px 16px",
              borderRadius: 999,
              background: "#e6eef9",
              color: "#0f172a",
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            ← Volver a diagnósticos
          </a>
        </div>

        {/* GRID */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          {/* FORMULARIO */}
          <div
            style={{
              borderRadius: 14,
              border: "1px solid rgba(203,213,225,0.8)",
              background: "white",
              padding: 16,
            }}
          >
            <h2
              style={{
                marginTop: 0,
                marginBottom: 10,
                fontSize: 18,
                fontWeight: 700,
                color: "#0f172a",
              }}
            >
              {editMode ? "Editar plantilla" : "Nueva plantilla"}
            </h2>

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle}>Título *</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  style={inputStyle}
                  required
                />
              </div>

              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle}>Descripción</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  style={{ ...inputStyle, height: 84, resize: "vertical" }}
                />
              </div>

              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle}>Código CIE-10</label>
                <input
                  name="icd10_code"
                  value={form.icd10_code}
                  onChange={handleChange}
                  style={inputStyle}
                  placeholder="Ej. J00, A08…"
                />
              </div>

              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle}>Síntomas (uno por línea)</label>
                <textarea
                  name="symptoms"
                  value={form.symptoms}
                  onChange={handleChange}
                  style={{ ...inputStyle, height: 72 }}
                />
              </div>

              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle}>Signos (uno por línea)</label>
                <textarea
                  name="signs"
                  value={form.signs}
                  onChange={handleChange}
                  style={{ ...inputStyle, height: 72 }}
                />
              </div>

              <button type="submit" style={{ ...primaryButtonStyle, width: "100%" }}>
                {editMode ? "Actualizar plantilla" : "Guardar plantilla"}
              </button>

              {editMode && (
                <button
                  type="button"
                  onClick={resetForm}
                  style={{ marginTop: 8, ...secondaryButtonStyle, width: "100%" }}
                >
                  Cancelar edición
                </button>
              )}
            </form>
          </div>

          {/* LISTA */}
          <div
            style={{
              borderRadius: 14,
              border: "1px solid rgba(203,213,225,0.8)",
              background: "white",
              padding: 16,
            }}
          >
            <h2
              style={{
                marginTop: 0,
                marginBottom: 12,
                fontSize: 18,
                fontWeight: 700,
                color: "#0f172a",
              }}
            >
              Plantillas registradas
            </h2>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {orderedTemplates.map((tpl) => (
                <div
                  key={tpl.id}
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    border: "1px solid #e6eef6",
                    background: "#fbfdff",
                  }}
                >
                  <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                    {tpl.title}{" "}
                    {tpl.icd10_code && (
                      <span
                        style={{ color: "#475569", fontWeight: 500 }}
                      >{`(${tpl.icd10_code})`}</span>
                    )}
                  </h3>

                  <p
                    style={{
                      margin: "6px 0 0",
                      color: "#6b7280",
                      fontSize: 13,
                    }}
                  >
                    {tpl.description}
                  </p>

                    <div style={{ marginTop: 10, fontSize: 13, color: "#0f172a" }}>
                      <div>
                        <strong>Síntomas:</strong>{" "}
                        {(tpl.symptoms ?? []).join(", ")}
                      </div>

                      <div style={{ marginTop: 6 }}>
                        <strong>Signos:</strong>{" "}
                        {(tpl.signs ?? []).join(", ")}
                      </div>
                    </div>

                  {!canModifyTemplate(tpl) ? (
                    <p
                      style={{
                        marginTop: 8,
                        color: "#94a3b8",
                        fontSize: 12,
                        fontStyle: "italic",
                      }}
                    >
                      Solo lectura
                    </p>
                  ) : (
                    <div
                      style={{
                        display: "flex",
                        gap: 8,
                        marginTop: 12,
                      }}
                    >
                      <button
                        onClick={() => startEdit(tpl)}
                        style={tertiaryButtonStyle}
                      >
                        Editar
                      </button>

                      <button
                        onClick={() => handleDelete(tpl.id)}
                        style={dangerButtonStyle}
                      >
                        Eliminar
                      </button>
                    </div>
                  )}
                </div>
              ))}

              {orderedTemplates.length === 0 && (
                <p
                  style={{
                    textAlign: "center",
                    color: "#94a3b8",
                    padding: "18px 0",
                  }}
                >
                  No hay plantillas registradas aún.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* === estilos reutilizables === */

const labelStyle = {
  display: "block",
  fontSize: 13,
  fontWeight: 600,
  marginBottom: 6,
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

const primaryButtonStyle = {
  padding: "10px 14px",
  borderRadius: 999,
  background: "#2563eb",
  color: "white",
  fontWeight: 700,
  border: "none",
  cursor: "pointer",
  boxShadow: "0 10px 24px rgba(37,99,235,0.22)",
};

const secondaryButtonStyle = {
  padding: "10px 14px",
  borderRadius: 12,
  background: "#e5e7eb",
  color: "#0f172a",
  fontWeight: 600,
  border: "none",
  cursor: "pointer",
};

const tertiaryButtonStyle = {
  padding: "8px 12px",
  borderRadius: 10,
  background: "#eef2ff",
  color: "#3730a3",
  fontWeight: 600,
  border: "none",
  cursor: "pointer",
};

const dangerButtonStyle = {
  padding: "8px 12px",
  borderRadius: 10,
  background: "#ef4444",
  color: "white",
  fontWeight: 600,
  border: "none",
  cursor: "pointer",
};
