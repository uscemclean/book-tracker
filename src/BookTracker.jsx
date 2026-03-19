import { useState, useEffect } from "react";

const STORAGE_KEY = "booktracker_books_v2";
const GOALS_KEY = "booktracker_goals_v2";

function Ring({ pct, size = 54, stroke = 5, color = "#E8A87C" }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)", display: "block" }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#2A2A35" strokeWidth={stroke} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color}
        strokeWidth={stroke} strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round" style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(.4,2,.6,1)" }} />
    </svg>
  );
}

function BookCard({ book, onEdit, onDelete }) {
  const pct = book.totalPages > 0 ? Math.min(100, Math.round((book.currentPage / book.totalPages) * 100)) : 0;
  const color = pct === 100 ? "#7ED99A" : pct > 60 ? "#E8A87C" : "#F0C97A";
  return (
    <div style={{
      background: "linear-gradient(145deg,#1E1E2A,#252535)", borderRadius: 20, padding: 18,
      marginBottom: 14, boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
      border: "1px solid rgba(255,255,255,0.06)", display: "flex", gap: 14, alignItems: "center",
      position: "relative", overflow: "hidden"
    }}>
      <div style={{ position:"absolute",top:0,left:0,right:0,height:2,
        background:`linear-gradient(90deg,transparent,${color}66,transparent)` }} />
      <div style={{ width:68,height:100,borderRadius:10,overflow:"hidden",flexShrink:0,
        boxShadow:"4px 4px 16px rgba(0,0,0,0.5)",background:"#181820" }}>
        {book.coverUrl
          ? <img src={book.coverUrl} alt={book.title} style={{width:"100%",height:"100%",objectFit:"cover"}}
              onError={e=>{e.target.style.display="none";}} />
          : <div style={{width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center",
              background:"linear-gradient(135deg,#2A2A40,#1A1A28)",fontSize:30,color:"#444"}}>&#128215;</div>
        }
      </div>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ fontFamily:"Georgia,serif",fontSize:14,fontWeight:700,color:"#F0EDE8",
          whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",marginBottom:2 }}>{book.title}</div>
        <div style={{ fontSize:12,color:"#777",fontStyle:"italic",marginBottom:10 }}>{book.author || "Unknown author"}</div>
        <div style={{ background:"#2A2A35",borderRadius:999,height:5,overflow:"hidden",marginBottom:6 }}>
          <div style={{ height:"100%",borderRadius:999,background:`linear-gradient(90deg,${color},${color}BB)`,
            width:`${pct}%`,transition:"width 0.8s cubic-bezier(.4,2,.6,1)" }} />
        </div>
        <div style={{ display:"flex",justifyContent:"space-between" }}>
          <span style={{ fontSize:11,color:"#555" }}>p.{book.currentPage.toLocaleString()} / {book.totalPages.toLocaleString()}</span>
          <span style={{ fontSize:12,fontWeight:800,color }}>{pct}%</span>
        </div>
        {book.note && <div style={{ marginTop:7,fontSize:11,color:"#888",background:"#1A1A26",
          borderRadius:6,padding:"4px 8px",borderLeft:`2px solid ${color}44` }}>{book.note}</div>}
      </div>
      <div style={{ flexShrink:0,position:"relative",width:54,height:54,display:"flex",
        alignItems:"center",justifyContent:"center" }}>
        <Ring pct={pct} size={54} stroke={5} color={color} />
        <div style={{ position:"absolute",fontSize:9,fontWeight:800,color }}>{pct}%</div>
      </div>
      <div style={{ display:"flex",flexDirection:"column",gap:6,flexShrink:0 }}>
        <button onClick={()=>onEdit(book)} style={{ background:"rgba(232,168,124,0.12)",
          border:"1px solid rgba(232,168,124,0.25)",borderRadius:8,color:"#E8A87C",
          fontSize:15,width:32,height:32,cursor:"pointer",display:"flex",
          alignItems:"center",justifyContent:"center" }}>&#9998;</button>
        <button onClick={()=>onDelete(book.id)} style={{ background:"rgba(255,80,80,0.1)",
          border:"1px solid rgba(255,80,80,0.2)",borderRadius:8,color:"#FF6060",
          fontSize:14,width:32,height:32,cursor:"pointer",display:"flex",
          alignItems:"center",justifyContent:"center" }}>&#10005;</button>
      </div>
    </div>
  );
}

function Sheet({ show, onClose, children }) {
  if (!show) return null;
  return (
    <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.75)",zIndex:200,
      display:"flex",alignItems:"flex-end",justifyContent:"center",backdropFilter:"blur(6px)" }}
      onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{
        background:"#1A1A26",borderRadius:"24px 24px 0 0",padding:"20px 20px 36px",
        width:"100%",maxWidth:430,boxShadow:"0 -8px 40px rgba(0,0,0,0.7)",
        border:"1px solid rgba(255,255,255,0.08)",maxHeight:"92vh",overflowY:"auto" }}>
        <div style={{ width:36,height:4,background:"#333",borderRadius:999,margin:"0 auto 18px" }} />
        {children}
      </div>
    </div>
  );
}

function IField({ label, value, onChange, type="text", placeholder="" }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ display:"flex",flexDirection:"column",gap:4 }}>
      {label && <span style={{ fontSize:11,color:"#666",fontWeight:600,textTransform:"uppercase",letterSpacing:0.5 }}>{label}</span>}
      <input type={type} value={value} onChange={onChange} placeholder={placeholder}
        onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
        style={{ background:focused?"#222232":"#1E1E2C",border:`1px solid ${focused?"#E8A87C66":"#2E2E3C"}`,
          borderRadius:12,padding:"11px 14px",color:"#F0EDE8",fontSize:15,outline:"none",
          boxSizing:"border-box",width:"100%",fontFamily:"inherit",transition:"border 0.2s,background 0.2s" }} />
    </div>
  );
}

function StatsScreen({ books }) {
  const done = books.filter(b=>b.totalPages>0&&b.currentPage>=b.totalPages).length;
  const reading = books.length - done;
  const totalPages = books.reduce((s,b)=>s+b.totalPages,0);
  const pagesRead = books.reduce((s,b)=>s+Math.min(b.currentPage,b.totalPages),0);
  const overallPct = totalPages>0 ? Math.round(pagesRead/totalPages*100) : 0;
  const avgPct = books.length>0 ? Math.round(books.reduce((s,b)=>s+(b.totalPages>0?b.currentPage/b.totalPages:0),0)/books.length*100) : 0;
  const longestBook = books.reduce((best,b)=>(!best||b.totalPages>best.totalPages)?b:best, null);
  const mostRead = books.reduce((best,b)=>(!best||b.currentPage>best.currentPage)?b:best, null);
  return (
    <div style={{ padding:"16px 16px 100px" }}>
      <div style={{ fontSize:22,fontWeight:800,color:"#F0EDE8",fontFamily:"Georgia,serif",marginBottom:20 }}>Reading Stats</div>
      {books.length===0 ? (
        <div style={{ textAlign:"center",padding:"60px 20px",color:"#444" }}>
          <div style={{ fontSize:48,marginBottom:12 }}>&#128202;</div>
          <div style={{ color:"#555",fontSize:15 }}>Add books to see your stats</div>
        </div>
      ) : (<>
        <div style={{ background:"linear-gradient(135deg,#1C1C28,#1E1E2C)",borderRadius:20,padding:24,
          marginBottom:14,border:"1px solid rgba(232,168,124,0.1)",display:"flex",gap:20,alignItems:"center" }}>
          <div style={{ position:"relative",width:90,height:90,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
            <Ring pct={overallPct} size={90} stroke={9} color="#E8A87C" />
            <div style={{ position:"absolute",textAlign:"center" }}>
              <div style={{ fontSize:18,fontWeight:900,color:"#E8A87C",lineHeight:1 }}>{overallPct}%</div>
              <div style={{ fontSize:9,color:"#666",marginTop:2 }}>OVERALL</div>
            </div>
          </div>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:13,color:"#888",marginBottom:4 }}>Total Progress</div>
            <div style={{ fontSize:24,fontWeight:900,color:"#F0EDE8" }}>{pagesRead.toLocaleString()}</div>
            <div style={{ fontSize:12,color:"#666" }}>of {totalPages.toLocaleString()} pages</div>
          </div>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14 }}>
          {[
            ["&#128218;","Total Books",books.length,""],
            ["&#9989;","Completed",done,"books"],
            ["&#128214;","In Progress",reading,"books"],
            ["&#128200;","Avg Progress",avgPct+"%","per book"],
          ].map(([icon,label,val,sub],i)=>(
            <div key={i} style={{ background:"#1C1C28",borderRadius:16,padding:"14px 16px",
              border:"1px solid rgba(255,255,255,0.05)" }}>
              <div style={{ fontSize:22,marginBottom:4 }} dangerouslySetInnerHTML={{__html:icon}} />
              <div style={{ fontSize:20,fontWeight:800,color:"#F0EDE8",lineHeight:1 }}>{val}</div>
              <div style={{ fontSize:11,color:"#666",marginTop:2 }}>{label} {sub}</div>
            </div>
          ))}
        </div>
        <div style={{ background:"#1C1C28",borderRadius:20,padding:"16px",
          border:"1px solid rgba(255,255,255,0.05)",marginBottom:14 }}>
          <div style={{ fontSize:12,fontWeight:700,color:"#666",marginBottom:14,textTransform:"uppercase",letterSpacing:0.5 }}>Book Progress</div>
          {books.map(b=>{
            const p=b.totalPages>0?Math.min(100,Math.round(b.currentPage/b.totalPages*100)):0;
            const c=p===100?"#7ED99A":p>50?"#E8A87C":"#F0C97A";
            return (
              <div key={b.id} style={{ marginBottom:12 }}>
                <div style={{ display:"flex",justifyContent:"space-between",marginBottom:4 }}>
                  <span style={{ fontSize:12,color:"#ccc",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",maxWidth:"75%" }}>{b.title}</span>
                  <span style={{ fontSize:12,fontWeight:700,color:c,flexShrink:0 }}>{p}%</span>
                </div>
                <div style={{ background:"#2A2A35",borderRadius:999,height:6,overflow:"hidden" }}>
                  <div style={{ height:"100%",borderRadius:999,background:c,width:`${p}%`,transition:"width 0.8s" }} />
                </div>
              </div>
            );
          })}
        </div>
        {(longestBook||mostRead) && (
          <div style={{ background:"#1C1C28",borderRadius:20,padding:"16px",border:"1px solid rgba(255,255,255,0.05)" }}>
            <div style={{ fontSize:12,fontWeight:700,color:"#666",marginBottom:14,textTransform:"uppercase",letterSpacing:0.5 }}>Highlights</div>
            {longestBook && <div style={{ marginBottom:10 }}>
              <div style={{ fontSize:11,color:"#555" }}>Longest book</div>
              <div style={{ fontSize:14,color:"#F0EDE8",fontWeight:600 }}>{longestBook.title}</div>
              <div style={{ fontSize:12,color:"#E8A87C" }}>{longestBook.totalPages.toLocaleString()} pages</div>
            </div>}
            {mostRead && <div>
              <div style={{ fontSize:11,color:"#555" }}>Most pages read</div>
              <div style={{ fontSize:14,color:"#F0EDE8",fontWeight:600 }}>{mostRead.title}</div>
              <div style={{ fontSize:12,color:"#7ED99A" }}>{mostRead.currentPage.toLocaleString()} pages read</div>
            </div>}
          </div>
        )}
      </>)}
    </div>
  );
}

function GoalsScreen({ books, goals, setGoals }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(goals);
  const booksFinished = books.filter(b=>b.totalPages>0&&b.currentPage>=b.totalPages).length;
  const pagesRead = books.reduce((s,b)=>s+Math.min(b.currentPage,b.totalPages),0);
  const save = () => { setGoals(draft); setEditing(false); };

  const GoalCard = ({ icon, label, current, target, unit, color="#E8A87C" }) => {
    const pct = target>0 ? Math.min(100,Math.round(current/target*100)) : 0;
    return (
      <div style={{ background:"#1C1C28",borderRadius:20,padding:"18px 20px",
        border:"1px solid rgba(255,255,255,0.05)",marginBottom:12 }}>
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12 }}>
          <div style={{ display:"flex",alignItems:"center",gap:10 }}>
            <span style={{ fontSize:24 }} dangerouslySetInnerHTML={{__html:icon}} />
            <div>
              <div style={{ fontSize:14,fontWeight:700,color:"#F0EDE8" }}>{label}</div>
              <div style={{ fontSize:12,color:"#666" }}>
                {current.toLocaleString()} / {target>0?target.toLocaleString():"not set"} {unit}
              </div>
            </div>
          </div>
          <div style={{ position:"relative",width:52,height:52,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
            <Ring pct={pct} size={52} stroke={5} color={color} />
            <div style={{ position:"absolute",fontSize:9,fontWeight:800,color }}>{pct}%</div>
          </div>
        </div>
        <div style={{ background:"#2A2A35",borderRadius:999,height:8,overflow:"hidden" }}>
          <div style={{ height:"100%",borderRadius:999,
            background:`linear-gradient(90deg,${color},${color}BB)`,width:`${pct}%`,
            transition:"width 0.8s cubic-bezier(.4,2,.6,1)" }} />
        </div>
        {target>0 && current>=target
          ? <div style={{ marginTop:8,fontSize:12,color:"#7ED99A",fontWeight:700 }}>&#10003; Goal achieved!</div>
          : target>0 && <div style={{ marginTop:8,fontSize:11,color:"#555" }}>{(target-current).toLocaleString()} {unit} to go</div>
        }
      </div>
    );
  };

  return (
    <div style={{ padding:"16px 16px 100px" }}>
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20 }}>
        <div style={{ fontSize:22,fontWeight:800,color:"#F0EDE8",fontFamily:"Georgia,serif" }}>Goals</div>
        <button onClick={()=>{ setDraft(goals); setEditing(true); }} style={{
          background:"rgba(232,168,124,0.12)",border:"1px solid rgba(232,168,124,0.25)",
          borderRadius:10,color:"#E8A87C",fontSize:13,fontWeight:700,
          padding:"7px 14px",cursor:"pointer" }}>Edit Goals</button>
      </div>
      <GoalCard icon="&#128218;" label="Books to Finish" current={booksFinished} target={goals.booksGoal} unit="books" color="#E8A87C" />
      <GoalCard icon="&#128214;" label="Pages to Read"  current={pagesRead}      target={goals.pagesGoal} unit="pages" color="#7ED99A" />
      <GoalCard icon="&#127775;" label="Books in Library" current={books.length} target={goals.libraryGoal} unit="books" color="#F0C97A" />
      <div style={{ marginTop:8,background:"#1C1C28",borderRadius:20,padding:"16px 20px",
        border:"1px solid rgba(255,255,255,0.05)" }}>
        <div style={{ fontSize:12,fontWeight:700,color:"#666",marginBottom:10,textTransform:"uppercase",letterSpacing:0.5 }}>Motivation</div>
        <div style={{ fontSize:14,color:"#ccc",lineHeight:1.6 }}>
          {booksFinished===0&&"Start reading to make progress on your goals!"}
          {booksFinished===1&&"Great start — you have finished your first book!"}
          {booksFinished>=2&&booksFinished<5&&`${booksFinished} books done — keep the momentum going!`}
          {booksFinished>=5&&`Impressive — ${booksFinished} books completed. You are on a roll!`}
        </div>
      </div>
      <Sheet show={editing} onClose={()=>setEditing(false)}>
        <div style={{ fontSize:17,fontWeight:800,color:"#F0EDE8",fontFamily:"Georgia,serif",marginBottom:18 }}>Set Your Goals</div>
        <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
          <IField label="Books to finish" type="number" value={draft.booksGoal||""}
            onChange={e=>setDraft(d=>({...d,booksGoal:parseInt(e.target.value)||0}))} placeholder="e.g. 12" />
          <IField label="Total pages to read" type="number" value={draft.pagesGoal||""}
            onChange={e=>setDraft(d=>({...d,pagesGoal:parseInt(e.target.value)||0}))} placeholder="e.g. 5000" />
          <IField label="Books to add to library" type="number" value={draft.libraryGoal||""}
            onChange={e=>setDraft(d=>({...d,libraryGoal:parseInt(e.target.value)||0}))} placeholder="e.g. 20" />
          <button onClick={save} style={{ padding:14,borderRadius:14,marginTop:4,
            background:"linear-gradient(135deg,#E8A87C,#D4885C)",border:"none",color:"#fff",
            fontSize:16,fontWeight:800,cursor:"pointer",boxShadow:"0 4px 20px rgba(232,168,124,0.3)" }}>Save Goals</button>
        </div>
      </Sheet>
    </div>
  );
}

export default function App() {
  const [books, setBooks] = useState(()=>{
    try{ const s=localStorage.getItem(STORAGE_KEY); return s?JSON.parse(s):[]; }catch{return [];}
  });
  const [goals, setGoalsState] = useState(()=>{
    try{ const s=localStorage.getItem(GOALS_KEY); return s?JSON.parse(s):{booksGoal:12,pagesGoal:5000,libraryGoal:20}; }
    catch{return {booksGoal:12,pagesGoal:5000,libraryGoal:20};}
  });
  const setGoals = g => { setGoalsState(g); try{localStorage.setItem(GOALS_KEY,JSON.stringify(g));}catch{} };
  useEffect(()=>{ try{localStorage.setItem(STORAGE_KEY,JSON.stringify(books));}catch{} },[books]);

  const [nav, setNav] = useState("library");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({title:"",author:"",totalPages:"",currentPage:"",note:""});
  const [selectedCover, setSelectedCover] = useState(null);
  const [searching, setSearching] = useState(false);
  const [coverResults, setCoverResults] = useState([]);
  const [coverError, setCoverError] = useState("");
  const [activeTab, setActiveTab] = useState("reading");

  const resetForm = () => {
    setForm({title:"",author:"",totalPages:"",currentPage:"",note:""});
    setSelectedCover(null); setCoverResults([]); setCoverError(""); setEditing(null);
  };

  const openAdd = () => { resetForm(); setShowForm(true); };
  const openEdit = book => {
    setEditing(book);
    setForm({title:book.title,author:book.author||"",totalPages:String(book.totalPages),
      currentPage:String(book.currentPage),note:book.note||""});
    setSelectedCover(book.coverUrl?{url:book.coverUrl}:null);
    setCoverResults([]); setCoverError("");
    setShowForm(true);
  };

  const searchCovers = async () => {
    if (!form.title.trim()) return;
    setSearching(true); setCoverResults([]); setCoverError("");
    try {
      const title = form.title.trim();
      const author = form.author.trim();
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514", max_tokens:600,
          system:"You find book cover image URLs. Respond with ONLY a raw JSON array of URL strings. No markdown, no prose, no code fences.",
          tools:[{type:"web_search_20250305",name:"web_search"}],
          messages:[{role:"user",content:
            `Search openlibrary.org/search.json?q=${encodeURIComponent(title+(author?" "+author:""))}&limit=5 and find the cover_i values and ISBNs for "${title}"${author?" by "+author:""}.
Build cover URLs: https://covers.openlibrary.org/b/id/COVER_ID-L.jpg or https://covers.openlibrary.org/b/isbn/ISBN-L.jpg
Return ONLY a JSON array of up to 4 URL strings. Nothing else.`
          }]
        })
      });
      const data = await resp.json();
      const text = (data.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("");
      let urls = [];
      try { const m=text.match(/\[[\s\S]*?\]/); if(m) urls=JSON.parse(m[0]); } catch {}
      const valid = [...new Set(urls.filter(u=>typeof u==="string"&&u.includes("covers.openlibrary.org")))];
      const fallback = `https://covers.openlibrary.org/b/title/${encodeURIComponent(title)}-L.jpg`;
      if (!valid.includes(fallback)) valid.push(fallback);
      const final = valid.slice(0,4);
      setCoverResults(final);
      if (final.length===0) setCoverError("No covers found. Try adjusting the title.");
    } catch { setCoverError("Search failed — please try again."); }
    setSearching(false);
  };

  const saveBook = () => {
    if (!form.title.trim()||!form.totalPages) return;
    const b = { id:editing?editing.id:Date.now(), title:form.title.trim(), author:form.author.trim(),
      totalPages:parseInt(form.totalPages)||0, currentPage:parseInt(form.currentPage)||0,
      note:form.note.trim(), coverUrl:selectedCover?.url||null, addedAt:editing?editing.addedAt:Date.now() };
    setBooks(bs=>editing?bs.map(x=>x.id===editing.id?b:x):[b,...bs]);
    setShowForm(false); resetForm();
  };

  const deleteBook = id => setBooks(bs=>bs.filter(b=>b.id!==id));
  const reading = books.filter(b=>b.currentPage<b.totalPages||b.totalPages===0);
  const done = books.filter(b=>b.totalPages>0&&b.currentPage>=b.totalPages);
  const displayed = activeTab==="reading"?reading:done;
  const totalPct = books.length>0
    ? Math.round(books.reduce((s,b)=>s+(b.totalPages>0?b.currentPage/b.totalPages:0),0)/books.length*100) : 0;
  const pFormPct = form.totalPages&&form.currentPage
    ? Math.min(100,Math.round(parseInt(form.currentPage)/parseInt(form.totalPages)*100)) : 0;

  const NavItem = ({ id, icon, label }) => (
    <div onClick={()=>setNav(id)} style={{ display:"flex",flexDirection:"column",
      alignItems:"center",gap:3,cursor:"pointer",padding:"0 24px" }}>
      <span style={{ fontSize:22,color:nav===id?"#E8A87C":"#3A3A4A" }} dangerouslySetInnerHTML={{__html:icon}} />
      <span style={{ fontSize:10,fontWeight:700,letterSpacing:0.3,color:nav===id?"#E8A87C":"#3A3A4A" }}>{label}</span>
    </div>
  );

  return (
    <div style={{ minHeight:"100vh",background:"#0D0D14",fontFamily:"'Helvetica Neue',Arial,sans-serif",display:"flex",justifyContent:"center" }}>
      <div style={{ width:390,minHeight:"100vh",background:"#13131C",position:"relative",boxShadow:"0 0 80px rgba(0,0,0,0.9)" }}>

        {/* Status bar */}
        <div style={{ height:44,background:"#0E0E16",display:"flex",alignItems:"center",
          justifyContent:"space-between",padding:"0 20px" }}>
          <span style={{ fontSize:13,fontWeight:700,color:"#bbb" }}>9:41</span>
          <div style={{ display:"flex",gap:5,alignItems:"center",color:"#bbb",fontSize:12 }}>
            <span>&#9679;&#9679;&#9679;&#9679;</span>
            <span style={{ fontSize:16 }}>&#9655;</span>
            <span>&#9646;&#9646;&#9646;</span>
          </div>
        </div>

        {/* Library */}
        {nav==="library" && (<>
          <div style={{ padding:"20px 18px 0",background:"linear-gradient(180deg,#0E0E16,#13131C)" }}>
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start" }}>
              <div>
                <div style={{ fontSize:28,fontWeight:900,color:"#F0EDE8",fontFamily:"Georgia,serif",letterSpacing:-0.5 }}>My Library</div>
                <div style={{ fontSize:13,color:"#555",marginTop:2 }}>{books.length} {books.length===1?"book":"books"} tracked</div>
              </div>
              <button onClick={openAdd} style={{ width:42,height:42,borderRadius:14,
                background:"linear-gradient(135deg,#E8A87C,#D4885C)",border:"none",color:"#fff",
                fontSize:24,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",
                boxShadow:"0 4px 16px rgba(232,168,124,0.45)" }}>+</button>
            </div>
            {books.length>0 && (
              <div style={{ marginTop:18,background:"linear-gradient(135deg,#1C1C28,#1E1E2C)",
                borderRadius:18,padding:16,display:"flex",gap:16,alignItems:"center",
                border:"1px solid rgba(232,168,124,0.1)" }}>
                <div style={{ position:"relative",width:64,height:64,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                  <Ring pct={totalPct} size={64} stroke={6} color="#E8A87C" />
                  <div style={{ position:"absolute",fontSize:10,fontWeight:800,color:"#E8A87C" }}>{totalPct}%</div>
                </div>
                <div>
                  <div style={{ fontSize:13,color:"#777" }}>Overall Progress</div>
                  <div style={{ fontSize:20,fontWeight:800,color:"#F0EDE8",marginTop:2 }}>
                    {done.length} <span style={{ fontSize:13,fontWeight:400,color:"#555" }}>completed</span>
                  </div>
                  <div style={{ fontSize:12,color:"#555" }}>{reading.length} currently reading</div>
                </div>
              </div>
            )}
            <div style={{ display:"flex",marginTop:18,background:"#1A1A26",borderRadius:14,padding:4 }}>
              {[["reading","Reading",reading.length],["done","Finished",done.length]].map(([k,l,n])=>(
                <button key={k} onClick={()=>setActiveTab(k)} style={{ flex:1,padding:"10px 0",border:"none",
                  borderRadius:10,background:activeTab===k?"#E8A87C":"transparent",
                  color:activeTab===k?"#fff":"#555",fontSize:14,fontWeight:700,cursor:"pointer",transition:"all 0.2s" }}>
                  {l} ({n})
                </button>
              ))}
            </div>
          </div>
          <div style={{ padding:"14px 14px 100px" }}>
            {displayed.length===0 ? (
              <div style={{ textAlign:"center",padding:"60px 20px" }}>
                <div style={{ fontSize:48,marginBottom:12 }}>&#128215;</div>
                <div style={{ fontSize:15,fontWeight:600,color:"#444" }}>
                  {activeTab==="reading"?"No books yet — tap + to add":"Nothing finished yet"}
                </div>
              </div>
            ) : displayed.map(b=>(
              <BookCard key={b.id} book={b} onEdit={openEdit} onDelete={deleteBook} />
            ))}
          </div>
        </>)}

        {nav==="stats" && <StatsScreen books={books} />}
        {nav==="goals" && <GoalsScreen books={books} goals={goals} setGoals={setGoals} />}

        {/* Bottom nav */}
        <div style={{ position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",
          width:390,background:"rgba(10,10,18,0.97)",backdropFilter:"blur(20px)",
          borderTop:"1px solid rgba(255,255,255,0.05)",
          padding:"10px 0 28px",display:"flex",justifyContent:"center",zIndex:50 }}>
          <NavItem id="library" icon="&#128218;" label="Library" />
          <NavItem id="stats"   icon="&#128202;" label="Stats" />
          <NavItem id="goals"   icon="&#127775;" label="Goals" />
        </div>

        {/* Add/Edit sheet */}
        <Sheet show={showForm} onClose={()=>{ setShowForm(false); resetForm(); }}>
          <div style={{ fontSize:18,fontWeight:800,color:"#F0EDE8",fontFamily:"Georgia,serif",marginBottom:18 }}>
            {editing?"Edit Book":"Add Book"}
          </div>
          {selectedCover?.url && (
            <div style={{ display:"flex",justifyContent:"center",marginBottom:14 }}>
              <img src={selectedCover.url} alt="cover"
                style={{ height:120,borderRadius:12,boxShadow:"0 8px 24px rgba(0,0,0,0.5)",objectFit:"cover" }}
                onError={e=>{e.target.style.display="none";}} />
            </div>
          )}
          <div style={{ display:"flex",flexDirection:"column",gap:12 }}>
            <IField label="Title *" value={form.title} placeholder="Book title"
              onChange={e=>setForm(f=>({...f,title:e.target.value}))} />
            <IField label="Author" value={form.author} placeholder="Author name"
              onChange={e=>setForm(f=>({...f,author:e.target.value}))} />
            <div style={{ display:"flex",gap:10 }}>
              <div style={{ flex:1 }}>
                <IField label="Total Pages *" type="number" value={form.totalPages} placeholder="320"
                  onChange={e=>setForm(f=>({...f,totalPages:e.target.value}))} />
              </div>
              <div style={{ flex:1 }}>
                <IField label="Current Page" type="number" value={form.currentPage} placeholder="0"
                  onChange={e=>setForm(f=>({...f,currentPage:e.target.value}))} />
              </div>
            </div>
            {form.totalPages&&form.currentPage && (
              <div style={{ background:"#1A1A26",borderRadius:10,padding:"10px 14px",display:"flex",alignItems:"center",gap:10 }}>
                <div style={{ flex:1,background:"#2A2A35",borderRadius:999,height:6,overflow:"hidden" }}>
                  <div style={{ height:"100%",borderRadius:999,background:"#E8A87C",width:`${pFormPct}%`,transition:"width 0.5s" }} />
                </div>
                <span style={{ color:"#E8A87C",fontWeight:800,fontSize:14,minWidth:36,textAlign:"right" }}>{pFormPct}%</span>
              </div>
            )}
            <IField label="Note (optional)" value={form.note} placeholder="Where did you leave off?"
              onChange={e=>setForm(f=>({...f,note:e.target.value}))} />

            {form.title.trim() && (
              <button onClick={searchCovers} disabled={searching} style={{
                padding:"12px",borderRadius:12,
                background:searching?"#1E1E2C":"rgba(232,168,124,0.1)",
                border:`1px solid ${searching?"#2E2E3C":"rgba(232,168,124,0.3)"}`,
                color:searching?"#555":"#E8A87C",fontWeight:700,fontSize:14,
                cursor:searching?"default":"pointer" }}>
                {searching?"Searching for covers...":"Find Book Cover"}
              </button>
            )}

            {coverError && <div style={{ fontSize:12,color:"#FF8080",textAlign:"center",padding:"4px 0" }}>{coverError}</div>}

            {coverResults.length>0 && (
              <div>
                <div style={{ fontSize:11,color:"#666",fontWeight:600,textTransform:"uppercase",letterSpacing:0.5,marginBottom:8 }}>
                  Select a cover
                </div>
                <div style={{ display:"flex",gap:10,overflowX:"auto",paddingBottom:6 }}>
                  {coverResults.map((url,i)=>(
                    <div key={i} onClick={()=>setSelectedCover({url})}
                      style={{ flexShrink:0,width:66,height:96,borderRadius:10,overflow:"hidden",
                        border:`2px solid ${selectedCover?.url===url?"#E8A87C":"transparent"}`,
                        cursor:"pointer",background:"#1A1A26",
                        boxShadow:selectedCover?.url===url?"0 0 16px rgba(232,168,124,0.5)":"none",
                        transition:"box-shadow 0.2s,border 0.2s" }}>
                      <img src={url} alt={"Cover "+(i+1)} style={{ width:"100%",height:"100%",objectFit:"cover" }}
                        onError={e=>{ e.target.closest("div").style.display="none"; }} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button onClick={saveBook} disabled={!form.title.trim()||!form.totalPages} style={{
              padding:14,borderRadius:14,marginTop:2,
              background:form.title.trim()&&form.totalPages?"linear-gradient(135deg,#E8A87C,#D4885C)":"#1E1E2C",
              border:"none",color:form.title.trim()&&form.totalPages?"#fff":"#444",
              fontSize:16,fontWeight:800,
              cursor:form.title.trim()&&form.totalPages?"pointer":"default",
              boxShadow:form.title.trim()&&form.totalPages?"0 4px 20px rgba(232,168,124,0.3)":"none" }}>
              {editing?"Save Changes":"Add to Library"}
            </button>
          </div>
        </Sheet>
      </div>
    </div>
  );
}
