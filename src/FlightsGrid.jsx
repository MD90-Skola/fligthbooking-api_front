import { useEffect, useState } from 'react'
import { getFlights } from '../api'

export default function FlightsGrid() {
    const [flights, setFlights] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        getFlights()
            .then(res => setFlights(res.data))
            .catch(err => setError(err?.response?.data || 'Kunde inte hämta flyg'))
            .finally(() => setLoading(false))
    }, [])

    if (loading) return <p>Hämtar flyg…</p>
    if (error) return <p style={{color:'crimson'}}>Fel: {String(error)}</p>
    if (!flights.length) return <p>Inga flyg hittades.</p>

    return (
        <div style={grid}>
            {flights.map(f => (
                <div key={f.id} style={card}>
                    <div style={{fontSize:14, opacity:.7, marginBottom:6}}>#{f.flightNumber}</div>
                    <h3 style={{margin:'0 0 4px'}}>{f.destination}</h3>
                    <div style={row}><b>Avgång:</b>&nbsp;<span>{formatDT(f.departureTime)}</span></div>
                    <div style={row}><b>Ankomst:</b>&nbsp;<span>{formatDT(f.arrivalTime)}</span></div>
                    <div style={row}><b>Pris:</b>&nbsp;<span>{f.price} €</span></div>
                    <div style={badge(f.status)}>{f.status}</div>
                </div>
            ))}
        </div>
    )
}

const grid = {
    display:'grid',
    gridTemplateColumns:'repeat(auto-fill, minmax(260px, 1fr))',
    gap:'16px',
    marginTop:'16px'
}
const card = {
    border:'1px solid #e5e7eb',
    borderRadius:12,
    padding:16,
    boxShadow:'0 2px 8px rgba(0,0,0,.04)',
    background:'#fff'
}
const row = { display:'flex', alignItems:'center', margin:'6px 0' }
const badge = (status) => ({
    marginTop:10,
    fontSize:12,
    padding:'4px 8px',
    borderRadius:999,
    width:'fit-content',
    background: status === 'AVAILABLE' ? '#e6ffed' : '#ffeaea',
    color: status === 'AVAILABLE' ? '#056b33' : '#a30000',
    border: `1px solid ${status === 'AVAILABLE' ? '#b7f7c9' : '#ffcccc'}`
})
function formatDT(dt) {
    // funkar både för ISO och redan formaterade strängar
    try { return new Date(dt).toLocaleString() } catch { return dt }
}
