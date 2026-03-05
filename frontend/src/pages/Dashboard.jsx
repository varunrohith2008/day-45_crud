import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Dashboard = () => {
    const [items, setItems] = useState([]);
    const [formData, setFormData] = useState({ title: '', content: '' });
    const [editId, setEditId] = useState(null);
    const [error, setError] = useState('');
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');

        if (!token) {
            navigate('/login');
            return;
        }

        if (userData) {
            setUser(JSON.parse(userData));
        }

        fetchItems();
    }, [navigate]);

    const fetchItems = async () => {
        try {
            const token = localStorage.getItem('token');
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
            const res = await axios.get(`${API_URL}/api/items`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setItems(res.data);
        } catch (err) {
            console.error('Error fetching items:', err);
            if (err.response?.status === 401) {
                handleLogout();
            }
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!formData.title || !formData.content) {
            setError('Title and Content are required.');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

            if (editId) {
                await axios.put(`${API_URL}/api/items/${editId}`, formData, config);
                setEditId(null);
            } else {
                await axios.post(`${API_URL}/api/items`, formData, config);
            }

            setFormData({ title: '', content: '' });
            fetchItems();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to save item');
        }
    };

    const handleEdit = (item) => {
        setFormData({ title: item.title, content: item.content });
        setEditId(item._id);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this item? This action is permanent!')) {
            try {
                const token = localStorage.getItem('token');
                const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
                await axios.delete(`${API_URL}/api/items/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                fetchItems();
            } catch (err) {
                console.error('Error deleting item', err);
                setError('Failed to delete item.');
            }
        }
    };

    return (
        <div className="container" style={{ padding: '2rem' }}>
            <nav className="glass-panel" style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 2rem' }}>
                <div className="nav-brand">CRUD</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    {user && <span>Welcome, <strong>{user.name}</strong></span>}
                    <button className="btn btn-danger" onClick={handleLogout}>Logout</button>
                </div>
            </nav>

            <div style={{ display: 'grid', gridTemplateColumns: 'revert', gap: '2rem', '@media(minWidth: 768px)': { gridTemplateColumns: '1fr 2fr' } }}>
                <div className="glass-panel" style={{ gridColumn: '1 / 2' }}>
                    <h2 style={{ marginBottom: '1.5rem' }}>{editId ? 'Edit Item' : 'Create New Item'}</h2>

                    {error && <div className="error-message" style={{ marginBottom: '1rem', padding: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', borderLeft: '4px solid var(--danger)', borderRadius: '4px' }}>{error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Title</label>
                            <input
                                type="text"
                                className="form-control"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                placeholder="Item Title"
                            />
                        </div>

                        <div className="form-group">
                            <label>Content</label>
                            <textarea
                                className="form-control"
                                value={formData.content}
                                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                placeholder="Item Details..."
                                rows="4"
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                                {editId ? 'Update' : 'Save'} Item
                            </button>
                            {editId && (
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => { setEditId(null); setFormData({ title: '', content: '' }); }}
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                <div className="glass-panel" style={{ gridColumn: '2 / 3' }}>
                    <h2 style={{ marginBottom: '1.5rem' }}>Your Items</h2>

                    {items.length === 0 ? (
                        <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem 0' }}>No items found. Create one to get started!</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {items.map(item => (
                                <div key={item._id} className="item-card" style={{ padding: '1.5rem', background: 'rgba(15, 23, 42, 0.4)', borderRadius: '8px', border: '1px solid var(--surface-border)' }}>
                                    <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--text)' }}>{item.title}</h3>
                                    <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', whiteSpace: 'pre-wrap' }}>{item.content}</p>

                                    <div className="card-actions">
                                        <button className="btn btn-primary" onClick={() => handleEdit(item)} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>Edit</button>
                                        <button className="btn btn-danger" onClick={() => handleDelete(item._id)} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>Delete</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
