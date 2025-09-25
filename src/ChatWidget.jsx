import { useState } from 'react'
import { askBot } from "./api"; // <= rätt relativ väg


export default function ChatWidget({ botName = 'Airlines-bot' }) {
    const [input, setInput] = useState('')
    const [msgs, setMsgs] = useState([
        { role:'assistant', content:`Hej! Jag är ${botName}. Vad vill du göra idag — se lediga flyg, boka, avboka eller kolla dina bokningar?` }
    ])
    const [loading, setLoading] = useState(false)

    async function send() {
        const q = input.trim()
        if (!q) return
        setMsgs(m => [...m, { role:'user', content:q }])
        setInput('')
        setLoading(true)
        try {
            const res = await askBot(q)
            // Backend skickar t.ex. { reply: "..." } eller ren text
            const reply = typeof res.data === 'string' ? res.data : (res.data.reply ?? JSON.stringify(res.data))
            setMsgs(m => [...m, { role:'assistant', content: reply }])
        } catch (e) {
            const msg = e?.response?.data?.message || e?.message || 'Något gick fel.'
            setMsgs(m => [...m, { role:'assistant', content:`(Fel) ${msg}` }])
        } finally {
            setLoading(false)
        }
    }

    function onKeyDown(e){
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault(); send()
        }
    }

    return (
        <div style={wrap}>
            <div style={head}>💬 {botName}</div>
            <div style={log}>
                {msgs.map((m, i) => (
                    <div key={i} style={bubble(m.role)}>
                        <div style={{whiteSpace:'pre-wrap'}}>{m.content}</div>
                    </div>
                ))}
                {loading && <div style={bubble('assistant')}>Skriver…</div>}
            </div>
            <div style={inputRow}>
        <textarea
            placeholder="Skriv ett meddelande…"
            value={input}
            onChange={e=>setInput(e.target.value)}
            onKeyDown={onKeyDown}
            style={ta}
        />
                <button onClick={send} disabled={loading || !input.trim()} style={btn}>Skicka</button>
            </div>
        </div>
    )
}

const wrap = { border:'1px solid #e5e7eb', borderRadius:12, overflow:'hidden', display:'flex', flexDirection:'column', height:420, background:'#fff' }
const head = { padding:'10px 12px', background:'#111827', color:'#fff', fontWeight:600, fontSize:14 }
const log = { flex:1, padding:12, overflowY:'auto', background:'#f9fafb' }
const inputRow = { display:'flex', gap:8, padding:10, borderTop:'1px solid #e5e7eb', background:'#fff' }
const ta = { flex:1, height:60, resize:'none', padding:10, border:'1px solid #e5e7eb', borderRadius:8, outline:'none' }
const btn = { padding:'10px 14px', border:'1px solid #111827', borderRadius:8, background:'#111827', color:'#fff', cursor:'pointer' }
const bubble = (role) => ({
    maxWidth:'80%',
    padding:'10px 12px',
    borderRadius:12,
    margin:'8px 0',
    background: role === 'user' ? '#dbeafe' : '#ffffff',
    border:'1px solid #e5e7eb',
    alignSelf: role === 'user' ? 'flex-end' : 'flex-start',
})
