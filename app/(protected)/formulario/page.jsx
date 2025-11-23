"use client";
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { usePatients } from '../../../context/PatientsContext';
import { useAuth } from '@/context/AuthContext';

export default function FormularioPage(){
  const search = useSearchParams();
  const patientId = search.get('id');
  const asAdminParam = search.get('asAdmin');
  const isAdminEdit = asAdminParam === '1' || asAdminParam === 'true';
  const { user } = useAuth();

  const { patients, addPatient, updatePatient } = usePatients();
  const router = useRouter();

  // Buscar paciente por ID si está en modo edición
  const editingPatient = useMemo(() => {
    if (!patientId) return null;
    return patients.find(p => p.id === patientId);
  }, [patientId, patients]);

  const initial = useMemo(() => {
    if (editingPatient) {
      return {
        name: editingPatient.nombre,
        dob: editingPatient.fecha_nacimiento,
        email: editingPatient.email,
        phone: editingPatient.telefono || '',
        status: editingPatient.estado
      };
    }
    return { name: '', dob: '', email: '', phone: '', status: 'activo' };
  }, [editingPatient]);

  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { setForm(initial); }, [initial]);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.dob || !form.email) {
      setError('Nombre, fecha de nacimiento y email son obligatorios');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (editingPatient) {
        if (isAdminEdit) {
          // Llamar al endpoint server que usa la service role key para actualizar cualquier paciente
          const res = await fetch('/api/admin/patient/update', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: editingPatient.id, data: {
              nombre: form.name,
              fecha_nacimiento: form.dob,
              email: form.email,
              telefono: form.phone,
              estado: form.status
            }, actor_id: user?.id }),
          });
          const payload = await res.json();
          if (!res.ok) throw new Error(payload?.error || 'Error en actualización admin');
        } else {
          await updatePatient(editingPatient.id, form);
        }
      } else {
        await addPatient(form);
      }
      router.push('/gestion');
    } catch (err) {
      setError(err.message || 'Error al guardar el paciente');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="view-container">
      <div className="mockup">
        <h2 className="mockup-title">{editingPatient ? 'Editar Paciente' : 'Agregar Paciente'}</h2>
        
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
          <label>Nombre Completo</label>
          <input 
            value={form.name} 
            onChange={e=>setForm({...form,name:e.target.value})} 
            placeholder="María López" 
            required 
            disabled={loading}
          />
          
          <label>Fecha de Nacimiento</label>
          <input 
            type="date" 
            value={form.dob} 
            onChange={e=>setForm({...form,dob:e.target.value})} 
            required 
            disabled={loading}
          />
          
          <label>Correo Electrónico</label>
          <input 
            type="email" 
            value={form.email} 
            onChange={e=>setForm({...form,email:e.target.value})} 
            placeholder="maria@ejemplo.com" 
            required
            disabled={loading}
          />
          
          <label>Teléfono</label>
          <input 
            value={form.phone} 
            onChange={e=>setForm({...form,phone:e.target.value})} 
            placeholder="+52 555 123 4567" 
            disabled={loading}
          />
          
          <label>Estado</label>
          <select 
            value={form.status} 
            onChange={e=>setForm({...form,status:e.target.value})}
            disabled={loading}
          >
            <option value="activo">Activo</option>
            <option value="tratamiento">En Tratamiento</option>
            <option value="inactivo">Inactivo</option>
          </select>
          
          <div className="form-actions">
            <button type="button" className="btn" onClick={()=>router.push('/gestion')} disabled={loading}>
              Cancelar
            </button>
            <button className="btn primary" type="submit" disabled={loading}>
              {loading ? 'Guardando...' : 'Guardar Paciente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
