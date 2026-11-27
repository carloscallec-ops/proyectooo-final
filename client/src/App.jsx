import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, Upload, Users, Briefcase, Truck, ShieldCheck, 
  AlertTriangle, CheckCircle, Search, Trash2, Key, HelpCircle, 
  ChevronRight, ExternalLink, RefreshCw, BarChart2, Layers
} from 'lucide-react';
import { DEMO_CONTRACTS, CONTRACT_SAMPLES } from './sampleData';

export default function App() {
  const [contracts, setContracts] = useState(() => {
    const saved = localStorage.getItem('analyzed_contracts');
    return saved ? JSON.parse(saved) : DEMO_CONTRACTS;
  });

  const [activeTab, setActiveTab] = useState('todos'); // 'todos' | 'Jugadores' | 'Administrativos' | 'Proveedores'
  const [selectedContract, setSelectedContract] = useState(DEMO_CONTRACTS[0]);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '');
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [tempApiKey, setTempApiKey] = useState(apiKey);
  
  // File upload & analyze states
  const [uploadMode, setUploadMode] = useState('file'); // 'file' | 'text'
  const [rawText, setRawText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [filterSearch, setFilterSearch] = useState('');

  const fileInputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('analyzed_contracts', JSON.stringify(contracts));
  }, [contracts]);

  const saveApiKey = () => {
    localStorage.setItem('gemini_api_key', tempApiKey.trim());
    setApiKey(tempApiKey.trim());
    setShowKeyModal(false);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setErrorMessage('');
    }
  };

  const loadSampleContract = (sample) => {
    setUploadMode('text');
    setRawText(sample.content);
    setErrorMessage('');
  };

  const handleAnalyze = async () => {
    setErrorMessage('');
    if (uploadMode === 'file' && !selectedFile) {
      setErrorMessage('Por favor selecciona un archivo PDF, DOCX o TXT para analizar.');
      return;
    }
    if (uploadMode === 'text' && !rawText.trim()) {
      setErrorMessage('Por favor ingresa o pega el contenido del contrato.');
      return;
    }

    setIsAnalyzing(true);

    try {
      const formData = new FormData();
      if (uploadMode === 'file') {
        formData.append('contractFile', selectedFile);
      } else {
        formData.append('text', rawText);
      }

      const headers = {};
      if (apiKey) {
        headers['x-gemini-api-key'] = apiKey;
      }

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers,
        body: uploadMode === 'file' ? formData : JSON.stringify({ text: rawText }),
        ...(uploadMode === 'text' && {
          headers: {
            'Content-Type': 'application/json',
            ...(apiKey && { 'x-gemini-api-key': apiKey })
          }
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Ocurrió un error al procesar el contrato con Google Gemini.');
      }

      const newContractItem = {
        id: 'contract-' + Date.now(),
        filename: data.filename || (uploadMode === 'file' ? selectedFile.name : 'Contrato_Texto.txt'),
        analyzedAt: data.analyzedAt,
        analysis: data.analysis
      };

      setContracts((prev) => [newContractItem, ...prev]);
      setSelectedContract(newContractItem);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (uploadMode === 'text') setRawText('');

    } catch (err) {
      console.error(err);
      setErrorMessage(err.message || 'Error de conexión con el servicio de análisis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const deleteContract = (id, e) => {
    e.stopPropagation();
    const updated = contracts.filter((c) => c.id !== id);
    setContracts(updated);
    if (selectedContract && selectedContract.id === id) {
      setSelectedContract(updated.length > 0 ? updated[0] : null);
    }
  };

  // Stats calculation
  const totalCount = contracts.length;
  const jugadoresCount = contracts.filter((c) => c.analysis.categoria === 'Jugadores').length;
  const adminCount = contracts.filter((c) => c.analysis.categoria === 'Administrativos').length;
  const provCount = contracts.filter((c) => c.analysis.categoria === 'Proveedores').length;

  const filteredContracts = contracts.filter((item) => {
    const matchesTab = activeTab === 'todos' || item.analysis.categoria === activeTab;
    const matchesSearch = 
      item.filename.toLowerCase().includes(filterSearch.toLowerCase()) ||
      item.analysis.resumen.toLowerCase().includes(filterSearch.toLowerCase()) ||
      (item.analysis.partesInvolucradas || []).some(p => p.toLowerCase().includes(filterSearch.toLowerCase()));
    return matchesTab && matchesSearch;
  });

  const getCategoryBadge = (categoria) => {
    switch (categoria) {
      case 'Jugadores':
        return (
          <span className="badge badge-jugadores">
            <Users size={13} /> Jugadores
          </span>
        );
      case 'Administrativos':
        return (
          <span className="badge badge-administrativos">
            <Briefcase size={13} /> Administrativos
          </span>
        );
      case 'Proveedores':
        return (
          <span className="badge badge-proveedores">
            <Truck size={13} /> Proveedores
          </span>
        );
      default:
        return <span className="badge">{categoria}</span>;
    }
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header>
        <div className="logo-section">
          <div className="logo-badge">
            <Layers size={26} />
          </div>
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: '700', letterSpacing: '-0.02em' }}>
              Clasificador & Gestor de Contratos IA
            </h1>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Clasificación automática en <strong>Jugadores</strong>, <strong>Administrativos</strong> y <strong>Proveedores</strong> usando Google Gemini API (Nivel Gratuito)
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div 
            className="api-key-box" 
            onClick={() => { setTempApiKey(apiKey); setShowKeyModal(true); }}
            style={{ cursor: 'pointer' }}
            title="Configurar clave API de Google AI Studio"
          >
            <Key size={16} color={apiKey ? '#10b981' : '#f59e0b'} />
            <span style={{ fontSize: '13px', fontWeight: '500' }}>
              {apiKey ? `API Key: ••••••••${apiKey.slice(-4)}` : 'Configurar Google API Key'}
            </span>
          </div>

          <a 
            href="https://aistudio.google.com/docs/get-started" 
            target="_blank" 
            rel="noopener noreferrer"
            style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '4px', 
              fontSize: '12px', 
              color: 'var(--primary)', 
              textDecoration: 'none',
              padding: '8px 12px',
              borderRadius: '8px',
              background: '#f1f5f9'
            }}
          >
            Obtener API Key <ExternalLink size={13} />
          </a>
        </div>
      </header>

      {/* KPI Cards */}
      <div className="stats-grid">
        <div 
          className={`stat-card ${activeTab === 'todos' ? 'active' : ''}`}
          onClick={() => setActiveTab('todos')}
        >
          <div className="stat-icon icon-total">
            <BarChart2 size={22} />
          </div>
          <div className="stat-info">
            <h4>Total Contratos</h4>
            <div className="stat-number">{totalCount}</div>
          </div>
        </div>

        <div 
          className={`stat-card ${activeTab === 'Jugadores' ? 'active' : ''}`}
          onClick={() => setActiveTab('Jugadores')}
        >
          <div className="stat-icon icon-jugadores">
            <Users size={22} />
          </div>
          <div className="stat-info">
            <h4>Jugadores</h4>
            <div className="stat-number">{jugadoresCount}</div>
          </div>
        </div>

        <div 
          className={`stat-card ${activeTab === 'Administrativos' ? 'active' : ''}`}
          onClick={() => setActiveTab('Administrativos')}
        >
          <div className="stat-icon icon-admin">
            <Briefcase size={22} />
          </div>
          <div className="stat-info">
            <h4>Administrativos</h4>
            <div className="stat-number">{adminCount}</div>
          </div>
        </div>

        <div 
          className={`stat-card ${activeTab === 'Proveedores' ? 'active' : ''}`}
          onClick={() => setActiveTab('Proveedores')}
        >
          <div className="stat-icon icon-prov">
            <Truck size={22} />
          </div>
          <div className="stat-info">
            <h4>Proveedores</h4>
            <div className="stat-number">{provCount}</div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="main-layout">
        {/* Left Column: Upload & Contract List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Uploader Card */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '600' }}>Analizar Nuevo Contrato</h3>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button 
                  className={`tab-btn ${uploadMode === 'file' ? 'active' : ''}`} 
                  onClick={() => setUploadMode('file')}
                  style={{ fontSize: '12px', padding: '4px 8px' }}
                >
                  Archivo (PDF/DOCX)
                </button>
                <button 
                  className={`tab-btn ${uploadMode === 'text' ? 'active' : ''}`} 
                  onClick={() => setUploadMode('text')}
                  style={{ fontSize: '12px', padding: '4px 8px' }}
                >
                  Texto
                </button>
              </div>
            </div>

            {uploadMode === 'file' ? (
              <div 
                className="dropzone"
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange}
                  accept=".pdf,.docx,.txt"
                  style={{ display: 'none' }}
                />
                <Upload size={32} color="#64748b" style={{ margin: '0 auto 10px' }} />
                <p style={{ fontSize: '14px', fontWeight: '500', color: '#1e293b', marginBottom: '4px' }}>
                  {selectedFile ? selectedFile.name : 'Haz clic o arrastra un contrato aquí'}
                </p>
                <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                  {selectedFile ? `${(selectedFile.size / 1024).toFixed(1)} KB` : 'Formatos soportados: PDF, Word (DOCX), TXT'}
                </p>
              </div>
            ) : (
              <div>
                <textarea
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="Pega aquí el contenido o texto del contrato a clasificar..."
                  style={{
                    width: '100%',
                    height: '140px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color)',
                    padding: '12px',
                    fontSize: '13px',
                    fontFamily: 'inherit',
                    resize: 'vertical',
                    outline: 'none',
                    marginBottom: '10px'
                  }}
                />
                
                {/* Fast sample loader */}
                <div style={{ marginBottom: '12px' }}>
                  <span style={{ fontSize: '11px', color: '#64748b', display: 'block', marginBottom: '4px' }}>
                    Cargar ejemplos de prueba:
                  </span>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {CONTRACT_SAMPLES.map((sample, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => loadSampleContract(sample)}
                        style={{
                          fontSize: '11px',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          border: '1px solid #cbd5e1',
                          background: '#f8fafc',
                          cursor: 'pointer'
                        }}
                      >
                        {sample.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {errorMessage && (
              <div style={{ color: '#ef4444', fontSize: '12px', margin: '10px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <AlertTriangle size={14} />
                <span>{errorMessage}</span>
              </div>
            )}

            <button 
              className="btn-primary" 
              onClick={handleAnalyze} 
              disabled={isAnalyzing}
              style={{ marginTop: '14px' }}
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw size={16} className="spin-animation" /> Analizando con Gemini...
                </>
              ) : (
                <>
                  <ShieldCheck size={16} /> Clasificar & Analizar Contrato
                </>
              )}
            </button>
          </div>

          {/* Repository List */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '600' }}>
                Documentos ({filteredContracts.length})
              </h3>
              <div style={{ position: 'relative', width: '160px' }}>
                <Search size={14} style={{ position: 'absolute', left: '8px', top: '9px', color: '#94a3b8' }} />
                <input 
                  type="text" 
                  placeholder="Buscar..."
                  value={filterSearch}
                  onChange={(e) => setFilterSearch(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '6px 8px 6px 28px',
                    fontSize: '12px',
                    borderRadius: '6px',
                    border: '1px solid var(--border-color)',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            <div className="contracts-list" style={{ maxHeight: '420px', overflowY: 'auto', paddingRight: '4px' }}>
              {filteredContracts.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '30px 10px', color: '#94a3b8', fontSize: '13px' }}>
                  No hay contratos en esta categoría o búsqueda.
                </div>
              ) : (
                filteredContracts.map((c) => (
                  <div 
                    key={c.id} 
                    className={`contract-item ${selectedContract && selectedContract.id === c.id ? 'selected' : ''}`}
                    onClick={() => setSelectedContract(c)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
                        <FileText size={18} color="#2563eb" style={{ flexShrink: 0 }} />
                        <span style={{ fontSize: '13px', fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {c.filename}
                        </span>
                      </div>
                      <button 
                        onClick={(e) => deleteContract(c.id, e)} 
                        title="Eliminar registro"
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#cbd5e1', padding: '2px' }}
                        onMouseOver={(e) => e.currentTarget.style.color = '#ef4444'}
                        onMouseOut={(e) => e.currentTarget.style.color = '#cbd5e1'}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                      {getCategoryBadge(c.analysis.categoria)}
                      <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                        Confianza: {c.analysis.confianza}%
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Detailed Analysis View */}
        <div className="card">
          {selectedContract ? (
            <div>
              {/* Header details */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px', marginBottom: '20px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: '700' }}>{selectedContract.filename}</h2>
                    {getCategoryBadge(selectedContract.analysis.categoria)}
                  </div>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    Analizado el {new Date(selectedContract.analyzedAt).toLocaleString()} • Índice de confianza del modelo: <strong>{selectedContract.analysis.confianza}%</strong>
                  </p>
                </div>
              </div>

              {/* Executive Summary */}
              <div className="detail-section">
                <h4>Resumen Ejecutivo</h4>
                <p style={{ fontSize: '14px', lineHeight: '1.6', background: '#f8fafc', padding: '14px 18px', borderRadius: '10px', border: '1px solid #f1f5f9' }}>
                  {selectedContract.analysis.resumen}
                </p>
              </div>

              {/* Structured Metadata Grid */}
              <div className="detail-section">
                <h4>Términos Contractuales Centrales</h4>
                <div className="key-value-grid">
                  <div>
                    <span style={{ fontSize: '11px', color: '#64748b', display: 'block' }}>Partes Involucradas:</span>
                    <strong style={{ fontSize: '13px' }}>
                      {selectedContract.analysis.partesInvolucradas && selectedContract.analysis.partesInvolucradas.length > 0 
                        ? selectedContract.analysis.partesInvolucradas.join(' / ') 
                        : 'No especificado'}
                    </strong>
                  </div>
                  <div>
                    <span style={{ fontSize: '11px', color: '#64748b', display: 'block' }}>Vigencia / Plazo:</span>
                    <strong style={{ fontSize: '13px' }}>{selectedContract.analysis.vigencia || 'No indicado'}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: '11px', color: '#64748b', display: 'block' }}>Remuneración / Valor:</span>
                    <strong style={{ fontSize: '13px', color: '#059669' }}>{selectedContract.analysis.remuneracionOValor || 'No especificado'}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: '11px', color: '#64748b', display: 'block' }}>Objeto Principal:</span>
                    <strong style={{ fontSize: '13px' }}>{selectedContract.analysis.objetoContrato || 'General'}</strong>
                  </div>
                </div>
              </div>

              {/* Key Clauses */}
              {selectedContract.analysis.clausulasClave && selectedContract.analysis.clausulasClave.length > 0 && (
                <div className="detail-section">
                  <h4>Cláusulas Clave Identificadas</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '10px' }}>
                    {selectedContract.analysis.clausulasClave.map((cl, i) => (
                      <div key={i} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '12px', background: '#ffffff' }}>
                        <strong style={{ fontSize: '13px', color: '#1e293b', display: 'block', marginBottom: '4px' }}>
                          {cl.titulo}
                        </strong>
                        <p style={{ fontSize: '12px', color: '#475569' }}>
                          {cl.descripcion}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Alerts & Risks */}
              {selectedContract.analysis.riesgosOAlertas && selectedContract.analysis.riesgosOAlertas.length > 0 && (
                <div className="detail-section">
                  <h4>Riesgos & Alertas de Atención</h4>
                  {selectedContract.analysis.riesgosOAlertas.map((alerta, i) => (
                    <div key={i} className="pill-alert">
                      ⚠️ {alerta}
                    </div>
                  ))}
                </div>
              )}

              {/* Legal & Administrative Recommendations */}
              {selectedContract.analysis.recomendaciones && selectedContract.analysis.recomendaciones.length > 0 && (
                <div className="detail-section">
                  <h4>Recomendaciones Operativas</h4>
                  {selectedContract.analysis.recomendaciones.map((rec, i) => (
                    <div key={i} className="pill-recom">
                      💡 {rec}
                    </div>
                  ))}
                </div>
              )}

            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '80px 20px', color: '#94a3b8' }}>
              <FileText size={48} style={{ margin: '0 auto 16px', opacity: 0.4 }} />
              <h3>Selecciona un contrato para inspeccionar su análisis</h3>
              <p style={{ fontSize: '13px', marginTop: '6px' }}>
                Podrás revisar su clasificación detallada, partes, cláusulas críticas y recomendaciones de Gemini.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Modal API Key */}
      {showKeyModal && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15, 23, 42, 0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            maxWidth: '480px',
            width: '100%',
            padding: '28px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>
              Configurar Google Gemini API Key
            </h3>
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '16px', lineHeight: '1.5' }}>
              Puedes obtener una clave gratuita en <a href="https://aistudio.google.com/docs/get-started" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', fontWeight: '600' }}>Google AI Studio</a>. La clave se guardará en tu navegador o puedes dejarla como variable de entorno <code>GEMINI_API_KEY</code> en Railway.
            </p>

            <input 
              type="password"
              placeholder="AIzaSy..."
              value={tempApiKey}
              onChange={(e) => setTempApiKey(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '14px',
                fontFamily: 'monospace',
                outline: 'none',
                marginBottom: '18px'
              }}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button 
                onClick={() => setShowKeyModal(false)}
                style={{
                  background: '#f1f5f9',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '500',
                  fontSize: '13px'
                }}
              >
                Cancelar
              </button>
              <button 
                onClick={saveApiKey}
                style={{
                  background: 'var(--primary)',
                  color: 'white',
                  border: 'none',
                  padding: '8px 18px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '13px'
                }}
              >
                Guardar Clave
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin-animation {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
}
