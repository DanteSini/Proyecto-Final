"use client";
import { useState, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { useDoctors } from '../../../context/DoctorsContext';
import Link from 'next/link';
import DoctorModal from '../../../components/DoctorModal';
import ConfirmModal from '../../../components/ConfirmModal';

export default function MedicosPage() {
  const { doctors, removeDoctor, inactivateDoctor, updateDoctor, loading, isAdmin, lastFetchedAt, refetch, pinnedStates } = useDoctors();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEspecialidad, setFilterEspecialidad] = useState('todas');
  const search = useSearchParams();
  const debugUi = Boolean(search?.get('debug_ui'));
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null); // 'activate' | 'inactivate'

  // Obtener especialidades únicas
  const especialidades = useMemo(() => {
    const unique = [...new Set(doctors.map(d => d.especialidad))];
    return unique.sort();
  }, [doctors]);

  // Filtrar médicos
  const filteredDoctors = useMemo(() => {
    return doctors.filter(doctor => {
      const fullName = `${doctor.nombre ?? ''} ${doctor.apellido ?? ''}`.trim();
      const matchesSearch = searchTerm === '' || 
        fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (doctor.cedula ?? '').toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesEsp = filterEspecialidad === 'todas' || doctor.especialidad === filterEspecialidad;
      
      return matchesSearch && matchesEsp;
    });
  }, [doctors, searchTerm, filterEspecialidad]);

  const handleDelete = async (doctorId) => {
    if (confirm('¿Estás seguro de eliminar este médico?')) {
      try {
        await removeDoctor(doctorId);
      } catch (error) {
        alert('Error al eliminar médico: ' + error.message);
      }
    }
  };

  if (loading) {
    return (
      <div className="view-container">
        <div className="list-header">
          <h2>Gestión de Médicos</h2>
        </div>
        <p style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>Cargando médicos...</p>
      </div>
    );
  }

  return (
    <div className="view-container">
      <div className="list-header">
        <h2>Gestión de Médicos</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link href="/medicos/nuevo" className="btn primary">Agregar Médico</Link>
          {isAdmin && (
            <button className="btn" onClick={() => refetch ? refetch() : null}>Refrescar lista</button>
          )}
        </div>
      </div>
      
      {/* Barra de búsqueda y filtros */}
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
        <div style={{ flex: '1', minWidth: '250px' }}>
          <input
            type="text"
            placeholder="🔍 Buscar por nombre o cédula..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '12px 16px',
              border: '2px solid rgba(59, 130, 246, 0.2)',
              borderRadius: '10px',
              fontSize: '14px',
              outline: 'none'
            }}
          />
        </div>
        <div style={{ minWidth: '200px' }}>
          <select
            value={filterEspecialidad}
            onChange={(e) => setFilterEspecialidad(e.target.value)}
            style={{
              width: '100%',
              padding: '12px 16px',
              border: '2px solid rgba(59, 130, 246, 0.2)',
              borderRadius: '10px',
              fontSize: '14px',
              cursor: 'pointer',
              background: 'white'
            }}
          >
            <option value="todas">🏥 Todas las especialidades</option>
            {especialidades.map(esp => (
              <option key={esp} value={esp}>{esp}</option>
            ))}
          </select>
        </div>
        {(searchTerm || filterEspecialidad !== 'todas') && (
          <button
            onClick={() => { setSearchTerm(''); setFilterEspecialidad('todas'); }}
            className="btn small"
          >
            🔄 Limpiar
          </button>
        )}
      </div>
      
      {filteredDoctors.length === 0 && !loading ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '60px 20px',
          background: 'linear-gradient(135deg, rgba(255,255,255,0.98), rgba(255,255,255,0.95))',
          backdropFilter: 'blur(24px)',
          borderRadius: '24px',
          border: '2px solid rgba(203, 213, 225, 0.5)',
          boxShadow: '0 10px 36px rgba(31, 38, 135, 0.16)'
        }}>
          <p style={{ 
            color: '#1e293b', 
            fontSize: '18px', 
            marginBottom: '20px',
            fontWeight: '600'
          }}>
            {doctors.length === 0 
              ? 'No hay médicos registrados aún' 
              : 'No se encontraron médicos con esos criterios'}
          </p>
          {doctors.length === 0 && (
            <Link href="/medicos/nuevo" className="btn primary">Agregar Primer Médico</Link>
          )}
        </div>
      ) : (
        <>
          {debugUi && (
            <div style={{ marginBottom: 16, padding: 12, background: '#fff8', borderRadius: 8 }}>
              <strong>DEBUG: lastFetchedAt:</strong> {lastFetchedAt || 'n/a'}
              <pre style={{ maxHeight: 200, overflow: 'auto' }}>{JSON.stringify(doctors, null, 2)}</pre>
              <strong>DEBUG: pinnedStates</strong>
              <pre style={{ maxHeight: 120, overflow: 'auto' }}>{JSON.stringify(pinnedStates, null, 2)}</pre>
            </div>
          )}
          <table className="table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Apellido</th>
                <th>Especialidad</th>
                <th>Cédula</th>
                <th>Email</th>
                <th>Teléfono</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredDoctors.map((d) => (
                <tr key={d.id}>
                  <td style={{ fontWeight: '700' }}>{d.nombre}</td>
                  <td>{d.apellido}</td>
                  <td>
                    <span style={{
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      padding: '4px 12px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: '600'
                    }}>
                      {d.especialidad}
                    </span>
                  </td>
                  <td>{d.cedula}</td>
                  <td>{d.email}</td>
                  <td>{d.telefono}</td>
                  <td>
                    <span className={`status-badge status-${d.estado}`}>
                      {d.estado}
                    </span>
                  </td>
                  <td>
                    <Link href={`/medicos/editar?id=${d.id}`} className="btn small">Editar</Link>
                    {' '}
                    {/* No permitir eliminar desde UI para admins: ocultar botón para evitar confusión */}
                    {!isAdmin && (
                      <button className="btn small danger" onClick={()=>handleDelete(d.id)}>Eliminar</button>
                    )}
                    {isAdmin && (
                      <>
                        <button className="btn small" onClick={() => { setSelectedDoctor(d); setModalOpen(true); }}>Ver</button>
                        {' '}
                        {d.estado === 'inactivo' ? (
                          <>
                            <button
                              className="btn small success"
                              onClick={() => {
                                setSelectedDoctor(d);
                                setConfirmAction('activate');
                                setConfirmOpen(true);
                              }}
                            >
                              Activar
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              className="btn small warning"
                              onClick={() => {
                                setSelectedDoctor(d);
                                setConfirmAction('inactivate');
                                setConfirmOpen(true);
                              }}
                            >
                              Inactivar
                            </button>
                          </>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <ConfirmModal
            open={confirmOpen}
            title={confirmAction === 'inactivate' ? 'Confirmar inactivación' : 'Confirmar activación'}
            description={confirmAction === 'inactivate'
              ? `¿Estás seguro de inactivar al médico ${selectedDoctor?.nombre ?? ''} ${selectedDoctor?.apellido ?? ''}? Esta acción marcará su estado como "inactivo".`
              : `¿Estás seguro de activar al médico ${selectedDoctor?.nombre ?? ''} ${selectedDoctor?.apellido ?? ''}? Esta acción marcará su estado como "activo".`
            }
            confirmLabel={confirmAction === 'inactivate' ? 'Inactivar' : 'Activar'}
            cancelLabel="Cancelar"
            onCancel={() => { setConfirmOpen(false); setConfirmAction(null); setSelectedDoctor(null); }}
            onConfirm={async () => {
              if (!selectedDoctor) {
                setConfirmOpen(false);
                setConfirmAction(null);
                return;
              }
              try {
                if (confirmAction === 'inactivate') {
                  await inactivateDoctor(selectedDoctor.id);
                  alert('Médico inactivado correctamente.');
                } else {
                  await updateDoctor(selectedDoctor.id, { estado: 'activo' });
                  alert('Médico activado correctamente.');
                }
                // Close modal and clear selection
                setConfirmOpen(false);
                setConfirmAction(null);
                setModalOpen(false);
                setSelectedDoctor(null);
              } catch (error) {
                alert('Error al cambiar estado del médico: ' + (error?.message || error));
              }
            }}
          />
          {/* Modal de visualización */}
          <DoctorModal open={modalOpen} doctor={selectedDoctor} onClose={() => { setModalOpen(false); setSelectedDoctor(null); }} />
        </>
      )}
    </div>
  );
}
