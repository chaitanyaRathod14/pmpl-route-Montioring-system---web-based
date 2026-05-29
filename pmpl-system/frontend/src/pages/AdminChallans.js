import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const ChallanModal = ({ challan, onClose, onAction }) => {
  const [remarks, setRemarks] = useState('');
  const [fineAmount, setFineAmount] = useState(challan.fineAmount || 1000);
  const [loading, setLoading] = useState(false);

  const handleAction = async (action) => {
    setLoading(true);
    try {
      await onAction(challan._id, action, remarks, fineAmount);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>📋 Review Challan</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <span style={{ fontSize: 13, color: 'var(--text-dim)' }}>Challan Number</span>
            <span style={{ color: 'var(--gold)', fontWeight: 700 }}>{challan.challanNumber}</span>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)', borderRadius: 10, padding: 16, marginBottom: 16 }}>
            <h4 style={{ color: 'var(--gold)', marginBottom: 12, fontSize: 14 }}>🚗 Vehicle Details</h4>
            <div className="detail-row"><span className="dl">Vehicle No.</span><span className="dv">{challan.vehicleNumber}</span></div>
            <div className="detail-row"><span className="dl">Owner Name</span><span className="dv">{challan.ownerName || challan.vehicleOwner?.name || '—'}</span></div>
            <div className="detail-row"><span className="dl">Owner Email</span><span className="dv">{challan.ownerEmail || challan.vehicleOwner?.email || '—'}</span></div>
            <div className="detail-row"><span className="dl">Phone</span><span className="dv">{challan.vehicleOwner?.phoneNumber || '—'}</span></div>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)', borderRadius: 10, padding: 16, marginBottom: 16 }}>
            <h4 style={{ color: 'var(--gold)', marginBottom: 12, fontSize: 14 }}>📍 Intrusion Details</h4>
            <div className="detail-row"><span className="dl">Route</span><span className="dv">{challan.intrusionLocation?.route}</span></div>
            <div className="detail-row"><span className="dl">Bus Stop</span><span className="dv">{challan.intrusionLocation?.busStop || '—'}</span></div>
            <div className="detail-row"><span className="dl">Date & Time</span><span className="dv">{new Date(challan.intrusionTime).toLocaleString('en-IN')}</span></div>
            <div className="detail-row"><span className="dl">Sensor ID</span><span className="dv">{challan.sensorData?.sensorId || '—'}</span></div>
            <div className="detail-row"><span className="dl">Signal</span><span className="dv">{challan.sensorData?.signal || '—'}</span></div>
            <div className="detail-row"><span className="dl">Duration</span><span className="dv">{challan.sensorData?.duration ? `${challan.sensorData.duration}s` : '—'}</span></div>
          </div>
        </div>

        {challan.status === 'pending' && (
          <>
            <div className="form-group">
              <label className="form-label">Fine Amount (₹)</label>
              <input
                className="form-input"
                type="number"
                value={fineAmount}
                min={100}
                onChange={e => setFineAmount(Number(e.target.value))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Officer Remarks</label>
              <textarea
                className="form-input"
                rows={3}
                placeholder="Add remarks (optional for approval, recommended for rejection)"
                value={remarks}
                onChange={e => setRemarks(e.target.value)}
                style={{ resize: 'vertical' }}
              />
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-success" style={{ flex: 1, justifyContent: 'center' }} onClick={() => handleAction('approve')} disabled={loading}>
                {loading ? <span className="spinner" style={{ width: 16, height: 16 }} /> : '✅ Approve & Issue Challan'}
              </button>
              <button className="btn btn-danger" style={{ flex: 1, justifyContent: 'center' }} onClick={() => handleAction('reject')} disabled={loading}>
                {loading ? <span className="spinner" style={{ width: 16, height: 16 }} /> : '❌ Reject'}
              </button>
            </div>
            <p style={{ fontSize: 11, color: 'var(--text-dim)', textAlign: 'center', marginTop: 10 }}>
              ✉️ Approving will automatically send a challan email to the vehicle owner
            </p>
          </>
        )}

        {challan.status !== 'pending' && (
          <div style={{ padding: 16, background: 'rgba(255,255,255,0.03)', borderRadius: 10, border: '1px solid var(--border-subtle)' }}>
            <div className="detail-row"><span className="dl">Status</span><span className={`badge badge-${challan.status}`}>{challan.status}</span></div>
            {challan.adminRemarks && <div className="detail-row"><span className="dl">Remarks</span><span className="dv">{challan.adminRemarks}</span></div>}
            {challan.approvedBy && <div className="detail-row"><span className="dl">Processed By</span><span className="dv">{challan.approvedBy?.name}</span></div>}
            {challan.fineAmount && <div className="detail-row"><span className="dl">Fine Amount</span><span className="dv" style={{ color: 'var(--red)', fontWeight: 700 }}>₹{challan.fineAmount.toLocaleString('en-IN')}</span></div>}
            {challan.emailSent && <div className="detail-row"><span className="dl">Email Sent</span><span className="dv" style={{ color: 'var(--green)' }}>✅ {new Date(challan.emailSentAt).toLocaleString('en-IN')}</span></div>}
          </div>
        )}
      </div>
    </div>
  );
};

const AdminChallans = () => {
  const [challans, setChallans] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedChallan, setSelectedChallan] = useState(null);

  const fetchChallans = useCallback(async () => {
    setLoading(true);
    try {
      const params = filter !== 'all' ? `?status=${filter}` : '';
      const res = await axios.get(`${API}/admin/challans/all${params}`);
      setChallans(res.data.challans);
    } catch (err) {
      toast.error('Failed to load challans');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { fetchChallans(); }, [fetchChallans]);

  const handleAction = async (id, action, remarks, fineAmount) => {
    try {
      await axios.put(`${API}/challans/${id}/${action}`, { adminRemarks: remarks, fineAmount });
      toast.success(`Challan ${action === 'approve' ? 'approved! Email sent to owner.' : 'rejected.'}`);
      fetchChallans();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
      throw err;
    }
  };

  const statusFilters = ['all', 'pending', 'approved', 'rejected', 'paid'];

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Challan Management</h1>
          <p>Review intrusion reports and issue challans</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {statusFilters.map(s => (
            <button
              key={s}
              className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setFilter(s)}
              style={{ textTransform: 'capitalize' }}
            >
              {s === 'all' ? '📋 All' : s === 'pending' ? '⏳ Pending' : s === 'approved' ? '✅ Approved' : s === 'rejected' ? '❌ Rejected' : '💳 Paid'}
            </button>
          ))}
        </div>
      </div>

      <div className="page-body">
        {loading ? (
          <div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" style={{ width: 32, height: 32, margin: 'auto' }} /></div>
        ) : challans.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3>No challans found</h3>
            <p>No {filter !== 'all' ? filter : ''} challans in the system yet.</p>
          </div>
        ) : (
          <div className="card">
            <div style={{ marginBottom: 16, fontSize: 13, color: 'var(--text-dim)' }}>
              Showing {challans.length} challan{challans.length !== 1 ? 's' : ''}
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Challan No.</th>
                    <th>Vehicle No.</th>
                    <th>Owner</th>
                    <th>Route</th>
                    <th>Date/Time</th>
                    <th>Fine (₹)</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {challans.map(c => (
                    <tr key={c._id}>
                      <td style={{ color: 'var(--gold)', fontWeight: 600, fontSize: 12 }}>{c.challanNumber}</td>
                      <td><strong>{c.vehicleNumber}</strong></td>
                      <td>
                        <div style={{ fontSize: 13 }}>{c.ownerName || c.vehicleOwner?.name || <span style={{ color: 'var(--text-dim)' }}>Unknown</span>}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>{c.ownerEmail || c.vehicleOwner?.email || ''}</div>
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-dim)', maxWidth: 160 }}>{c.intrusionLocation?.route}</td>
                      <td style={{ fontSize: 12, color: 'var(--text-dim)', whiteSpace: 'nowrap' }}>
                        {new Date(c.intrusionTime).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                      </td>
                      <td style={{ color: c.status === 'pending' ? 'var(--text-dim)' : 'var(--red)', fontWeight: 600 }}>
                        {c.status === 'pending' ? '—' : `₹${c.fineAmount?.toLocaleString('en-IN')}`}
                      </td>
                      <td>
                        {c.emailSent ? (
                          <span style={{ color: 'var(--green)', fontSize: 12 }}>✅ Sent</span>
                        ) : (
                          <span style={{ color: 'var(--text-dim)', fontSize: 12 }}>—</span>
                        )}
                      </td>
                      <td><span className={`badge badge-${c.status}`}>{c.status}</span></td>
                      <td>
                        <button className="btn btn-ghost btn-sm" onClick={() => setSelectedChallan(c)}>
                          {c.status === 'pending' ? '🔍 Review' : '👁 View'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {selectedChallan && (
        <ChallanModal
          challan={selectedChallan}
          onClose={() => setSelectedChallan(null)}
          onAction={handleAction}
        />
      )}
    </>
  );
};

export default AdminChallans;
