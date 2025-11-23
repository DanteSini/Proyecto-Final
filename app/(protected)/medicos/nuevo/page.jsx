"use client";
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useDoctors } from '../../../../context/DoctorsContext';

export default function FormularioMedicosPage(){
  const search = useSearchParams();
  const doctorId = search.get('id');
  const router = useRouter();

  const { doctors, addDoctor, updateDoctor } = useDoctors();

  // Buscar médico por ID si está en modo edición
  const editingDoctor = useMemo(() => {
    if (!doctorId) return null;
    return doctors.find(d => d.id === doctorId);
  }, [doctorId, doctors]);

  const initial = useMemo(() => {
    if (editingDoctor) {
      return {
        nombre: editingDoctor.nombre,
        apellido: editingDoctor.apellido || '',
        fecha_nacimiento: editingDoctor.fecha_nacimiento || '',
        especialidad: editingDoctor.especialidad,
        cedula: editingDoctor.cedula,
        email: editingDoctor.email,
        telefono: editingDoctor.telefono || '',
        estado: editingDoctor.estado
      };
    }
    return { nombre: '', apellido: '', fecha_nacimiento: '', especialidad: '', cedula: '', email: '', telefono: '', estado: 'activo' };
  }, [editingDoctor]);

  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { setForm(initial); }, [initial]);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.nombre || !form.apellido || !form.fecha_nacimiento || !form.especialidad || !form.email) {
      setError('Nombre, apellido, fecha de nacimiento, especialidad y email son obligatorios');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (editingDoctor) {
        await updateDoctor(editingDoctor.id, form);
      } else {
        await addDoctor(form);
      }
      router.push('/medicos');
    } catch (err) {
      setError(err.message || 'Error al guardar el médico');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="view-container">
      <div className="mockup">
        <h2 className="mockup-title">
          {editingDoctor ? '✏️ Editar Médico' : '➕ Agregar Médico'}
        </h2>
        
        {error && (
          <div style={{
            padding: '12px 16px',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '8px',
            color: '#dc2626',
            fontSize: '14px',
            marginBottom: '16px'
          }}>
            {error}
          </div>
        )}
        
        <form onSubmit={onSubmit} className="form">
          <label>Nombre *</label>
          <input 
            value={form.nombre} 
            onChange={e=>setForm({...form,nombre:e.target.value})} 
            placeholder="Juan" 
            required 
            disabled={loading}
          />

          <label>Apellido *</label>
          <input 
            value={form.apellido} 
            onChange={e=>setForm({...form,apellido:e.target.value})} 
            placeholder="Pérez" 
            required 
            disabled={loading}
          />

          <label>Fecha de Nacimiento *</label>
          <input 
            type="date"
            value={form.fecha_nacimiento}
            onChange={e=>setForm({...form,fecha_nacimiento:e.target.value})}
            required 
            disabled={loading}
          />
          
          <label>Especialidad *</label>
          <select 
            value={form.especialidad} 
            onChange={e=>setForm({...form,especialidad:e.target.value})}
            required
            disabled={loading}
          >
            <option value="">Seleccionar...</option>
            <option value="Cardiología">Cardiología</option>
            <option value="Pediatría">Pediatría</option>
            <option value="Neurología">Neurología</option>
            <option value="Traumatología">Traumatología</option>
            <option value="Medicina General">Medicina General</option>
            <option value="Dermatología">Dermatología</option>
            <option value="Oftalmología">Oftalmología</option>
            <option value="Ginecología">Ginecología</option>
            <option value="Psiquiatría">Psiquiatría</option>
            <option value="Otra">Otra</option>
          </select>
          
          <label>Cédula Profesional</label>
          <input 
            value={form.cedula} 
            onChange={e=>setForm({...form,cedula:e.target.value})} 
            placeholder="12345678" 
            disabled={loading}
          />
          
          <label>Correo Electrónico *</label>
          <input 
            type="email" 
            value={form.email} 
            onChange={e=>setForm({...form,email:e.target.value})} 
            placeholder="doctor@ejemplo.com" 
            required
            disabled={loading}
          />
          
          <label>Teléfono</label>
          <input 
            value={form.telefono} 
            onChange={e=>setForm({...form,telefono:e.target.value})} 
            placeholder="+52 555 123 4567" 
            disabled={loading}
          />
          
          <label>Estado</label>
          <select 
            value={form.estado} 
            onChange={e=>setForm({...form,estado:e.target.value})}
            disabled={loading}
          >
            <option value="activo">Activo</option>
            <option value="inactivo">Inactivo</option>
          </select>
          
          <div className="form-actions">
            <button type="button" className="btn" onClick={()=>router.push('/medicos')} disabled={loading}>
              Cancelar
            </button>
            <button className="btn primary" type="submit" disabled={loading}>
              {loading ? 'Guardando...' : '💾 Guardar Médico'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
