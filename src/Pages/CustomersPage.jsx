import { useState, useEffect } from 'react'
import { Search, Users, UserPlus, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Mail, Phone, MapPin, Film, X, Pencil, Trash2, RotateCcw } from 'lucide-react'

function CustomersPage() {
    const [customers, setCustomers] = useState([])
    const [total, setTotal] = useState(0)
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [query, setQuery] = useState('')
    const [loading, setLoading] = useState(false)
    const [expandedId, setExpandedId] = useState(null)
    const [detailData, setDetailData] = useState(null)
    const [detailLoading, setDetailLoading] = useState(false)

    // Add customer modal
    const [showModal, setShowModal] = useState(false)
    const [formData, setFormData] = useState({ first_name: '', last_name: '', email: '', phone: '', address: '' })
    const [formError, setFormError] = useState('')

    // Edit customer modal
    const [editModal, setEditModal] = useState(false)
    const [editData, setEditData] = useState(null)
    const [editError, setEditError] = useState('')

    // Delete confirmation
    const [deleteTarget, setDeleteTarget] = useState(null)
    const [deleteLoading, setDeleteLoading] = useState(false)

    const fetchCustomers = (p, q) => {
        setLoading(true)
        setExpandedId(null)
        setDetailData(null)
        fetch(`/api/customers?page=${p}&per_page=5&q=${encodeURIComponent(q)}`)
            .then(r => r.json())
            .then(data => {
                setCustomers(data.customers)
                setTotal(data.total)
                setPage(data.page)
                setTotalPages(data.total_pages)
                setLoading(false)
            })
            .catch(err => { console.error(err); setLoading(false) })
    }

    useEffect(() => { fetchCustomers(1, '') }, [])

    const handleSearch = (e) => {
        e.preventDefault()
        fetchCustomers(1, query)
    }

    const clearSearch = () => {
        setQuery('')
        fetchCustomers(1, '')
    }

    const toggleDetail = (customerId) => {
        if (expandedId === customerId) {
            setExpandedId(null)
            setDetailData(null)
            return
        }
        setExpandedId(customerId)
        setDetailLoading(true)
        fetch(`/api/customers/${customerId}`)
            .then(r => r.json())
            .then(data => { setDetailData(data); setDetailLoading(false) })
            .catch(() => setDetailLoading(false))
    }

    // ADD CUSTOMER
    const handleAddCustomer = () => {
        if (!formData.first_name || !formData.last_name) {
            setFormError('First name and last name are required.')
            return
        }
        fetch('/api/customers', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        })
            .then(r => r.json())
            .then(() => {
                setShowModal(false)
                setFormData({ first_name: '', last_name: '', email: '', phone: '', address: '' })
                setFormError('')
                fetchCustomers(page, query)
            })
            .catch(() => setFormError('Failed to add customer.'))
    }

    // EDIT CUSTOMER
    const openEditModal = (e, customer) => {
        e.stopPropagation()
        // Strip city from address for editing (address stored as "addr, city")
        const addrParts = customer.address ? customer.address.split(', ') : ['']
        setEditData({
            customer_id: customer.customer_id,
            first_name: customer.first_name,
            last_name: customer.last_name,
            email: customer.email || '',
            phone: customer.phone || '',
            address: addrParts[0] || ''
        })
        setEditError('')
        setEditModal(true)
    }

    const handleEditCustomer = () => {
        if (!editData.first_name || !editData.last_name) {
            setEditError('First name and last name are required.')
            return
        }
        fetch(`/api/customers/${editData.customer_id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(editData)
        })
            .then(r => r.json())
            .then((updated) => {
                setEditModal(false)
                setEditData(null)
                // Refresh list and detail if open
                fetchCustomers(page, query)
                if (expandedId === editData.customer_id) {
                    setDetailData(prev => prev ? { ...prev, ...updated } : prev)
                }
            })
            .catch(() => setEditError('Failed to update customer.'))
    }

    // DELETE CUSTOMER
    const handleDelete = (e, customer) => {
        e.stopPropagation()
        setDeleteTarget(customer)
    }

    const confirmDelete = () => {
        if (!deleteTarget) return
        setDeleteLoading(true)
        fetch(`/api/customers/${deleteTarget.customer_id}`, { method: 'DELETE' })
            .then(r => r.json())
            .then(() => {
                setDeleteLoading(false)
                setDeleteTarget(null)
                if (expandedId === deleteTarget.customer_id) {
                    setExpandedId(null)
                    setDetailData(null)
                }
                // Go to prev page if last item on page
                const newPage = customers.length === 1 && page > 1 ? page - 1 : page
                fetchCustomers(newPage, query)
            })
            .catch(() => { setDeleteLoading(false); setDeleteTarget(null) })
    }

    // MARK RETURNED
    const handleReturn = (e, rentalId) => {
        e.stopPropagation()
        fetch(`/api/rentals/${rentalId}/return`, { method: 'PUT' })
            .then(r => r.json())
            .then(() => {
                // Reload detail panel
                if (expandedId) {
                    fetch(`/api/customers/${expandedId}`)
                        .then(r => r.json())
                        .then(data => setDetailData(data))
                }
            })
    }

    return (
        <div className="customers-page">
            <div className="page-header">
                <h1><Users size={30} /> Customers</h1>
                <button className="btn-primary" onClick={() => setShowModal(true)}>
                    <UserPlus size={18} /> Add Customer
                </button>
            </div>
            <p className="page-subtitle">Search by customer ID, first name, or last name</p>

            <form onSubmit={handleSearch} className="search-bar">
                <Search size={20} className="search-icon" />
                <input type="text" placeholder="Search by ID, first name, or last name..." value={query} onChange={(e) => setQuery(e.target.value)} />
                {query && <button type="button" className="btn-clear" onClick={clearSearch}><X size={18} /></button>}
                <button type="submit">Search</button>
            </form>

            <p className="result-count">{total} customer{total !== 1 ? 's' : ''} found</p>

            {loading ? (
                <div className="loading"><div className="spinner"></div>Loading...</div>
            ) : (
                <>
                    <div className="customer-table fade-in">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Status</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {customers.map((c, index) => (
                                    <tbody key={c.customer_id} className="customer-row-group">
                                        <tr
                                            className={`customer-row ${expandedId === c.customer_id ? 'row-expanded' : ''}`}
                                            onClick={() => toggleDetail(c.customer_id)}
                                            style={{ animationDelay: `${index * 0.05}s` }}
                                        >
                                            <td><span className="id-badge">{c.customer_id}</span></td>
                                            <td className="name-cell">{c.first_name} {c.last_name}</td>
                                            <td>{c.email || '—'}</td>
                                            <td>{c.phone || '—'}</td>
                                            <td><span className={`status-badge ${c.active ? 'active' : 'inactive'}`}>{c.active ? 'Active' : 'Inactive'}</span></td>
                                            <td className="row-actions" onClick={(e) => e.stopPropagation()}>
                                                <button className="btn-icon btn-edit" title="Edit customer" onClick={(e) => openEditModal(e, c)}>
                                                    <Pencil size={15} />
                                                </button>
                                                <button className="btn-icon btn-delete" title="Delete customer" onClick={(e) => handleDelete(e, c)}>
                                                    <Trash2 size={15} />
                                                </button>
                                                <span className="card-toggle" onClick={(e) => { e.stopPropagation(); toggleDetail(c.customer_id) }}>
                                                    {expandedId === c.customer_id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                                </span>
                                            </td>
                                        </tr>
                                        {expandedId === c.customer_id && (
                                            <tr className="detail-row">
                                                <td colSpan="6" className="customer-detail-cell">
                                                    {detailLoading ? (
                                                        <div className="loading-sm"><div className="spinner-sm"></div></div>
                                                    ) : detailData ? (
                                                        <div className="customer-detail-panel fade-in">
                                                            <div className="customer-info-grid">
                                                                <div className="info-item"><Mail size={16} color="#B59B06" /> {detailData.email || 'N/A'}</div>
                                                                <div className="info-item"><Phone size={16} color="#B59B06" /> {detailData.phone || 'N/A'}</div>
                                                                <div className="info-item"><MapPin size={16} color="#B59B06" /> {detailData.address || 'N/A'}</div>
                                                            </div>

                                                            <h4>Current Rentals ({detailData.rentals?.filter(r => !r.return_date).length || 0})</h4>
                                                            {detailData.rentals?.filter(r => !r.return_date).length > 0 ? (
                                                                <div className="rental-list">
                                                                    {detailData.rentals.filter(r => !r.return_date).map(r => (
                                                                        <div key={r.rental_id} className="rental-item current">
                                                                            <Film size={16} color="#B59B06" />
                                                                            <span>{r.title}</span>
                                                                            <span className="rental-date">Rented: {new Date(r.rental_date).toLocaleDateString()}</span>
                                                                            <span className="status-badge active">Out</span>
                                                                            <button
                                                                                className="btn-return"
                                                                                title="Mark as returned"
                                                                                onClick={(e) => handleReturn(e, r.rental_id)}
                                                                            >
                                                                                <RotateCcw size={13} /> Return
                                                                            </button>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            ) : <p className="no-results-sm">No current rentals.</p>}

                                                            <h4>Past Rentals ({detailData.rentals?.filter(r => r.return_date).length || 0})</h4>
                                                            {detailData.rentals?.filter(r => r.return_date).length > 0 ? (
                                                                <div className="rental-list">
                                                                    {detailData.rentals.filter(r => r.return_date).slice(0, 10).map(r => (
                                                                        <div key={r.rental_id} className="rental-item">
                                                                            <Film size={16} />
                                                                            <span>{r.title}</span>
                                                                            <span className="rental-date">{new Date(r.rental_date).toLocaleDateString()} → {new Date(r.return_date).toLocaleDateString()}</span>
                                                                            <span className="status-badge returned">Returned</span>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            ) : <p className="no-results-sm">No past rentals.</p>}
                                                        </div>
                                                    ) : null}
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="pagination">
                        <button disabled={page <= 1} onClick={() => fetchCustomers(page - 1, query)}>
                            <ChevronLeft size={16} /> Prev
                        </button>
                        <span>Page {page} of {totalPages}</span>
                        <button disabled={page >= totalPages} onClick={() => fetchCustomers(page + 1, query)}>
                            Next <ChevronRight size={16} />
                        </button>
                    </div>
                </>
            )}

            {/* ADD CUSTOMER MODAL */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal fade-in" onClick={(e) => e.stopPropagation()}>
                        <h2><UserPlus size={22} color="#B59B06" /> Add New Customer</h2>
                        {formError && <div className="form-error">{formError}</div>}
                        <div className="add-form">
                            <div className="form-row">
                                <div className="form-group">
                                    <label>First Name *</label>
                                    <input value={formData.first_name} onChange={(e) => setFormData({ ...formData, first_name: e.target.value })} placeholder="John" />
                                </div>
                                <div className="form-group">
                                    <label>Last Name *</label>
                                    <input value={formData.last_name} onChange={(e) => setFormData({ ...formData, last_name: e.target.value })} placeholder="Doe" />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="john@example.com" />
                            </div>
                            <div className="form-group">
                                <label>Phone</label>
                                <input value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="555-0123" />
                            </div>
                            <div className="form-group">
                                <label>Address</label>
                                <input value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} placeholder="123 Main St" />
                            </div>
                            <div className="form-actions">
                                <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button className="btn-primary" onClick={handleAddCustomer}>Add Customer</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* EDIT CUSTOMER MODAL */}
            {editModal && editData && (
                <div className="modal-overlay" onClick={() => setEditModal(false)}>
                    <div className="modal fade-in" onClick={(e) => e.stopPropagation()}>
                        <h2><Pencil size={22} color="#B59B06" /> Edit Customer</h2>
                        {editError && <div className="form-error">{editError}</div>}
                        <div className="add-form">
                            <div className="form-row">
                                <div className="form-group">
                                    <label>First Name *</label>
                                    <input value={editData.first_name} onChange={(e) => setEditData({ ...editData, first_name: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>Last Name *</label>
                                    <input value={editData.last_name} onChange={(e) => setEditData({ ...editData, last_name: e.target.value })} />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input type="email" value={editData.email} onChange={(e) => setEditData({ ...editData, email: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Phone</label>
                                <input value={editData.phone} onChange={(e) => setEditData({ ...editData, phone: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Address</label>
                                <input value={editData.address} onChange={(e) => setEditData({ ...editData, address: e.target.value })} />
                            </div>
                            <div className="form-actions">
                                <button className="btn-secondary" onClick={() => setEditModal(false)}>Cancel</button>
                                <button className="btn-primary" onClick={handleEditCustomer}>Save Changes</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* DELETE CONFIRMATION MODAL */}
            {deleteTarget && (
                <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
                    <div className="modal modal-sm fade-in" onClick={(e) => e.stopPropagation()}>
                        <Trash2 size={36} color="#e05252" style={{ margin: '0 auto 0.75rem', display: 'block' }} />
                        <h2 style={{ textAlign: 'center' }}>Delete Customer?</h2>
                        <p style={{ textAlign: 'center', color: '#aaa', margin: '0.5rem 0 1.5rem' }}>
                            This will permanently remove <strong>{deleteTarget.first_name} {deleteTarget.last_name}</strong> and all their rental history.
                        </p>
                        <div className="form-actions">
                            <button className="btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
                            <button className="btn-danger" onClick={confirmDelete} disabled={deleteLoading}>
                                {deleteLoading ? 'Deleting...' : 'Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default CustomersPage