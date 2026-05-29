import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const ChallanDetailModal = ({ challan, onClose, onPay }) => {
  const [paying, setPaying] = useState(false);

  const handlePay = async () => {
    setPaying(true);
    try {
      await onPay(challan._id);
      onClose();
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>📄 Challan Details</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Header with challan number */}
        <div style={{
          background: 'linear-gradient(135deg, var(--navy), #1b2c3e)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: '16px 20px',
          marginBottom: 20,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: 1 }}>Challan Number</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--gold)', fontFamily: 'Rajdhani', letterSpacing: 1 }}>
              {challan.challanNumber}
            </div>
          </div>
          <span className={`badge badge-${challan.status}`} style={{ fontSize: 13 }}>{challan.status.toUpperCase()}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
          <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 10, padding: 16, border: '1px solid var(--border-subtle)' }}>
            <h4 style={{ color: 'var(--gold)', marginBottom: 12, fontSize: 13 }}>🚗 Vehicle Info</h4>
            <div className="detail-row"><span className="dl">Vehicle No.</span><span className="dv">{challan.vehicleNumber}</span></div>
            <div className="detail-row"><span className="dl">Violation</span><span className="dv">{challan.violationType}</span></div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 10, padding: 16, border: '1px solid var(--border-subtle)' }}>
            <h4 style={{ color: 'var(--gold)', marginBottom: 12, fontSize: 13 }}>📍 Location</h4>
            <div className="detail-row"><span className="dl">Route</span><span className="dv">{challan.intrusionLocation?.route}</span></div>
            <div className="detail-row"><span className="dl">Bus Stop</span><span className="dv">{challan.intrusionLocation?.busStop || '—'}</span></div>
          </div>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 10, padding: 16, border: '1px solid var(--border-subtle)', marginBottom: 16 }}>
          <h4 style={{ color: 'var(--gold)', marginBottom: 12, fontSize: 13 }}>⏱️ Timeline</h4>
          <div className="detail-row"><span className="dl">Incident Time</span><span className="dv">{new Date(challan.intrusionTime).toLocaleString('en-IN')}</span></div>
          {challan.approvedAt && <div className="detail-row"><span className="dl">Approved On</span><span className="dv">{new Date(challan.approvedAt).toLocaleString('en-IN')}</span></div>}
          {challan.approvedBy && <div className="detail-row"><span className="dl">Approved By</span><span className="dv">Officer {challan.approvedBy?.name}</span></div>}
          {challan.paidAt && <div className="detail-row"><span className="dl">Paid On</span><span className="dv" style={{ color: 'var(--green)' }}>{new Date(challan.paidAt).toLocaleString('en-IN')}</span></div>}
          {challan.emailSent && <div className="detail-row"><span className="dl">Email Sent</span><span className="dv" style={{ color: 'var(--green)' }}>✅ Yes</span></div>}
        </div>

        {challan.adminRemarks && (
          <div style={{ background: 'rgba(240,165,0,0.05)', border: '1px solid var(--border)', borderRadius: 8, padding: 14, marginBottom: 16 }}>
            <div style={{ fontSize: 12, color: 'var(--text-dim)', marginBottom: 4 }}>Officer Remarks</div>
            <div style={{ fontSize: 14, color: 'var(--text)' }}>{challan.adminRemarks}</div>
          </div>
        )}

        {/* Fine amount */}
        <div style={{ textAlign: 'center', padding: '16px', background: challan.status === 'paid' ? 'rgba(39,174,96,0.08)' : 'rgba(231,76,60,0.08)', borderRadius: 10, border: `1px solid ${challan.status === 'paid' ? 'rgba(39,174,96,0.3)' : 'rgba(231,76,60,0.3)'}`, marginBottom: 20 }}>
          <div style={{ fontSize: 12, color: 'var(--text-dim)', marginBottom: 4 }}>FINE AMOUNT</div>
          <div style={{ fontSize: 36, fontWeight: 800, fontFamily: 'Rajdhani', color: challan.status === 'paid' ? 'var(--green)' : 'var(--red)' }}>
            ₹{challan.fineAmount?.toLocaleString('en-IN')}
          </div>
          {challan.status === 'paid' && <div style={{ fontSize: 13, color: 'var(--green)', marginTop: 4 }}>✅ Payment Cleared</div>}
        </div>

        {challan.status === 'approved' && (
          <button
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: 13, fontSize: 15 }}
            onClick={handlePay}
            disabled={paying}
          >
            {paying ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Processing...</> : `💳 Pay ₹${challan.fineAmount?.toLocaleString('en-IN')} Now`}
          </button>
        )}
      </div>
    </div>
  );
};

const UserChallans = () => {
  const { user } = useAuth();
  const { userNotifications } = useSocket();
  const [challans, setChallans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const fetchChallans = async () => {
    try {
      const res = await axios.get(`${API}/challans`);
      setChallans(res.data.challans);
    } catch {
      toast.error('Failed to load challans');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchChallans(); }, [userNotifications]);

  const handlePay = async (id) => {
    try {
      await axios.put(`${API}/challans/${id}/pay`);
      toast.success('Payment recorded successfully!');
      fetchChallans();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
      throw err;
    }
  };

  const totalFine = challans.reduce((s, c) => s + (c.fineAmount || 0), 0);
  const totalUnpaid = challans.filter(c => c.status === 'approved').reduce((s, c) => s + (c.fineAmount || 0), 0);

  return (
    <>
      <div className="page-header">
        <div>
          <h1>My Challans</h1>
          <p>Vehicle: {user?.vehicleNumber} — All issued challans</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          {totalUnpaid > 0 && (
            <div style={{ color: 'var(--red)', fontWeight: 700, fontSize: 16 }}>
              Outstanding: ₹{totalUnpaid.toLocaleString('en-IN')}
            </div>
          )}
          <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 2 }}>
            Total fines: ₹{totalFine.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      <div className="page-body">
        {loading ? (
          <div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" style={{ width: 32, height: 32, margin: 'auto' }} /></div>
        ) : challans.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎉</div>
            <h3>No challans issued</h3>
            <p>Your vehicle has no violations. Stay safe and follow traffic rules!</p>
          </div>
        ) : (
          <div>
            {challans.map(c => (
              <div key={c._id} className="challan-card">
                <div className="challan-header">
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--text-dim)', marginBottom: 2 }}>Challan Number</div>
                    <div style={{ fontWeight: 700, color: 'var(--gold)', fontFamily: 'Rajdhani', fontSize: 16, letterSpacing: 0.5 }}>
                      {c.challanNumber}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className={`badge badge-${c.status}`}>{c.status.toUpperCase()}</span>
                    {c.emailSent && <div style={{ fontSize: 11, color: 'var(--green)', marginTop: 4 }}>✉️ Email received</div>}
                  </div>
                </div>
                <div className="challan-body">
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 14 }}>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-dim)', marginBottom: 3 }}>VEHICLE</div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{c.vehicleNumber}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-dim)', marginBottom: 3 }}>LOCATION</div>
                      <div style={{ fontSize: 13 }}>{c.intrusionLocation?.route}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-dim)', marginBottom: 3 }}>DATE</div>
                      <div style={{ fontSize: 13 }}>{new Date(c.intrusionTime).toLocaleDateString('en-IN')}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ fontSize: 22, fontWeight: 800, fontFamily: 'Rajdhani', color: c.status === 'paid' ? 'var(--green)' : 'var(--red)' }}>
                      ₹{c.fineAmount?.toLocaleString('en-IN')}
                      {c.status === 'paid' && <span style={{ fontSize: 12, fontWeight: 400, marginLeft: 6 }}>PAID</span>}
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => setSelected(c)}>View Details</button>
                      {c.status === 'approved' && (
                        <button className="btn btn-primary btn-sm" onClick={() => setSelected(c)}>💳 Pay Now</button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selected && (
        <ChallanDetailModal
          challan={selected}
          onClose={() => setSelected(null)}
          onPay={handlePay}
        />
      )}
    </>
  );
};

export default UserChallans;
