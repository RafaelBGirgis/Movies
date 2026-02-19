import { useState, useEffect } from 'react'
import { Search, Users, UserPlus, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Mail, Phone, MapPin, Film, X } from 'lucide-react'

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
    const [showModal, setShowModal] = useState(false)
    const [formData, setFormData] = useState({ first_name: '', last_name: '', email: '', phone: '', address: '' })
    const [formError, setFormError] = useState('')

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
                                            <td className="card-toggle">
                                                {expandedId === c.customer_id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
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
        </div>
    )
}

export default CustomersPage