import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useSocket } from '../context/SocketContext';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const ROUTES = [
  'Route 1 - Swargate to Katraj',
  'Route 2 - Shivajinagar to Hinjewadi',
  'Route 3 - Pune Station to Wakad',
  'Route 4 - Kothrud to Hadapsar',
  'Route 5 - Deccan to Vishrantwadi',
];

const BUS_STOPS = [
  'Swargate Bus Stop', 'Katraj', 'Shivajinagar', 'Hinjewadi Phase 1',
  'Pune Station', 'Wakad', 'Kothrud Depot', 'Hadapsar', 'Deccan', 'Vishrantwadi',
];

const AdminSimulator = () => {
  const { alerts } = useSocket();
  const [form, setForm] = useState({
    vehicleNumber: 'MH12AB1234',
    route: ROUTES[0],
    busStop: BUS_STOPS[0],
    sensorId: 'SENSOR-01',
    signal: 'HIGH',
    duration: 5,
  });
  const [simulating, setSimulating] = useState(false);
  const [sensorActive, setSensorActive] = useState(false);
  const [log, setLog] = useState([]);
  const [autoMode, setAutoMode] = useState(false);
  const autoRef = useRef(null);
  const logEndRef = useRef(null);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [log]);

  useEffect(() => {
    if (autoMode) {
      autoRef.current = setInterval(() => {
        triggerSimulation(true);
      }, 8000);
    } else {
      clearInterval(autoRef.current);
    }
    return () => clearInterval(autoRef.current);
  }, [autoMode, form]);

  const addLog = (msg, type = 'info') => {
    const time = new Date().toLocaleTimeString('en-IN');
    setLog(prev => [...prev.slice(-30), { msg, type, time }]);
  };

  const triggerSimulation = async (auto = false) => {
    setSimulating(true);
    setSensorActive(true);
    addLog(`[${auto ? 'AUTO' : 'MANUAL'}] Sensor ${form.sensorId} triggered — Vehicle: ${form.vehicleNumber}`, 'warn');
    addLog(`Signal: ${form.signal} | Route: ${form.route}`, 'info');

    try {
      const res = await axios.post(`${API}/challans/simulate`, form);
      addLog(`✅ Challan created: ${res.data.challan.challanNumber}`, 'success');
      addLog(`📡 Admin notification sent via WebSocket`, 'success');
      if (!auto) toast.success(`Simulation sent! Challan: ${res.data.challan.challanNumber}`);
    } catch (err) {
      addLog(`❌ Error: ${err.response?.data?.message || err.message}`, 'error');
      if (!auto) toast.error('Simulation failed');
    } finally {
      setSimulating(false);
      setTimeout(() => setSensorActive(false), 2000);
    }
  };

  const logColors = { info: 'var(--text-dim)', warn: 'var(--gold)', success: 'var(--green)', error: 'var(--red)' };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>IoT / Tinkercad Simulator</h1>
          <p>Simulate vehicle lane intrusion from hardware sensor (Tinkercad)</p>
        </div>
      </div>

      <div className="page-body">
        {/* Tinkercad info */}
        <div style={{ background: 'rgba(41,128,185,0.07)', border: '1px solid rgba(41,128,185,0.3)', borderRadius: 12, padding: 20, marginBottom: 24 }}>
          <h3 style={{ color: '#3498db', marginBottom: 10, fontSize: 16 }}>🔌 Tinkercad / Hardware Integration</h3>
          <p style={{ fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.7 }}>
            Your Tinkercad circuit simulates an IR/ultrasonic sensor at the bus lane. When a vehicle enters the lane, the sensor sends a <strong style={{ color: 'var(--gold)' }}>HIGH signal</strong>.
            Configure your Arduino/Tinkercad to POST to:
          </p>
          <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: 8, padding: 12, margin: '12px 0', fontFamily: 'monospace', fontSize: 12, color: '#27ae60', overflowX: 'auto' }}>
            POST {window.location.origin.replace(':3000', ':5000')}/api/challans/intrusion<br />
            Content-Type: application/json<br />
            {'{'}"vehicleNumber":"MH12AB1234","route":"Route 1","busStop":"Swargate","sensorId":"SENSOR-01","signal":"HIGH","duration":5,"apiKey":"PMPL_IOT_2024"{'}'}
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-dim)' }}>
            ⚡ Use this simulator below to test the complete flow: Sensor → Admin Alert → Review → User Challan → Email
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          {/* Left: Controls */}
          <div>
            <div className="simulator-panel">
              <h3 style={{ fontSize: 18, marginBottom: 4, color: 'var(--green)' }}>🔬 Sensor Control Panel</h3>
              <p style={{ fontSize: 12, color: 'var(--text-dim)', marginBottom: 20 }}>Configure and fire a simulated lane intrusion</p>

              {/* Sensor LED display */}
              <div className="sensor-display">
                <div className={`sensor-led ${sensorActive ? 'active' : ''}`} />
                <div>
                  <div style={{ color: sensorActive ? 'var(--red)' : 'var(--text-dim)', fontWeight: 700, fontSize: 14 }}>
                    {sensorActive ? '⚡ INTRUSION DETECTED' : '◉ MONITORING'}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>
                    Sensor: {form.sensorId} | Signal: {sensorActive ? form.signal : 'LOW'}
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Vehicle Number</label>
                <input className="form-input" value={form.vehicleNumber} onChange={e => set('vehicleNumber', e.target.value.toUpperCase())} placeholder="MH12AB1234" />
              </div>

              <div className="form-group">
                <label className="form-label">Route</label>
                <select className="form-select" value={form.route} onChange={e => set('route', e.target.value)}>
                  {ROUTES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Bus Stop</label>
                  <select className="form-select" value={form.busStop} onChange={e => set('busStop', e.target.value)}>
                    {BUS_STOPS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Sensor ID</label>
                  <select className="form-select" value={form.sensorId} onChange={e => set('sensorId', e.target.value)}>
                    {['SENSOR-01', 'SENSOR-02', 'SENSOR-03', 'SENSOR-04'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Signal Type</label>
                  <select className="form-select" value={form.signal} onChange={e => set('signal', e.target.value)}>
                    <option value="HIGH">HIGH (Intrusion)</option>
                    <option value="LOW">LOW (Clear)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Duration (sec)</label>
                  <input className="form-input" type="number" min={1} max={60} value={form.duration} onChange={e => set('duration', Number(e.target.value))} />
                </div>
              </div>

              <button
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: 13, fontSize: 15, marginBottom: 12 }}
                onClick={() => triggerSimulation(false)}
                disabled={simulating}
              >
                {simulating ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Sending...</> : '🚨 Trigger Lane Intrusion'}
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: 'rgba(0,0,0,0.2)', borderRadius: 8 }}>
                <label style={{ fontSize: 13, color: 'var(--text-dim)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input type="checkbox" checked={autoMode} onChange={e => setAutoMode(e.target.checked)} />
                  Auto-trigger every 8 seconds (stress test)
                </label>
                {autoMode && <span style={{ fontSize: 11, color: 'var(--green)', fontWeight: 600 }}>● RUNNING</span>}
              </div>
            </div>
          </div>

          {/* Right: Log + alerts */}
          <div>
            <div className="card" style={{ marginBottom: 16 }}>
              <h3 style={{ fontSize: 16, marginBottom: 14, color: 'var(--gold)' }}>📡 System Log</h3>
              <div style={{
                background: 'rgba(0,0,0,0.4)',
                borderRadius: 8,
                padding: 14,
                height: 240,
                overflowY: 'auto',
                fontFamily: 'monospace',
                fontSize: 12,
              }}>
                {log.length === 0 && <span style={{ color: 'var(--text-dim)' }}>Waiting for simulation events...</span>}
                {log.map((entry, i) => (
                  <div key={i} style={{ color: logColors[entry.type], marginBottom: 4 }}>
                    <span style={{ color: '#555' }}>[{entry.time}] </span>{entry.msg}
                  </div>
                ))}
                <div ref={logEndRef} />
              </div>
              {log.length > 0 && (
                <button className="btn btn-ghost btn-sm" style={{ marginTop: 10 }} onClick={() => setLog([])}>Clear Log</button>
              )}
            </div>

            {/* Recent alerts */}
            <div className="card">
              <h3 style={{ fontSize: 16, marginBottom: 14 }}>🚨 Live Intrusion Alerts</h3>
              {alerts.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-dim)', fontSize: 13 }}>
                  No live alerts. Trigger a simulation to see real-time alerts here.
                </div>
              ) : (
                alerts.slice(0, 5).map(a => (
                  <div key={a.id} className="alert-banner">
                    <span className="alert-icon">🚨</span>
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--red)', fontSize: 13 }}>{a.vehicleNumber}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>{a.route}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>{a.sensorData?.sensorId} · {new Date(a.timestamp).toLocaleTimeString('en-IN')}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Flow diagram */}
        <div className="card" style={{ marginTop: 24 }}>
          <h3 style={{ fontSize: 16, marginBottom: 16 }}>🔄 System Flow</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 0, overflowX: 'auto', padding: '8px 0' }}>
            {[
              { icon: '🚌', label: 'Bus Lane', sub: 'IR Sensor / Tinkercad' },
              { icon: '📡', label: 'API Trigger', sub: 'POST /api/challans/intrusion' },
              { icon: '🗄️', label: 'MongoDB', sub: 'Challan created (pending)' },
              { icon: '📲', label: 'Admin Alert', sub: 'WebSocket notification' },
              { icon: '🛡️', label: 'Officer Reviews', sub: 'Approve / Reject' },
              { icon: '✅', label: 'Challan Issued', sub: 'User portal updated' },
              { icon: '✉️', label: 'Email Sent', sub: 'Owner notified' },
            ].map((step, i, arr) => (
              <React.Fragment key={step.label}>
                <div style={{ textAlign: 'center', minWidth: 90 }}>
                  <div style={{ fontSize: 24, marginBottom: 6 }}>{step.icon}</div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>{step.label}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-dim)', marginTop: 2 }}>{step.sub}</div>
                </div>
                {i < arr.length - 1 && (
                  <div style={{ fontSize: 20, color: 'var(--gold)', margin: '0 4px', flexShrink: 0 }}>→</div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminSimulator;
