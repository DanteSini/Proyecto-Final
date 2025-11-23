"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";

export default function PlantillasPage() {
  const { user } = useAuth();

  // Listado
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  // Formulario crear
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [symKeywords, setSymKeywords] = useState("");
  const [signKeywords, setSignKeywords] = useState("");
  const [defaultDosage, setDefaultDosage] = useState("");
  const [defaultFreq, setDefaultFreq] = useState("");
  const [defaultNotes, setDefaultNotes] = useState("");

  // Edición Inline
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editSym, setEditSym] = useState("");
  const [editSign, setEditSign] = useState("");
  const [editDosage, setEditDosage] = useState("");
  const [editFreq, setEditFreq] = useState("");
  const [editNotes, setEditNotes] = useState("");

  // Cargar plantillas
  const loadTemplates = async () => {
    if (!user?.id) return;

    const { data, error } = await supabase
      .from("treatment_templates")
      .select("*")
      .or(`user_id.eq.${user.id},user_id.is.null`)
      .order("created_at", { ascending: false });

    if (!error) setTemplates(data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadTemplates();
  }, [user]);

  // Crear nueva
  const handleCreate = async () => {
    if (!name.trim()) return alert("El nombre es obligatorio.");

    const { error } = await supabase.from("treatment_templates").insert({
      user_id: user.id,
      name,
      description,
      symptom_keywords: symKeywords.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean),
      sign_keywords: signKeywords.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean),
      default_dosage: defaultDosage,
      default_frequency: defaultFreq,
      default_notes: defaultNotes,
      kind: "medication"
    });

    if (error) return alert("Error al crear plantilla");

    // Limpiar
    setName("");
    setDescription("");
    setSymKeywords("");
    setSignKeywords("");
    setDefaultDosage("");
    setDefaultFreq("");
    setDefaultNotes("");

    loadTemplates();
  };

  // Entrar modo edición
  const startEdit = (tpl) => {
    setEditingId(tpl.id);
    setEditName(tpl.name);
    setEditDesc(tpl.description);
    setEditSym((tpl.symptom_keywords || []).join(", "));
    setEditSign((tpl.sign_keywords || []).join(", "));
    setEditDosage(tpl.default_dosage || "");
    setEditFreq(tpl.default_frequency || "");
    setEditNotes(tpl.default_notes || "");
  };

  // Guardar edición
  const saveEdit = async (id) => {
    const { error } = await supabase
      .from("treatment_templates")
      .update({
        name: editName,
        description: editDesc,
        symptom_keywords: editSym.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean),
        sign_keywords: editSign.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean),
        default_dosage: editDosage,
        default_frequency: editFreq,
        default_notes: editNotes
      })
      .eq("id", id);

    if (error) return alert("Error guardando cambios");

    setEditingId(null);
    loadTemplates();
  };

  // Eliminar plantilla personal
  const deleteTpl = async (id) => {
    if (!confirm("¿Eliminar plantilla?")) return;

    const { error } = await supabase
      .from("treatment_templates")
      .delete()
      .eq("id", id);

    if (!error) loadTemplates();
  };

  return (
    <div className="view-container" style={{ padding: "12px 16px" }}>
      <div
        style={{
          background: "rgba(255,255,255,0.97)",
          borderRadius: 18,
          border: "2px solid rgba(148,163,184,0.30)",
          boxShadow: "0 18px 45px rgba(15,23,42,0.28)",
          padding: "26px",
          maxWidth: 1200,
          margin: "0 auto"
        }}
      >
        <button
  onClick={() => (window.location.href = "/tratamientos")}
  style={{
    padding: "8px 16px",
    borderRadius: "999px",
    background: "#e5e7eb",
    color: "#374151",
    fontSize: 14,
    fontWeight: 600,
    border: "none",
    cursor: "pointer",
    marginBottom: 20,
    boxShadow: "0 6px 12px rgba(0,0,0,0.08)"
  }}
>
  ← Volver a tratamientos
</button>
        <h1 style={{ fontSize: 24, marginBottom: 10, fontWeight: 700, color: "#0f172a" }}>
          Plantillas de tratamiento
        </h1>

        <p style={{ color: "#475569", marginBottom: 25, fontSize: 14 }}>
          Gestiona tus propias plantillas para generar tratamientos automáticos por signos y síntomas.
        </p>

        {/* GRID DE DOS COLUMNAS 50 / 50 */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>

          {/* IZQUIERDA: CREAR PLANTILLA */}
          <div
            style={{
              background: "white",
              borderRadius: 16,
              border: "1px solid #cbd5e1",
              boxShadow: "0 10px 25px rgba(0,0,0,0.07)",
              padding: 20
            }}
          >
            <h2 style={{ fontSize: 18, marginBottom: 10, fontWeight: 600 }}>Crear nueva plantilla</h2>

            <label style={labelStyle}>Nombre</label>
            <input style={inputStyle} value={name} onChange={(e) => setName(e.target.value)} />

            <label style={labelStyle}>Descripción</label>
            <input style={inputStyle} value={description} onChange={(e) => setDescription(e.target.value)} />

            <label style={labelStyle}>Palabras clave de síntomas</label>
            <input style={inputStyle} placeholder="fiebre, tos" value={symKeywords} onChange={(e) => setSymKeywords(e.target.value)} />

            <label style={labelStyle}>Palabras clave de signos</label>
            <input style={inputStyle} placeholder="congestion, rinorrea" value={signKeywords} onChange={(e) => setSignKeywords(e.target.value)} />

            <label style={labelStyle}>Dosis por defecto</label>
            <input style={inputStyle} value={defaultDosage} onChange={(e) => setDefaultDosage(e.target.value)} />

            <label style={labelStyle}>Frecuencia por defecto</label>
            <input style={inputStyle} value={defaultFreq} onChange={(e) => setDefaultFreq(e.target.value)} />

            <label style={labelStyle}>Notas por defecto</label>
            <textarea style={{ ...inputStyle, height: 80 }} value={defaultNotes} onChange={(e) => setDefaultNotes(e.target.value)} />

            <button
              onClick={handleCreate}
              style={{
                marginTop: 12,
                padding: "10px 20px",
                borderRadius: "999px",
                border: "none",
                background: "#10b981",
                color: "white",
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
                boxShadow: "0 12px 25px rgba(16,185,129,0.35)"
              }}
            >
              Crear plantilla
            </button>
          </div>

          {/* DERECHA: LISTA */}
          <div
            style={{
              background: "white",
              borderRadius: 16,
              border: "1px solid #cbd5e1",
              boxShadow: "0 10px 25px rgba(0,0,0,0.07)",
              padding: 20
            }}
          >
            <h2 style={{ fontSize: 18, marginBottom: 10, fontWeight: 600 }}>Plantillas existentes</h2>

            {loading ? (
              <p>Cargando...</p>
            ) : templates.length === 0 ? (
              <p style={{ color: "#94a3b8" }}>No hay plantillas.</p>
            ) : (
              templates.map((tpl) => {
                const esGlobal = tpl.user_id === null;
                const esPropia = tpl.user_id === user.id;
                const esEditando = editingId === tpl.id;

                return (
                  <div
                    key={tpl.id}
                    style={{
                      marginBottom: 16,
                      padding: 16,
                      borderRadius: 12,
                      border: "1px solid #d1d5db",
                      background: "white",
                      boxShadow: "0 4px 10px rgba(0,0,0,0.05)"
                    }}
                  >
                    {/* Etiqueta */}
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <strong style={{ fontSize: 16 }}>{tpl.name}</strong>
                      {esGlobal && <span style={globalBadge}>Global</span>}
                      {esPropia && <span style={propiaBadge}>Tu plantilla</span>}
                    </div>

                    {/* MODO EDICIÓN */}
                    {esEditando ? (
                      <>
                        <label style={labelStyle}>Nombre</label>
                        <input style={inputStyle} value={editName} onChange={(e) => setEditName(e.target.value)} />

                        <label style={labelStyle}>Descripción</label>
                        <input style={inputStyle} value={editDesc} onChange={(e) => setEditDesc(e.target.value)} />

                        <label style={labelStyle}>Síntomas</label>
                        <input style={inputStyle} value={editSym} onChange={(e) => setEditSym(e.target.value)} />

                        <label style={labelStyle}>Signos</label>
                        <input style={inputStyle} value={editSign} onChange={(e) => setEditSign(e.target.value)} />

                        <label style={labelStyle}>Dosis</label>
                        <input style={inputStyle} value={editDosage} onChange={(e) => setEditDosage(e.target.value)} />

                        <label style={labelStyle}>Frecuencia</label>
                        <input style={inputStyle} value={editFreq} onChange={(e) => setEditFreq(e.target.value)} />

                        <label style={labelStyle}>Notas</label>
                        <textarea style={{ ...inputStyle, height: 70 }} value={editNotes} onChange={(e) => setEditNotes(e.target.value)} />

                        <button
                          onClick={() => saveEdit(tpl.id)}
                          style={btnGreen}
                        >
                          Guardar
                        </button>

                        <button
                          onClick={() => setEditingId(null)}
                          style={btnGrey}
                        >
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <>
                        {/* Vista normal */}
                        <p style={infoText}>{tpl.description}</p>
                        <p style={infoText}><strong>Síntomas:</strong> {tpl.symptom_keywords?.join(", ") || "N/A"}</p>
                        <p style={infoText}><strong>Signos:</strong> {tpl.sign_keywords?.join(", ") || "N/A"}</p>
                        <p style={infoText}><strong>Dosis:</strong> {tpl.default_dosage || "N/A"}</p>
                        <p style={infoText}><strong>Frecuencia:</strong> {tpl.default_frequency || "N/A"}</p>
                        <p style={infoText}><strong>Notas:</strong> {tpl.default_notes || "N/A"}</p>

                        {esPropia && (
                          <>
                            <button onClick={() => startEdit(tpl)} style={btnBlue}>Editar</button>
                            <button onClick={() => deleteTpl(tpl.id)} style={btnRed}>Eliminar</button>
                          </>
                        )}
                      </>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===== ESTILOS ===== */

const labelStyle = {
  fontSize: 13,
  fontWeight: 600,
  marginBottom: 4,
  color: "#1e293b"
};

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: 12,
  border: "2px solid rgba(203,213,225,0.85)",
  marginBottom: 10,
  outline: "none",
  fontSize: 14
};

const infoText = { fontSize: 14, color: "#475569", marginBottom: 4 };

const propiaBadge = {
  padding: "3px 10px",
  background: "#dcfce7",
  borderRadius: 20,
  color: "#15803d",
  fontWeight: 600,
  fontSize: 12
};

const globalBadge = {
  padding: "3px 10px",
  background: "#e0f2fe",
  borderRadius: 20,
  color: "#0369a1",
  fontWeight: 600,
  fontSize: 12
};

const btnBlue = {
  padding: "6px 14px",
  borderRadius: "999px",
  background: "#3b82f6",
  color: "white",
  fontWeight: 600,
  border: "none",
  cursor: "pointer",
  marginRight: 8
};

const btnRed = {
  padding: "6px 14px",
  borderRadius: "999px",
  background: "#ef4444",
  color: "white",
  fontWeight: 700,
  border: "none",
  cursor: "pointer"
};

const btnGreen = {
  padding: "6px 14px",
  borderRadius: "999px",
  background: "#10b981",
  color: "white",
  fontWeight: 700,
  border: "none",
  cursor: "pointer",
  marginTop: 8,
  marginRight: 8
};

const btnGrey = {
  padding: "6px 14px",
  borderRadius: "999px",
  background: "#e5e7eb",
  color: "#374151",
  fontWeight: 600,
  border: "none",
  cursor: "pointer"
};
