import { Film, Tv, Star, Popcorn, Clapperboard, Monitor } from 'lucide-react'
function Card({ title, image, description }) {
  return (
    <div className="card">
      <Film size={100} color="#B59B06" />
      <div className="card-body">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </div>
  )
}

export default Card