import { useState, useEffect } from 'react'
import { Search, Film, Clock, DollarSign, ChevronDown, ChevronUp, X, Flame, ShoppingCart, User, CheckCircle } from 'lucide-react'

function FilmsPage() {
    const [films, setFilms] = useState([])
    const [query, setQuery] = useState('')
    const [loading, setLoading] = useState(false)
    const [expandedId, setExpandedId] = useState(null)
    const [detailData, setDetailData] = useState(null)
    const [detailLoading, setDetailLoading] = useState(false)

    const [rentModal, setRentModal] = useState(false)
    const [rentFilm, setRentFilm] = useState(null)
    const [customerQuery, setCustomerQuery] = useState('')
    const [customerResults, setCustomerResults] = useState([])
    const [customerSearchLoading, setCustomerSearchLoading] = useState(false)
    const [selectedCustomer, setSelectedCustomer] = useState(null)
    const [rentLoading, setRentLoading] = useState(false)
    const [rentSuccess, setRentSuccess] = useState(false)
    const [rentError, setRentError] = useState('')

    const searchFilms = (q) => {
        setLoading(true)
        setExpandedId(null)
        setDetailData(null)
        fetch(`/api/films/search?q=${encodeURIComponent(q)}`)
            .then(res => res.json())
            .then(data => { setFilms(data); setLoading(false) })
            .catch(err => { console.error(err); setLoading(false) })
    }

    useEffect(() => { searchFilms('') }, [])

    const handleSearch = (e) => {
        e.preventDefault()
        searchFilms(query)
    }

    const clearSearch = () => {
        setQuery('')
        searchFilms('')
    }

    const toggleDetail = (filmId) => {
        if (expandedId === filmId) {
            setExpandedId(null)
            setDetailData(null)
            return
        }
        setExpandedId(filmId)
        setDetailLoading(true)
        fetch(`/api/films/${filmId}`)
            .then(r => r.json())
            .then(data => { setDetailData(data); setDetailLoading(false) })
            .catch(() => setDetailLoading(false))
    }

    const openRentModal = (e, film) => {
        e.stopPropagation()
        setRentFilm(film)
        setRentModal(true)
        setCustomerQuery('')
        setCustomerResults([])
        setSelectedCustomer(null)
        setRentSuccess(false)
        setRentError('')
    }

    const closeRentModal = () => {
        setRentModal(false)
        setRentFilm(null)
        setSelectedCustomer(null)
        setCustomerQuery('')
        setCustomerResults([])
        setRentSuccess(false)
        setRentError('')
    }

    const searchCustomers = (q) => {
        if (!q.trim()) { setCustomerResults([]); return }
        setCustomerSearchLoading(true)
        fetch(`/api/customers?q=${encodeURIComponent(q)}&per_page=5&page=1`)
            .then(r => r.json())
            .then(data => { setCustomerResults(data.customers || []); setCustomerSearchLoading(false) })
            .catch(() => setCustomerSearchLoading(false))
    }

    const handleCustomerQueryChange = (e) => {
        const val = e.target.value
        setCustomerQuery(val)
        setSelectedCustomer(null)
        searchCustomers(val)
    }

    const handleRent = () => {
        if (!selectedCustomer) { setRentError('Please select a customer.'); return }
        setRentLoading(true)
        setRentError('')
        fetch('/api/rentals', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ customer_id: selectedCustomer.customer_id, film_id: rentFilm.film_id })
        })
            .then(r => r.json())
            .then(data => {
                setRentLoading(false)
                if (data.error) { setRentError(data.error) }
                else { setRentSuccess(true) }
            })
            .catch(() => { setRentLoading(false); setRentError('Failed to create rental.') })
    }

    return (
        <div className="films-page">
            <h1><Film size={30} /> Browse Films</h1>
            <p className="page-subtitle">Search by film name, actor, or genre</p>

            <form onSubmit={handleSearch} className="search-bar">
                <Search size={20} className="search-icon" />
                <input
                    type="text"
                    placeholder="Search by title, actor, or genre..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
                {query && (
                    <button type="button" className="btn-clear" onClick={clearSearch}><X size={18} /></button>
                )}
                <button type="submit">Search</button>
            </form>

            <p className="result-count">{films.length} film{films.length !== 1 ? 's' : ''} found</p>

            {loading ? (
                <div className="loading"><div className="spinner"></div>Searching...</div>
            ) : (
                <div className="cards-grid">
                    {films.length === 0 ? (
                        <div className="empty-state fade-in">
                            <Film size={48} color="#333" />
                            <p>No films found. Try a different search.</p>
                        </div>
                    ) : (
                        films.map((film, index) => (
                            <div key={film.film_id} className="card-wrapper fade-in" style={{ animationDelay: `${Math.min(index * 0.03, 0.5)}s` }}>
                                <div className={`film-card ${expandedId === film.film_id ? 'expanded' : ''}`} onClick={() => toggleDetail(film.film_id)}>
                                    <Film size={22} color="#B59B06" />
                                    <div className="card-info">
                                        <h3>{film.title}</h3>
                                        <span className="card-meta">{film.release_year} · {film.rating} · {film.genre}</span>
                                    </div>
                                    <span className="film-price">${film.rental_rate}</span>
                                    <button className="btn-rent" onClick={(e) => openRentModal(e, film)} title="Rent this film">
                                        <ShoppingCart size={15} /> Rent
                                    </button>
                                    <div className="card-toggle">
                                        {expandedId === film.film_id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                    </div>
                                </div>
                                <div className={`detail-panel ${expandedId === film.film_id ? 'open' : ''}`}>
                                    {expandedId === film.film_id && (
                                        detailLoading ? <p className="loading-sm"><div className="spinner-sm"></div></p> : detailData ? (
                                            <div className="detail-content fade-in">
                                                <p className="detail-desc">{detailData.description}</p>
                                                <div className="detail-stats">
                                                    <span className="stat"><Clock size={16} /> {detailData.length} min</span>
                                                    <span className="stat"><DollarSign size={16} /> ${detailData.rental_rate}</span>
                                                    <span className="stat"><Flame size={16} /> {detailData.rental_count} rentals</span>
                                                </div>
                                                {detailData.special_features && <p className="detail-features">{detailData.special_features}</p>}
                                                {detailData.actors && detailData.actors.length > 0 && (
                                                    <div className="detail-cast">
                                                        <h4>Cast</h4>
                                                        <div className="actors-list">
                                                            {detailData.actors.map((a, i) => (
                                                                <span key={a.actor_id} className="actor-tag fade-in" style={{ animationDelay: `${i * 0.04}s` }}>
                                                                    {a.first_name} {a.last_name}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ) : null
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {rentModal && (
                <div className="modal-overlay" onClick={closeRentModal}>
                    <div className="modal fade-in" onClick={(e) => e.stopPropagation()}>
                        {rentSuccess ? (
                            <div className="rent-success fade-in">
                                <CheckCircle size={52} color="#4caf50" />
                                <h2>Rented!</h2>
                                <p>
                                    <strong>{rentFilm?.title}</strong> has been rented to{' '}
                                    <strong>{selectedCustomer?.first_name} {selectedCustomer?.last_name}</strong>.
                                </p>
                                <button className="btn-primary" onClick={closeRentModal}>Done</button>
                            </div>
                        ) : (
                            <>
                                <h2><ShoppingCart size={22} color="#B59B06" /> Rent Film</h2>
                                <p className="modal-film-title"><Film size={16} color="#B59B06" /> {rentFilm?.title}</p>
                                {rentError && <div className="form-error">{rentError}</div>}
                                <div className="form-group" style={{ marginTop: '1rem' }}>
                                    <label>Search Customer</label>
                                    <input
                                        placeholder="Name or customer ID..."
                                        value={customerQuery}
                                        onChange={handleCustomerQueryChange}
                                        autoFocus
                                    />
                                </div>
                                {customerSearchLoading && <div className="loading-sm"><div className="spinner-sm"></div></div>}
                                {!selectedCustomer && customerResults.length > 0 && (
                                    <div className="customer-dropdown fade-in">
                                        {customerResults.map(c => (
                                            <div key={c.customer_id} className="customer-option"
                                                onClick={() => { setSelectedCustomer(c); setCustomerQuery(`${c.first_name} ${c.last_name}`); setCustomerResults([]) }}>
                                                <span className="id-badge">{c.customer_id}</span>
                                                <span>{c.first_name} {c.last_name}</span>
                                                <span className="option-email">{c.email}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {selectedCustomer && (
                                    <div className="selected-customer fade-in">
                                        <User size={16} color="#B59B06" />
                                        <span><strong>{selectedCustomer.first_name} {selectedCustomer.last_name}</strong> — ID {selectedCustomer.customer_id}</span>
                                        <button className="btn-clear" onClick={() => { setSelectedCustomer(null); setCustomerQuery('') }}><X size={14} /></button>
                                    </div>
                                )}
                                <div className="form-actions" style={{ marginTop: '1.5rem' }}>
                                    <button className="btn-secondary" onClick={closeRentModal}>Cancel</button>
                                    <button className="btn-primary" onClick={handleRent} disabled={!selectedCustomer || rentLoading}>
                                        {rentLoading ? 'Processing...' : 'Confirm Rental'}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}

export default FilmsPage