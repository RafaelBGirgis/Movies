import { useState, useEffect } from 'react'
import { Film, User, Clock, DollarSign, Star, ChevronDown, ChevronUp, TrendingUp, Flame } from 'lucide-react'

function LandingPage() {
  const [activeTab, setActiveTab] = useState('films')
  const [topFilms, setTopFilms] = useState([])
  const [topActors, setTopActors] = useState([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState(null)
  const [detailData, setDetailData] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)

  useEffect(() => {
    Promise.all([
      fetch('/api/films/top').then(r => r.json()),
      fetch('/api/actors/top').then(r => r.json())
    ])
      .then(([films, actors]) => {
        setTopFilms(films)
        setTopActors(actors)
        setLoading(false)
      })
      .catch(err => { console.error(err); setLoading(false) })
  }, [])

  const switchTab = (tab) => {
    setActiveTab(tab)
    setExpandedId(null)
    setDetailData(null)
  }

  const toggleFilmDetail = (filmId) => {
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

  const toggleActorDetail = (actorId) => {
    if (expandedId === actorId) {
      setExpandedId(null)
      setDetailData(null)
      return
    }
    setExpandedId(actorId)
    setDetailLoading(true)
    fetch(`/api/actors/${actorId}`)
      .then(r => r.json())
      .then(data => { setDetailData(data); setDetailLoading(false) })
      .catch(() => setDetailLoading(false))
  }

  if (loading) return <div className="loading"><div className="spinner"></div>Loading...</div>

  return (
    <div className="landing-page">
      <div className="hero-section">
        <div className="hero-glow"></div>
        <h1><Flame size={36} className="hero-icon" /> Top 5</h1>
        <p>The all-time favorites at IBurnDVDs</p>
      </div>

      <div className="toggle-container">
        <button className={`toggle-btn ${activeTab === 'films' ? 'active' : ''}`} onClick={() => switchTab('films')}>
          <Film size={18} /> Films
        </button>
        <button className={`toggle-btn ${activeTab === 'actors' ? 'active' : ''}`} onClick={() => switchTab('actors')}>
          <User size={18} /> Actors
        </button>
      </div>

      {activeTab === 'films' && (
        <div className="cards-grid">
          {topFilms.map((film, index) => (
            <div key={film.film_id} className="card-wrapper fade-in" style={{ animationDelay: `${index * 0.08}s` }}>
              <div className={`top-card ${expandedId === film.film_id ? 'expanded' : ''}`} onClick={() => toggleFilmDetail(film.film_id)}>
                <div className="rank-badge">#{index + 1}</div>
                <div className="card-icon"><Film size={44} color="#B59B06" /></div>
                <div className="card-info">
                  <h3>{film.title}</h3>
                  <p className="card-meta">{film.release_year} · {film.rating} · {film.genre}</p>
                  <p className="rental-count"><Flame size={14} /> {film.rental_count} rentals</p>
                </div>
                <div className="card-toggle">
                  {expandedId === film.film_id ? <ChevronUp size={22} /> : <ChevronDown size={22} />}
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
                        <span className="stat"><Star size={16} /> {detailData.rental_count} rentals</span>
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
          ))}
        </div>
      )}

      {activeTab === 'actors' && (
        <div className="cards-grid">
          {topActors.map((actor, index) => (
            <div key={actor.actor_id} className="card-wrapper fade-in" style={{ animationDelay: `${index * 0.08}s` }}>
              <div className={`top-card ${expandedId === actor.actor_id ? 'expanded' : ''}`} onClick={() => toggleActorDetail(actor.actor_id)}>
                <div className="rank-badge">#{index + 1}</div>
                <div className="card-icon"><div className="actor-avatar-sm"><User size={26} /></div></div>
                <div className="card-info">
                  <h3>{actor.first_name} {actor.last_name}</h3>
                  <p className="card-meta">{actor.film_count} films</p>
                  <p className="rental-count"><Flame size={14} /> {actor.rental_count} total rentals</p>
                </div>
                <div className="card-toggle">
                  {expandedId === actor.actor_id ? <ChevronUp size={22} /> : <ChevronDown size={22} />}
                </div>
              </div>
              <div className={`detail-panel ${expandedId === actor.actor_id ? 'open' : ''}`}>
                {expandedId === actor.actor_id && (
                  detailLoading ? <p className="loading-sm"><div className="spinner-sm"></div></p> : detailData ? (
                    <div className="detail-content fade-in">
                      <h4>Top Rented Films</h4>
                      {detailData.top_films && detailData.top_films.length > 0 ? (
                        <div className="actor-films-list">
                          {detailData.top_films.map((f, i) => (
                            <div key={f.film_id} className="actor-film-row fade-in" style={{ animationDelay: `${i * 0.06}s` }}>
                              <Film size={16} color="#B59B06" />
                              <span className="actor-film-title">{f.title}</span>
                              <span className="actor-film-meta">{f.release_year}</span>
                              <span className="actor-film-rentals">{f.rental_count} rentals</span>
                            </div>
                          ))}
                        </div>
                      ) : <p className="no-results">No rental data.</p>}
                    </div>
                  ) : null
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default LandingPage