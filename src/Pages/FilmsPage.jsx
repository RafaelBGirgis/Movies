import { useState, useEffect } from 'react'
import { Search, Film, Clock, DollarSign, Star, ChevronDown, ChevronUp, X, Flame } from 'lucide-react'

function FilmsPage() {
    const [films, setFilms] = useState([])
    const [query, setQuery] = useState('')
    const [loading, setLoading] = useState(false)
    const [expandedId, setExpandedId] = useState(null)
    const [detailData, setDetailData] = useState(null)
    const [detailLoading, setDetailLoading] = useState(false)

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
        </div>
    )
}

export default FilmsPage