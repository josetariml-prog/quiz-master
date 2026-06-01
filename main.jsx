import { useState, useEffect, useRef, useCallback } from "react";

const ADMIN_USER = {
  id: "admin-1", name: "Mr. Joseph Sir", email: "josetariml@gmail.com",
  role: "admin", password: "admin2024", approved: true,
  createdAt: new Date().toISOString()
};

const SUBJECTS = ["Physics", "Chemistry", "Biology", "Mathematics", "Geography"];
const SUBJECT_META = {
  Physics:     { icon: "ti-atom",        color: "#2563eb", bg: "#eff6ff", text: "#1e40af" },
  Chemistry:   { icon: "ti-flask",       color: "#7c3aed", bg: "#f5f3ff", text: "#5b21b6" },
  Biology:     { icon: "ti-dna",         color: "#059669", bg: "#ecfdf5", text: "#065f46" },
  Mathematics: { icon: "ti-math",        color: "#dc2626", bg: "#fef2f2", text: "#991b1b" },
  Geography:   { icon: "ti-world",       color: "#d97706", bg: "#fffbeb", text: "#92400e" },
};

const GRADE_MAP = (p) => p>=90?"A+":p>=80?"A":p>=70?"B":p>=60?"C":p>=50?"D":"F";
const GRADE_COLOR = (g) => g.startsWith("A")?"#059669":g==="B"?"#2563eb":g==="C"?"#d97706":g==="D"?"#f97316":"#dc2626";

const SAMPLE_QUESTIONS_BY_SUBJECT = {
  Physics: [
    { id:"sq1", text:"What is Newton's First Law of Motion?", type:"text", correctAnswer:"An object at rest remains at rest, and an object in motion continues in motion with constant velocity unless acted upon by a net external force.", marks:10 },
    { id:"sq2", text:"What is the formula for kinetic energy?", type:"text", correctAnswer:"KE = ½mv², where m is mass in kg and v is velocity in m/s.", marks:10 },
    { id:"sq3", text:"Which unit measures electrical resistance?", type:"mcq", options:["Ampere","Volt","Ohm","Watt"], correctAnswer:"Ohm", marks:10 },
  ],
  Chemistry: [
    { id:"sq4", text:"What is the chemical formula for water?", type:"mcq", options:["H2O","CO2","NaCl","O2"], correctAnswer:"H2O", marks:10 },
    { id:"sq5", text:"Define an acid according to the Brønsted-Lowry definition.", type:"text", correctAnswer:"An acid is a substance that donates a proton (H⁺ ion) to another substance.", marks:10 },
  ],
  Biology: [
    { id:"sq6", text:"What is the powerhouse of the cell?", type:"mcq", options:["Nucleus","Mitochondria","Ribosome","Golgi body"], correctAnswer:"Mitochondria", marks:10 },
    { id:"sq7", text:"Explain the process of photosynthesis briefly.", type:"text", correctAnswer:"Photosynthesis is the process by which green plants use sunlight, water, and carbon dioxide to produce glucose and oxygen: 6CO₂ + 6H₂O + light energy → C₆H₁₂O₆ + 6O₂.", marks:15 },
  ],
  Mathematics: [
    { id:"sq8", text:"What is the quadratic formula?", type:"text", correctAnswer:"x = (-b ± √(b²-4ac)) / 2a, where ax² + bx + c = 0.", marks:10 },
    { id:"sq9", text:"What is the value of π (pi) to 5 decimal places?", type:"mcq", options:["3.14159","3.14160","3.14151","3.14195"], correctAnswer:"3.14159", marks:10 },
  ],
  Geography: [
    { id:"sq10", text:"What is the capital of Tanzania?", type:"mcq", options:["Dar es Salaam","Dodoma","Mwanza","Arusha"], correctAnswer:"Dodoma", marks:10 },
    { id:"sq11", text:"Explain the difference between climate and weather.", type:"text", correctAnswer:"Weather refers to short-term atmospheric conditions in a specific area, while climate describes the average weather patterns of a region over a long period (typically 30 years or more).", marks:15 },
  ],
};

const SAMPLE_QUIZZES = [
  {
    id:"quiz-1", title:"Physics: Motion & Forces", subject:"Physics",
    teacherId:"admin-1", teacherName:"Mr. Joseph Sir",
    timeLimit:30, questions: SAMPLE_QUESTIONS_BY_SUBJECT.Physics,
    totalMarks:30, createdAt:new Date().toISOString(), active:true, description:"Test your knowledge on Newton's Laws and basic mechanics."
  },
  {
    id:"quiz-2", title:"Biology Fundamentals", subject:"Biology",
    teacherId:"admin-1", teacherName:"Mr. Joseph Sir",
    timeLimit:25, questions: SAMPLE_QUESTIONS_BY_SUBJECT.Biology,
    totalMarks:25, createdAt:new Date().toISOString(), active:true, description:"Explore cell biology and photosynthesis."
  },
];

function formatTime(s) {
  if (s == null) return "--:--";
  const m = Math.floor(s/60), sec = s%60;
  return `${String(m).padStart(2,"0")}:${String(sec).padStart(2,"0")}`;
}

function Avatar({ name, size=36, role }) {
  const initials = name?.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase() || "??";
  const colors = { admin:"#f59e0b", teacher:"#2563eb", student:"#059669" };
  const bg = colors[role] || "#6b7280";
  return (
    <div style={{ width:size, height:size, borderRadius:"50%", background:bg,
      display:"flex", alignItems:"center", justifyContent:"center",
      color:"#fff", fontWeight:600, fontSize:size*0.35, flexShrink:0 }}>
      {initials}
    </div>
  );
}

function Badge({ children, color="#2563eb", small }) {
  return (
    <span style={{ background:color+"18", color, border:`1px solid ${color}33`,
      borderRadius:20, padding: small?"2px 8px":"4px 12px",
      fontSize: small?11:12, fontWeight:500, whiteSpace:"nowrap" }}>
      {children}
    </span>
  );
}

function Card({ children, style={}, onClick }) {
  return (
    <div onClick={onClick}
      style={{ background:"#fff", border:"1px solid #e5e7eb", borderRadius:12,
        padding:"20px 24px", ...style,
        cursor: onClick?"pointer":"default",
        transition:"box-shadow 0.15s, transform 0.15s",
      }}
      onMouseEnter={onClick ? e=>{e.currentTarget.style.boxShadow="0 4px 16px rgba(0,0,0,0.08)"; e.currentTarget.style.transform="translateY(-1px)"} : null}
      onMouseLeave={onClick ? e=>{e.currentTarget.style.boxShadow="none"; e.currentTarget.style.transform="none"} : null}
    >
      {children}
    </div>
  );
}

function Btn({ children, onClick, variant="primary", disabled, small, icon, full, style={} }) {
  const base = {
    display:"inline-flex", alignItems:"center", justifyContent:"center", gap:6,
    padding: small?"6px 14px":"10px 20px", borderRadius:8, fontWeight:500,
    fontSize: small?13:14, cursor: disabled?"not-allowed":"pointer",
    border:"none", transition:"all 0.15s", opacity: disabled?0.55:1,
    width: full?"100%":undefined, ...style
  };
  const styles = {
    primary: { background:"#1d4ed8", color:"#fff" },
    secondary: { background:"#f3f4f6", color:"#374151", border:"1px solid #e5e7eb" },
    success: { background:"#059669", color:"#fff" },
    danger:  { background:"#dc2626", color:"#fff" },
    warning: { background:"#d97706", color:"#fff" },
    ghost:   { background:"transparent", color:"#6b7280", border:"1px solid #e5e7eb" },
  };
  return (
    <button onClick={disabled?null:onClick} style={{...base,...styles[variant]}}
      onMouseEnter={!disabled ? e=>{ e.currentTarget.style.filter="brightness(1.1)"; } : null}
      onMouseLeave={!disabled ? e=>{ e.currentTarget.style.filter="none"; } : null}
    >
      {icon && <i className={`ti ${icon}`} style={{fontSize:15}} aria-hidden="true" />}
      {children}
    </button>
  );
}

function Input({ label, type="text", value, onChange, placeholder, required, style={} }) {
  return (
    <div style={{ marginBottom:16 }}>
      {label && <label style={{ display:"block", marginBottom:6, fontWeight:500, fontSize:13, color:"#374151" }}>{label}{required&&<span style={{color:"#dc2626"}}> *</span>}</label>}
      <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
        style={{ width:"100%", padding:"10px 12px", border:"1px solid #d1d5db", borderRadius:8,
          fontSize:14, outline:"none", background:"#fff", color:"#111827", boxSizing:"border-box", ...style }}
        onFocus={e=>e.target.style.borderColor="#2563eb"}
        onBlur={e=>e.target.style.borderColor="#d1d5db"}
      />
    </div>
  );
}

function Select({ label, value, onChange, options, style={} }) {
  return (
    <div style={{ marginBottom:16 }}>
      {label && <label style={{ display:"block", marginBottom:6, fontWeight:500, fontSize:13, color:"#374151" }}>{label}</label>}
      <select value={value} onChange={e=>onChange(e.target.value)}
        style={{ width:"100%", padding:"10px 12px", border:"1px solid #d1d5db", borderRadius:8,
          fontSize:14, outline:"none", background:"#fff", color:"#111827", boxSizing:"border-box", ...style }}>
        {options.map(o => <option key={o.value||o} value={o.value||o}>{o.label||o}</option>)}
      </select>
    </div>
  );
}

function Notification({ msg, type }) {
  const colors = { success:"#059669", error:"#dc2626", info:"#2563eb", warning:"#d97706" };
  const icons = { success:"ti-circle-check", error:"ti-circle-x", info:"ti-info-circle", warning:"ti-alert-triangle" };
  return (
    <div style={{ position:"fixed", top:20, right:20, zIndex:9999,
      background:"#fff", border:`1px solid ${colors[type]}40`, borderLeft:`4px solid ${colors[type]}`,
      borderRadius:10, padding:"12px 18px", display:"flex", alignItems:"center", gap:10,
      boxShadow:"0 4px 20px rgba(0,0,0,0.12)", maxWidth:360, animation:"slideIn 0.3s ease" }}>
      <i className={`ti ${icons[type]}`} style={{ color:colors[type], fontSize:18 }} />
      <span style={{ fontSize:13, color:"#374151" }}>{msg}</span>
    </div>
  );
}

// ============ LANDING PAGE ============
function LandingPage({ onLogin, onRegister }) {
  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg, #0f1f3d 0%, #1e3a6e 50%, #0f1f3d 100%)", fontFamily:"'Segoe UI', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Inter:wght@400;500;600&display=swap');
        @keyframes slideIn { from{transform:translateX(20px);opacity:0} to{transform:translateX(0);opacity:1} }
        @keyframes floatUp { from{transform:translateY(30px);opacity:0} to{transform:translateY(0);opacity:1} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.6} }
        .subject-card:hover { transform:translateY(-4px) !important; box-shadow:0 12px 30px rgba(0,0,0,0.3) !important; }
      `}</style>

      {/* Header */}
      <div style={{ padding:"20px 40px", display:"flex", justifyContent:"space-between", alignItems:"center", borderBottom:"1px solid rgba(255,255,255,0.1)" }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ width:44, height:44, background:"#f59e0b", borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center" }}>
            <i className="ti ti-school" style={{ color:"#fff", fontSize:22 }} />
          </div>
          <div>
            <div style={{ color:"#fff", fontFamily:"'Playfair Display', serif", fontSize:18, fontWeight:700, lineHeight:1 }}>QUIZ MASTER</div>
            <div style={{ color:"#f59e0b", fontSize:11, letterSpacing:2, marginTop:2 }}>NA MR. JOSEPH SIR</div>
          </div>
        </div>
        <div style={{ display:"flex", gap:12 }}>
          <Btn onClick={onLogin} variant="ghost" style={{ color:"#fff", borderColor:"rgba(255,255,255,0.3)" }}>Login</Btn>
          <Btn onClick={onRegister} style={{ background:"#f59e0b", color:"#1a1a1a" }}>Register</Btn>
        </div>
      </div>

      {/* Hero */}
      <div style={{ textAlign:"center", padding:"80px 40px 60px", animation:"floatUp 0.8s ease" }}>
        <div style={{ background:"rgba(245,158,11,0.15)", color:"#f59e0b", border:"1px solid rgba(245,158,11,0.3)", borderRadius:20, display:"inline-block", padding:"6px 18px", fontSize:13, marginBottom:24, letterSpacing:1 }}>
          🎓 AI-POWERED EDUCATIONAL PLATFORM
        </div>
        <h1 style={{ fontFamily:"'Playfair Display', serif", fontSize:"clamp(36px,6vw,72px)", color:"#fff", margin:"0 0 20px", lineHeight:1.1 }}>
          Quiz Master<br/><span style={{ color:"#f59e0b" }}>na Mr. Joseph Sir</span>
        </h1>
        <p style={{ color:"rgba(255,255,255,0.7)", fontSize:18, maxWidth:560, margin:"0 auto 40px", lineHeight:1.6 }}>
          A smart quiz platform for students & teachers — with AI-powered grading, instant feedback, and progress tracking.
        </p>
        <div style={{ display:"flex", gap:16, justifyContent:"center", flexWrap:"wrap" }}>
          <Btn onClick={onRegister} style={{ background:"#f59e0b", color:"#1a1a1a", padding:"14px 32px", fontSize:16 }} icon="ti-rocket">Get Started Free</Btn>
          <Btn onClick={onLogin} variant="ghost" style={{ color:"#fff", borderColor:"rgba(255,255,255,0.4)", padding:"14px 32px", fontSize:16 }}>Sign In</Btn>
        </div>
      </div>

      {/* Subjects */}
      <div style={{ padding:"0 40px 60px" }}>
        <h2 style={{ textAlign:"center", color:"rgba(255,255,255,0.6)", fontSize:13, letterSpacing:3, marginBottom:24, fontWeight:400 }}>5 SUBJECTS COVERED</h2>
        <div style={{ display:"flex", gap:16, justifyContent:"center", flexWrap:"wrap" }}>
          {SUBJECTS.map(s => (
            <div key={s} className="subject-card" style={{ background:"rgba(255,255,255,0.08)", border:"1px solid rgba(255,255,255,0.15)", borderRadius:12, padding:"20px 24px", textAlign:"center", transition:"all 0.2s", cursor:"default", minWidth:120 }}>
              <i className={`ti ${SUBJECT_META[s].icon}`} style={{ fontSize:28, color:SUBJECT_META[s].color, display:"block", marginBottom:8 }} />
              <div style={{ color:"#fff", fontSize:13, fontWeight:500 }}>{s}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div style={{ padding:"0 40px 60px", display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))", gap:20, maxWidth:900, margin:"0 auto" }}>
        {[
          { icon:"ti-brain", title:"AI Grading", desc:"Instant AI-powered answer evaluation with detailed explanations and scores." },
          { icon:"ti-chart-line", title:"Progress Tracking", desc:"Monitor student performance over multiple quizzes with visual reports." },
          { icon:"ti-shield-check", title:"Secure Access", desc:"Teacher registration requires admin approval for classroom security." },
          { icon:"ti-certificate", title:"Instant Results", desc:"Students receive grades, feedback and correct answers immediately." },
        ].map((f,i) => (
          <div key={i} style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:12, padding:"24px" }}>
            <i className={`ti ${f.icon}`} style={{ fontSize:28, color:"#f59e0b", marginBottom:12, display:"block" }} />
            <div style={{ color:"#fff", fontWeight:600, fontSize:15, marginBottom:8 }}>{f.title}</div>
            <div style={{ color:"rgba(255,255,255,0.6)", fontSize:13, lineHeight:1.6 }}>{f.desc}</div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div style={{ textAlign:"center", padding:"20px", borderTop:"1px solid rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.4)", fontSize:12 }}>
        © 2024 Quiz Master na Mr. Joseph Sir · josetariml@gmail.com
      </div>
    </div>
  );
}

// ============ AUTH PAGES ============
function AuthPage({ mode, users, onLogin, onRegister, onBack }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("student");
  const [school, setSchool] = useState("");
  const [subject, setSubject] = useState("Physics");
  const [showPass, setShowPass] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (mode === "login") {
      if (!email || !password) return;
      onLogin(email, password);
    } else {
      if (!email || !password || !name) return;
      onRegister({ email, password, name, role, school, subject: role==="teacher"?subject:null });
      if (role === "teacher") setSubmitted(true);
    }
  };

  if (submitted) return (
    <div style={{ minHeight:"100vh", background:"#f8fafc", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Inter', sans-serif" }}>
      <Card style={{ maxWidth:440, width:"90%", textAlign:"center", padding:40 }}>
        <div style={{ width:64, height:64, background:"#fef3c7", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 20px" }}>
          <i className="ti ti-mail-check" style={{ fontSize:28, color:"#d97706" }} />
        </div>
        <h2 style={{ margin:"0 0 12px", color:"#111827", fontFamily:"'Playfair Display', serif" }}>Registration Submitted!</h2>
        <p style={{ color:"#6b7280", lineHeight:1.6, marginBottom:24 }}>Your teacher account is pending approval by <strong>Mr. Joseph Sir</strong>. You'll receive confirmation once approved. Admin: <strong>josetariml@gmail.com</strong></p>
        <Btn onClick={onBack} full icon="ti-arrow-left">Return to Home</Btn>
      </Card>
    </div>
  );

  return (
    <div style={{ minHeight:"100vh", background:"#f8fafc", display:"flex", fontFamily:"'Inter', sans-serif" }}>
      {/* Left Panel */}
      <div style={{ flex:1, background:"linear-gradient(135deg, #0f1f3d, #1e3a6e)", display:"flex", flexDirection:"column", justifyContent:"center", alignItems:"center", padding:40, minWidth:280 }}>
        <div style={{ textAlign:"center" }}>
          <div style={{ width:60, height:60, background:"#f59e0b", borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 20px" }}>
            <i className="ti ti-school" style={{ color:"#fff", fontSize:28 }} />
          </div>
          <h1 style={{ color:"#fff", fontFamily:"'Playfair Display', serif", fontSize:28, margin:"0 0 8px" }}>Quiz Master</h1>
          <p style={{ color:"#f59e0b", fontSize:12, letterSpacing:2, margin:"0 0 32px" }}>NA MR. JOSEPH SIR</p>
          <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
            {["🧪 Physics, Chemistry, Biology","📐 Mathematics & Geography","🤖 AI-powered grading","📊 Progress analytics"].map((f,i)=>(
              <div key={i} style={{ display:"flex", alignItems:"center", gap:10, color:"rgba(255,255,255,0.8)", fontSize:14 }}>
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", padding:40, overflowY:"auto" }}>
        <div style={{ width:"100%", maxWidth:400 }}>
          <button onClick={onBack} style={{ background:"none", border:"none", color:"#6b7280", cursor:"pointer", display:"flex", alignItems:"center", gap:6, marginBottom:24, fontSize:13 }}>
            <i className="ti ti-arrow-left" /> Back to home
          </button>
          <h2 style={{ margin:"0 0 6px", color:"#111827", fontFamily:"'Playfair Display', serif", fontSize:28 }}>
            {mode==="login" ? "Welcome back" : "Create account"}
          </h2>
          <p style={{ color:"#6b7280", margin:"0 0 28px", fontSize:14 }}>
            {mode==="login" ? "Sign in to your Quiz Master account" : "Join Quiz Master today"}
          </p>

          {mode === "register" && (
            <>
              <Input label="Full Name" value={name} onChange={setName} placeholder="e.g. John Doe" required />
              <Select label="Account Type" value={role} onChange={setRole}
                options={[{value:"student",label:"Student"},{value:"teacher",label:"Teacher (requires approval)"}]} />
              {role==="teacher" && (
                <>
                  <Input label="School / Institution" value={school} onChange={setSchool} placeholder="e.g. Kilimanjaro High School" />
                  <Select label="Primary Subject" value={subject} onChange={setSubject} options={SUBJECTS} />
                </>
              )}
            </>
          )}

          <Input label="Email Address" type="email" value={email} onChange={setEmail} placeholder="you@example.com" required />
          <div style={{ position:"relative" }}>
            <Input label="Password" type={showPass?"text":"password"} value={password} onChange={setPassword} placeholder="••••••••" required />
            <button onClick={()=>setShowPass(p=>!p)} style={{ position:"absolute", right:12, top:34, background:"none", border:"none", cursor:"pointer", color:"#6b7280", fontSize:16 }}>
              <i className={`ti ${showPass?"ti-eye-off":"ti-eye"}`} />
            </button>
          </div>

          {mode === "login" && (
            <div style={{ background:"#eff6ff", border:"1px solid #bfdbfe", borderRadius:8, padding:"10px 14px", marginBottom:16, fontSize:12, color:"#1e40af" }}>
              <strong>Admin login:</strong> josetariml@gmail.com / admin2024
            </div>
          )}

          <Btn onClick={handleSubmit} full style={{ padding:"12px", fontSize:15, background:"#1d4ed8" }}>
            {mode==="login" ? "Sign In" : "Create Account"}
          </Btn>

          <p style={{ textAlign:"center", color:"#6b7280", fontSize:13, marginTop:20 }}>
            {mode==="login" ? "No account? " : "Already registered? "}
            <button onClick={()=>{ }} style={{ background:"none", border:"none", color:"#2563eb", cursor:"pointer", fontWeight:500 }}>
              {mode==="login" ? "Register here" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

// ============ MAIN APP ============
export default function QuizMaster() {
  const [page, setPage]               = useState("landing");
  const [authMode, setAuthMode]       = useState("login");
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers]             = useState([ADMIN_USER]);
  const [quizzes, setQuizzes]         = useState(SAMPLE_QUIZZES);
  const [attempts, setAttempts]       = useState([]);
  const [notification, setNotif]      = useState(null);
  const [dashTab, setDashTab]         = useState("overview");

  // Quiz state
  const [activeQuiz, setActiveQuiz]   = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult]   = useState(null);
  const [isEval, setIsEval]           = useState(false);
  const [timeLeft, setTimeLeft]       = useState(null);
  const timerRef                      = useRef(null);

  // Quiz creation
  const [showCreateQuiz, setShowCreateQuiz] = useState(false);
  const [newQuiz, setNewQuiz]               = useState({ title:"", subject:"Physics", description:"", timeLimit:30, questions:[] });
  const [newQuestion, setNewQuestion]       = useState({ text:"", type:"text", options:["","","",""], correctAnswer:"", marks:10 });
  const [viewAttempt, setViewAttempt]       = useState(null);

  const notify = (msg, type="success") => {
    setNotif({ msg, type });
    setTimeout(() => setNotif(null), 4000);
  };

  useEffect(() => {
    if (activeQuiz && timeLeft !== null) {
      if (timeLeft <= 0) { handleSubmitQuiz(); return; }
      timerRef.current = setTimeout(() => setTimeLeft(t => t-1), 1000);
    }
    return () => clearTimeout(timerRef.current);
  }, [timeLeft, activeQuiz]);

  const handleLogin = (email, password) => {
    const user = users.find(u => u.email===email && u.password===password);
    if (!user) return notify("Invalid email or password", "error");
    if (user.role==="teacher" && !user.approved) return notify("Account pending admin approval", "warning");
    setCurrentUser(user);
    setPage("dashboard");
    setDashTab("overview");
    notify(`Welcome, ${user.name}! 👋`);
  };

  const handleRegister = (data) => {
    if (users.find(u => u.email===data.email)) return notify("Email already registered", "error");
    const u = { ...data, id:"user-"+Date.now(), approved:data.role==="student", createdAt:new Date().toISOString() };
    setUsers(prev => [...prev, u]);
    if (data.role==="student") { setCurrentUser(u); setPage("dashboard"); setDashTab("overview"); notify("Welcome to Quiz Master! 🎉"); }
  };

  const handleLogout = () => { setCurrentUser(null); setPage("landing"); };

  const handleStartQuiz = (quiz) => {
    setActiveQuiz(quiz);
    setQuizAnswers({});
    setQuizResult(null);
    setTimeLeft(quiz.timeLimit * 60);
    setPage("takeQuiz");
  };

  const handleSubmitQuiz = async () => {
    clearTimeout(timerRef.current);
    setIsEval(true);
    setPage("evaluating");

    try {
      const qForEval = activeQuiz.questions.map((q,i) => ({
        num: i+1, question: q.text,
        studentAnswer: quizAnswers[q.id] || "(No answer provided)",
        correctAnswer: q.correctAnswer, marks: q.marks, type: q.type,
        options: q.options
      }));

      const prompt = `You are an expert educational AI evaluator for "Quiz Master" by Mr. Joseph Sir.

Evaluate this ${activeQuiz.subject} quiz: "${activeQuiz.title}"

${qForEval.map(q => `Q${q.num} [${q.marks} marks]: ${q.question}\nStudent: ${q.studentAnswer}\nCorrect: ${q.correctAnswer}`).join("\n\n")}

Return ONLY a valid JSON object, no markdown, no backticks:
{"scores":[{"questionIndex":0,"marksAwarded":8,"feedback":"Explanation here..."}],"totalScore":24,"totalPossible":${activeQuiz.totalMarks},"percentage":80,"grade":"B","overallFeedback":"Detailed encouraging feedback...","strengths":["strength1","strength2"],"improvements":["area1","area2"]}

Rules: Award partial marks fairly. Be encouraging and educational. percentage = (totalScore/totalPossible)*100 rounded.`;

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:1500, messages:[{role:"user",content:prompt}] })
      });
      const data = await res.json();
      const text = data.content.find(c=>c.type==="text")?.text?.replace(/```json|```/g,"").trim();
      const result = JSON.parse(text);
      result.grade = GRADE_MAP(result.percentage);

      const attempt = {
        id:"att-"+Date.now(), studentId:currentUser.id, studentName:currentUser.name,
        quizId:activeQuiz.id, quizTitle:activeQuiz.title, subject:activeQuiz.subject,
        answers:quizAnswers, result, quiz: activeQuiz, submittedAt:new Date().toISOString()
      };
      setAttempts(prev => [...prev, attempt]);
      setQuizResult({ ...result, attempt });
      setPage("results");
    } catch(err) {
      notify("Error evaluating quiz. Please try again.", "error");
      setPage("dashboard");
    }
    setIsEval(false);
  };

  const handleCreateQuiz = () => {
    if (!newQuiz.title || newQuiz.questions.length===0) return notify("Add a title and at least one question", "warning");
    const total = newQuiz.questions.reduce((a,q)=>a+q.marks,0);
    const quiz = {
      ...newQuiz, id:"quiz-"+Date.now(), teacherId:currentUser.id, teacherName:currentUser.name,
      totalMarks:total, active:true, createdAt:new Date().toISOString()
    };
    setQuizzes(prev => [...prev, quiz]);
    setShowCreateQuiz(false);
    setNewQuiz({ title:"", subject:"Physics", description:"", timeLimit:30, questions:[] });
    notify("Quiz created successfully! 🎉");
  };

  const addQuestionToNew = () => {
    if (!newQuestion.text || !newQuestion.correctAnswer) return notify("Fill question text and correct answer", "warning");
    const q = { ...newQuestion, id:"nq-"+Date.now(), options: newQuestion.type==="mcq"?newQuestion.options.filter(Boolean):undefined };
    setNewQuiz(prev => ({ ...prev, questions:[...prev.questions, q] }));
    setNewQuestion({ text:"", type:"text", options:["","","",""], correctAnswer:"", marks:10 });
    notify("Question added!", "success");
  };

  const myAttempts = attempts.filter(a => a.studentId===currentUser?.id);
  const pendingTeachers = users.filter(u => u.role==="teacher" && !u.approved);
  const allStudents = users.filter(u => u.role==="student");
  const allTeachers = users.filter(u => u.role==="teacher");

  // ---- RENDER ----
  if (page==="landing") return <LandingPage onLogin={()=>{setAuthMode("login");setPage("auth")}} onRegister={()=>{setAuthMode("register");setPage("auth")}} />;

  if (page==="auth") return (
    <AuthPage mode={authMode} users={users} onLogin={handleLogin} onRegister={handleRegister} onBack={()=>setPage("landing")} />
  );

  // ---- TAKE QUIZ ----
  if (page==="takeQuiz" && activeQuiz) {
    const currentQ = activeQuiz.questions;
    const answered = Object.keys(quizAnswers).filter(k=>quizAnswers[k]).length;
    const pct = (timeLeft/(activeQuiz.timeLimit*60))*100;
    const timerColor = timeLeft<120?"#dc2626":timeLeft<300?"#d97706":"#059669";

    return (
      <div style={{ minHeight:"100vh", background:"#f8fafc", fontFamily:"'Inter', sans-serif" }}>
        {/* Quiz Header */}
        <div style={{ background:"#0f1f3d", padding:"16px 32px", display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:100 }}>
          <div>
            <div style={{ color:"#fff", fontWeight:600, fontSize:16 }}>{activeQuiz.title}</div>
            <div style={{ color:"rgba(255,255,255,0.6)", fontSize:12 }}>{activeQuiz.subject} · {currentQ.length} questions · {activeQuiz.totalMarks} marks</div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:20 }}>
            <div style={{ textAlign:"center" }}>
              <div style={{ color:timerColor, fontWeight:700, fontSize:22, fontFamily:"monospace" }}>{formatTime(timeLeft)}</div>
              <div style={{ color:"rgba(255,255,255,0.5)", fontSize:11 }}>TIME LEFT</div>
            </div>
            <div style={{ textAlign:"center" }}>
              <div style={{ color:"#f59e0b", fontWeight:700, fontSize:22 }}>{answered}/{currentQ.length}</div>
              <div style={{ color:"rgba(255,255,255,0.5)", fontSize:11 }}>ANSWERED</div>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ height:4, background:"#e5e7eb" }}>
          <div style={{ height:"100%", background:"#2563eb", width:`${(answered/currentQ.length)*100}%`, transition:"width 0.3s" }} />
        </div>

        <div style={{ maxWidth:800, margin:"0 auto", padding:"32px 20px" }}>
          {currentQ.map((q, i) => (
            <Card key={q.id} style={{ marginBottom:20, borderLeft:`4px solid ${SUBJECT_META[activeQuiz.subject].color}` }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
                <div style={{ display:"flex", gap:12, alignItems:"flex-start", flex:1 }}>
                  <div style={{ width:28, height:28, background:"#1d4ed8", borderRadius:6, display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:12, fontWeight:600, flexShrink:0 }}>{i+1}</div>
                  <p style={{ margin:0, fontSize:15, color:"#111827", lineHeight:1.6, flex:1 }}>{q.text}</p>
                </div>
                <Badge color={SUBJECT_META[activeQuiz.subject].color} small>{q.marks} marks</Badge>
              </div>

              {q.type==="mcq" ? (
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, paddingLeft:40 }}>
                  {q.options.map((opt,j) => (
                    <label key={j} style={{ display:"flex", alignItems:"center", gap:10, padding:"12px 16px", border:`2px solid ${quizAnswers[q.id]===opt?"#2563eb":"#e5e7eb"}`, borderRadius:8, cursor:"pointer", background:quizAnswers[q.id]===opt?"#eff6ff":"#fff", transition:"all 0.15s" }}>
                      <input type="radio" name={q.id} value={opt} checked={quizAnswers[q.id]===opt} onChange={()=>setQuizAnswers(prev=>({...prev,[q.id]:opt}))} style={{ margin:0, accentColor:"#2563eb" }} />
                      <span style={{ fontSize:14, color:"#374151" }}>{opt}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <textarea
                  value={quizAnswers[q.id]||""}
                  onChange={e=>setQuizAnswers(prev=>({...prev,[q.id]:e.target.value}))}
                  placeholder="Write your answer here..."
                  rows={4}
                  style={{ width:"100%", padding:"12px", border:"1px solid #d1d5db", borderRadius:8, fontSize:14, resize:"vertical", marginLeft:40, boxSizing:"border-box", fontFamily:"inherit", outline:"none", color:"#111827" }}
                />
              )}
            </Card>
          ))}

          <div style={{ textAlign:"center", paddingBottom:40 }}>
            <div style={{ color:"#6b7280", fontSize:13, marginBottom:16 }}>{answered} of {currentQ.length} questions answered</div>
            <Btn onClick={handleSubmitQuiz} style={{ background:"#059669", padding:"14px 40px", fontSize:16 }} icon="ti-send">Submit Quiz</Btn>
          </div>
        </div>
      </div>
    );
  }

  // ---- EVALUATING ----
  if (page==="evaluating") return (
    <div style={{ minHeight:"100vh", background:"#0f1f3d", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Inter', sans-serif" }}>
      <div style={{ textAlign:"center" }}>
        <div style={{ width:80, height:80, background:"rgba(245,158,11,0.2)", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 24px", animation:"pulse 1.5s infinite" }}>
          <i className="ti ti-brain" style={{ fontSize:36, color:"#f59e0b" }} />
        </div>
        <h2 style={{ color:"#fff", fontFamily:"'Playfair Display', serif", fontSize:28, margin:"0 0 12px" }}>AI is Evaluating...</h2>
        <p style={{ color:"rgba(255,255,255,0.6)", fontSize:15 }}>Analyzing your answers and preparing feedback.<br/>This takes just a moment.</p>
        <div style={{ marginTop:32, display:"flex", gap:8, justifyContent:"center" }}>
          {[0,1,2].map(i=>(
            <div key={i} style={{ width:10, height:10, borderRadius:"50%", background:"#f59e0b", animation:`pulse 1s ${i*0.3}s infinite` }} />
          ))}
        </div>
      </div>
    </div>
  );

  // ---- RESULTS ----
  if (page==="results" && quizResult) {
    const { totalScore, totalPossible, percentage, grade, overallFeedback, strengths=[], improvements=[], scores=[], attempt } = quizResult;
    const gc = GRADE_COLOR(grade);

    return (
      <div style={{ minHeight:"100vh", background:"#f8fafc", fontFamily:"'Inter', sans-serif" }}>
        <div style={{ background:"#0f1f3d", padding:"20px 32px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <i className="ti ti-school" style={{ color:"#f59e0b", fontSize:24 }} />
            <span style={{ color:"#fff", fontWeight:600, fontSize:16 }}>Quiz Results</span>
          </div>
          <Btn onClick={()=>{setPage("dashboard");setDashTab("progress")}} style={{ background:"#f59e0b", color:"#1a1a1a" }} icon="ti-arrow-left">Dashboard</Btn>
        </div>

        <div style={{ maxWidth:800, margin:"0 auto", padding:"32px 20px" }}>
          {/* Score Card */}
          <Card style={{ textAlign:"center", background:"linear-gradient(135deg, #0f1f3d, #1e3a6e)", marginBottom:24 }}>
            <div style={{ color:"rgba(255,255,255,0.7)", fontSize:14, marginBottom:16 }}>{activeQuiz?.title}</div>
            <div style={{ display:"flex", justifyContent:"center", gap:40, flexWrap:"wrap" }}>
              <div>
                <div style={{ fontSize:64, fontWeight:700, color:"#fff", lineHeight:1, fontFamily:"'Playfair Display', serif" }}>{Math.round(percentage)}%</div>
                <div style={{ color:"rgba(255,255,255,0.6)", fontSize:13, marginTop:4 }}>Score</div>
              </div>
              <div style={{ display:"flex", flexDirection:"column", justifyContent:"center", gap:8 }}>
                <div style={{ background:gc, borderRadius:12, padding:"8px 24px", fontSize:36, fontWeight:700, color:"#fff" }}>{grade}</div>
                <div style={{ color:"rgba(255,255,255,0.6)", fontSize:13 }}>{totalScore}/{totalPossible} marks</div>
              </div>
            </div>
          </Card>

          {/* AI Feedback */}
          <Card style={{ marginBottom:20, borderLeft:"4px solid #f59e0b" }}>
            <div style={{ display:"flex", gap:12, alignItems:"flex-start" }}>
              <div style={{ width:36, height:36, background:"#fef3c7", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <i className="ti ti-brain" style={{ color:"#d97706", fontSize:18 }} />
              </div>
              <div>
                <div style={{ fontWeight:600, color:"#111827", marginBottom:8 }}>AI Feedback from Mr. Joseph's System</div>
                <p style={{ margin:0, color:"#374151", lineHeight:1.7, fontSize:14 }}>{overallFeedback}</p>
              </div>
            </div>
          </Card>

          {/* Strengths & Improvements */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:20 }}>
            <Card>
              <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:12 }}>
                <i className="ti ti-thumb-up" style={{ color:"#059669", fontSize:18 }} />
                <span style={{ fontWeight:600, color:"#111827", fontSize:14 }}>Strengths</span>
              </div>
              {strengths.map((s,i) => (
                <div key={i} style={{ display:"flex", gap:8, alignItems:"flex-start", marginBottom:8 }}>
                  <i className="ti ti-check" style={{ color:"#059669", fontSize:14, marginTop:3, flexShrink:0 }} />
                  <span style={{ fontSize:13, color:"#374151", lineHeight:1.5 }}>{s}</span>
                </div>
              ))}
            </Card>
            <Card>
              <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:12 }}>
                <i className="ti ti-target" style={{ color:"#2563eb", fontSize:18 }} />
                <span style={{ fontWeight:600, color:"#111827", fontSize:14 }}>Areas to Improve</span>
              </div>
              {improvements.map((s,i) => (
                <div key={i} style={{ display:"flex", gap:8, alignItems:"flex-start", marginBottom:8 }}>
                  <i className="ti ti-arrow-up" style={{ color:"#2563eb", fontSize:14, marginTop:3, flexShrink:0 }} />
                  <span style={{ fontSize:13, color:"#374151", lineHeight:1.5 }}>{s}</span>
                </div>
              ))}
            </Card>
          </div>

          {/* Per-Question Breakdown */}
          <h3 style={{ color:"#111827", marginBottom:16 }}>Question Breakdown</h3>
          {activeQuiz?.questions.map((q,i) => {
            const sc = scores[i] || {};
            const pct = q.marks > 0 ? (sc.marksAwarded/q.marks)*100 : 0;
            const col = pct>=80?"#059669":pct>=50?"#d97706":"#dc2626";
            return (
              <Card key={q.id} style={{ marginBottom:12 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
                  <div style={{ display:"flex", gap:8, flex:1 }}>
                    <span style={{ width:22, height:22, background:"#f3f4f6", borderRadius:4, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:600, color:"#6b7280", flexShrink:0 }}>{i+1}</span>
                    <span style={{ fontSize:14, color:"#111827", lineHeight:1.5 }}>{q.text}</span>
                  </div>
                  <div style={{ textAlign:"right", flexShrink:0, marginLeft:12 }}>
                    <span style={{ fontWeight:700, color:col, fontSize:16 }}>{sc.marksAwarded||0}</span>
                    <span style={{ color:"#9ca3af", fontSize:13 }}>/{q.marks}</span>
                  </div>
                </div>
                <div style={{ background:"#f9fafb", borderRadius:8, padding:"10px 12px", marginBottom:8 }}>
                  <div style={{ fontSize:12, color:"#6b7280", marginBottom:4 }}>Your answer:</div>
                  <div style={{ fontSize:13, color:"#374151" }}>{quizAnswers[q.id]||"(No answer)"}</div>
                </div>
                <div style={{ background:col+"10", borderRadius:8, padding:"10px 12px", borderLeft:`3px solid ${col}` }}>
                  <div style={{ fontSize:12, fontWeight:600, color:col, marginBottom:4 }}>AI Feedback:</div>
                  <div style={{ fontSize:13, color:"#374151", lineHeight:1.5 }}>{sc.feedback}</div>
                </div>
                {pct < 100 && (
                  <div style={{ background:"#eff6ff", borderRadius:8, padding:"8px 12px", marginTop:8 }}>
                    <div style={{ fontSize:12, color:"#1e40af" }}><strong>Correct answer:</strong> {q.correctAnswer}</div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // ---- DASHBOARD ----
  const role = currentUser?.role;

  const tabs = {
    admin:   [["overview","ti-layout-dashboard","Overview"],["approvals","ti-user-check","Approvals",pendingTeachers.length],["teachers","ti-users","Teachers"],["students","ti-school","Students"],["quizzes","ti-list-check","All Quizzes"],["results","ti-chart-bar","Results"]],
    teacher: [["overview","ti-layout-dashboard","Overview"],["myquizzes","ti-list-check","My Quizzes"],["create","ti-plus","Create Quiz"],["students","ti-users","Students"],["results","ti-chart-bar","Results"]],
    student: [["overview","ti-layout-dashboard","Overview"],["quizzes","ti-list-check","Take Quiz"],["myresults","ti-certificate","My Results"],["progress","ti-chart-line","Progress"]],
  };

  const renderDashContent = () => {
    // ---- ADMIN ----
    if (role==="admin") {
      if (dashTab==="overview") return (
        <div>
          <h2 style={{ color:"#111827", marginBottom:20 }}>Admin Overview</h2>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:16, marginBottom:32 }}>
            {[
              { label:"Total Students", value:allStudents.length, icon:"ti-users", color:"#2563eb" },
              { label:"Total Teachers", value:allTeachers.filter(t=>t.approved).length, icon:"ti-user-star", color:"#7c3aed" },
              { label:"Pending Approvals", value:pendingTeachers.length, icon:"ti-user-check", color:"#d97706" },
              { label:"Total Quizzes", value:quizzes.length, icon:"ti-list-check", color:"#059669" },
              { label:"Total Attempts", value:attempts.length, icon:"ti-writing", color:"#dc2626" },
            ].map((s,i) => (
              <div key={i} style={{ background:"#fff", border:"1px solid #e5e7eb", borderRadius:12, padding:"20px", borderTop:`3px solid ${s.color}` }}>
                <i className={`ti ${s.icon}`} style={{ fontSize:24, color:s.color, marginBottom:8, display:"block" }} />
                <div style={{ fontSize:28, fontWeight:700, color:"#111827" }}>{s.value}</div>
                <div style={{ fontSize:12, color:"#6b7280" }}>{s.label}</div>
              </div>
            ))}
          </div>
          {pendingTeachers.length > 0 && (
            <Card style={{ borderLeft:"4px solid #d97706" }}>
              <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:12 }}>
                <i className="ti ti-alert-triangle" style={{ color:"#d97706", fontSize:18 }} />
                <span style={{ fontWeight:600, color:"#111827" }}>{pendingTeachers.length} teacher(s) awaiting approval</span>
              </div>
              <Btn onClick={()=>setDashTab("approvals")} small icon="ti-arrow-right">Review Now</Btn>
            </Card>
          )}
        </div>
      );

      if (dashTab==="approvals") return (
        <div>
          <h2 style={{ color:"#111827", marginBottom:20 }}>Teacher Approval Requests</h2>
          {pendingTeachers.length===0 ? (
            <Card style={{ textAlign:"center", padding:40 }}>
              <i className="ti ti-circle-check" style={{ fontSize:40, color:"#059669", marginBottom:12, display:"block" }} />
              <div style={{ color:"#6b7280" }}>No pending approval requests.</div>
            </Card>
          ) : pendingTeachers.map(t => (
            <Card key={t.id} style={{ marginBottom:16, display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:12 }}>
              <div style={{ display:"flex", gap:14, alignItems:"center" }}>
                <Avatar name={t.name} size={44} role="teacher" />
                <div>
                  <div style={{ fontWeight:600, color:"#111827" }}>{t.name}</div>
                  <div style={{ fontSize:13, color:"#6b7280" }}>{t.email}</div>
                  <div style={{ fontSize:12, color:"#6b7280" }}>School: {t.school||"N/A"} · Subject: {t.subject||"N/A"}</div>
                  <div style={{ fontSize:11, color:"#9ca3af" }}>Applied: {new Date(t.createdAt).toLocaleDateString()}</div>
                </div>
              </div>
              <div style={{ display:"flex", gap:10 }}>
                <Btn onClick={()=>{setUsers(p=>p.map(u=>u.id===t.id?{...u,approved:true}:u));notify(`${t.name} approved!`)}} variant="success" small icon="ti-check">Approve</Btn>
                <Btn onClick={()=>{setUsers(p=>p.filter(u=>u.id!==t.id));notify(`${t.name} rejected`,"warning")}} variant="danger" small icon="ti-x">Reject</Btn>
              </div>
            </Card>
          ))}
        </div>
      );

      if (dashTab==="teachers") return (
        <div>
          <h2 style={{ color:"#111827", marginBottom:20 }}>All Teachers ({allTeachers.length})</h2>
          {allTeachers.map(t => (
            <Card key={t.id} style={{ marginBottom:12, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
              <div style={{ display:"flex", gap:12, alignItems:"center" }}>
                <Avatar name={t.name} size={40} role="teacher" />
                <div>
                  <div style={{ fontWeight:500, color:"#111827" }}>{t.name}</div>
                  <div style={{ fontSize:13, color:"#6b7280" }}>{t.email} · {t.subject}</div>
                </div>
              </div>
              <Badge color={t.approved?"#059669":"#d97706"}>{t.approved?"Approved":"Pending"}</Badge>
            </Card>
          ))}
        </div>
      );

      if (dashTab==="students") return (
        <div>
          <h2 style={{ color:"#111827", marginBottom:20 }}>All Students ({allStudents.length})</h2>
          {allStudents.length===0 ? <Card style={{textAlign:"center",padding:32,color:"#6b7280"}}>No students registered yet.</Card>
          : allStudents.map(s => {
            const sAttempts = attempts.filter(a=>a.studentId===s.id);
            const avg = sAttempts.length ? Math.round(sAttempts.reduce((a,b)=>a+b.result.percentage,0)/sAttempts.length) : null;
            return (
              <Card key={s.id} style={{ marginBottom:12, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                <div style={{ display:"flex", gap:12, alignItems:"center" }}>
                  <Avatar name={s.name} size={40} role="student" />
                  <div>
                    <div style={{ fontWeight:500, color:"#111827" }}>{s.name}</div>
                    <div style={{ fontSize:13, color:"#6b7280" }}>{s.email}</div>
                  </div>
                </div>
                <div style={{ display:"flex", gap:12, alignItems:"center" }}>
                  <div style={{ textAlign:"right", fontSize:13, color:"#6b7280" }}>{sAttempts.length} quiz{sAttempts.length!==1?"zes":""}</div>
                  {avg!==null && <Badge color={GRADE_COLOR(GRADE_MAP(avg))}>{avg}% avg</Badge>}
                </div>
              </Card>
            );
          })}
        </div>
      );

      if (dashTab==="quizzes") return (
        <div>
          <h2 style={{ color:"#111827", marginBottom:20 }}>All Quizzes ({quizzes.length})</h2>
          {quizzes.map(q => (
            <Card key={q.id} style={{ marginBottom:12 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:8 }}>
                <div style={{ flex:1 }}>
                  <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:6 }}>
                    <i className={`ti ${SUBJECT_META[q.subject]?.icon}`} style={{ color:SUBJECT_META[q.subject]?.color, fontSize:18 }} />
                    <span style={{ fontWeight:600, color:"#111827" }}>{q.title}</span>
                    <Badge color={SUBJECT_META[q.subject]?.color} small>{q.subject}</Badge>
                  </div>
                  <div style={{ fontSize:13, color:"#6b7280" }}>By {q.teacherName} · {q.questions.length} questions · {q.totalMarks} marks · {q.timeLimit} min</div>
                </div>
                <div style={{ fontSize:13, color:"#9ca3af" }}>{attempts.filter(a=>a.quizId===q.id).length} attempts</div>
              </div>
            </Card>
          ))}
        </div>
      );

      if (dashTab==="results") return (
        <div>
          <h2 style={{ color:"#111827", marginBottom:20 }}>All Quiz Results ({attempts.length})</h2>
          {attempts.length===0 ? <Card style={{textAlign:"center",padding:32,color:"#6b7280"}}>No quiz attempts yet.</Card>
          : attempts.map(a => (
            <Card key={a.id} style={{ marginBottom:12, cursor:"pointer" }} onClick={()=>setViewAttempt(a)}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:8 }}>
                <div>
                  <div style={{ fontWeight:500, color:"#111827" }}>{a.studentName}</div>
                  <div style={{ fontSize:13, color:"#6b7280" }}>{a.quizTitle} · {new Date(a.submittedAt).toLocaleString()}</div>
                </div>
                <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                  <span style={{ fontWeight:700, fontSize:18, color:GRADE_COLOR(a.result.grade) }}>{Math.round(a.result.percentage)}%</span>
                  <Badge color={GRADE_COLOR(a.result.grade)}>{a.result.grade}</Badge>
                </div>
              </div>
            </Card>
          ))}
        </div>
      );
    }

    // ---- TEACHER ----
    if (role==="teacher") {
      const myQuizzes = quizzes.filter(q=>q.teacherId===currentUser.id);

      if (dashTab==="overview") return (
        <div>
          <h2 style={{ color:"#111827", marginBottom:20 }}>Teacher Overview</h2>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:16, marginBottom:32 }}>
            {[
              { label:"My Quizzes", value:myQuizzes.length, icon:"ti-list-check", color:"#2563eb" },
              { label:"Total Attempts", value:attempts.filter(a=>myQuizzes.find(q=>q.id===a.quizId)).length, icon:"ti-writing", color:"#7c3aed" },
              { label:"Students", value:allStudents.length, icon:"ti-users", color:"#059669" },
            ].map((s,i) => (
              <div key={i} style={{ background:"#fff", border:"1px solid #e5e7eb", borderRadius:12, padding:"20px", borderTop:`3px solid ${s.color}` }}>
                <i className={`ti ${s.icon}`} style={{ fontSize:24, color:s.color, marginBottom:8, display:"block" }} />
                <div style={{ fontSize:28, fontWeight:700, color:"#111827" }}>{s.value}</div>
                <div style={{ fontSize:12, color:"#6b7280" }}>{s.label}</div>
              </div>
            ))}
          </div>
          <Btn onClick={()=>{setDashTab("create");setShowCreateQuiz(true)}} icon="ti-plus" style={{background:"#1d4ed8"}}>Create New Quiz</Btn>
        </div>
      );

      if (dashTab==="myquizzes") return (
        <div>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
            <h2 style={{ color:"#111827", margin:0 }}>My Quizzes</h2>
            <Btn onClick={()=>{setDashTab("create");setShowCreateQuiz(true)}} icon="ti-plus" small>New Quiz</Btn>
          </div>
          {myQuizzes.length===0 ? <Card style={{textAlign:"center",padding:40,color:"#6b7280"}}>No quizzes yet. Create your first!</Card>
          : myQuizzes.map(q => (
            <Card key={q.id} style={{ marginBottom:16 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:8 }}>
                <div style={{ flex:1 }}>
                  <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:6 }}>
                    <i className={`ti ${SUBJECT_META[q.subject]?.icon}`} style={{ color:SUBJECT_META[q.subject]?.color, fontSize:18 }} />
                    <span style={{ fontWeight:600, color:"#111827", fontSize:15 }}>{q.title}</span>
                  </div>
                  <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                    <Badge color={SUBJECT_META[q.subject]?.color} small>{q.subject}</Badge>
                    <Badge color="#6b7280" small>{q.questions.length} questions</Badge>
                    <Badge color="#6b7280" small>{q.totalMarks} marks</Badge>
                    <Badge color="#6b7280" small>{q.timeLimit} min</Badge>
                  </div>
                  {q.description && <p style={{ margin:"8px 0 0", fontSize:13, color:"#6b7280" }}>{q.description}</p>}
                </div>
                <div style={{ textAlign:"right", fontSize:13, color:"#9ca3af" }}>{attempts.filter(a=>a.quizId===q.id).length} attempts</div>
              </div>
            </Card>
          ))}
        </div>
      );

      if (dashTab==="create") return (
        <div>
          <h2 style={{ color:"#111827", marginBottom:20 }}>Create New Quiz</h2>
          <Card style={{ marginBottom:20 }}>
            <h3 style={{ margin:"0 0 16px", color:"#111827" }}>Quiz Details</h3>
            <Input label="Quiz Title" value={newQuiz.title} onChange={v=>setNewQuiz(p=>({...p,title:v}))} placeholder="e.g. Chemistry: Periodic Table" required />
            <Select label="Subject" value={newQuiz.subject} onChange={v=>setNewQuiz(p=>({...p,subject:v}))} options={SUBJECTS} />
            <Input label="Description" value={newQuiz.description} onChange={v=>setNewQuiz(p=>({...p,description:v}))} placeholder="Brief description of this quiz" />
            <Input label="Time Limit (minutes)" type="number" value={newQuiz.timeLimit} onChange={v=>setNewQuiz(p=>({...p,timeLimit:parseInt(v)||30}))} />
          </Card>

          <Card style={{ marginBottom:20 }}>
            <h3 style={{ margin:"0 0 16px", color:"#111827" }}>Add Question</h3>
            <Input label="Question Text" value={newQuestion.text} onChange={v=>setNewQuestion(p=>({...p,text:v}))} placeholder="Enter your question here..." required />
            <Select label="Question Type" value={newQuestion.type} onChange={v=>setNewQuestion(p=>({...p,type:v}))} options={[{value:"text",label:"Free Text (Written Answer)"},{value:"mcq",label:"Multiple Choice (MCQ)"}]} />
            {newQuestion.type==="mcq" && (
              <div>
                <label style={{ display:"block", marginBottom:8, fontWeight:500, fontSize:13, color:"#374151" }}>Options</label>
                {[0,1,2,3].map(i => (
                  <input key={i} value={newQuestion.options[i]} onChange={e=>setNewQuestion(p=>{const o=[...p.options];o[i]=e.target.value;return{...p,options:o}})} placeholder={`Option ${i+1}`}
                    style={{ width:"100%", padding:"8px 12px", border:"1px solid #d1d5db", borderRadius:6, fontSize:13, marginBottom:8, boxSizing:"border-box", outline:"none" }} />
                ))}
              </div>
            )}
            <Input label="Correct Answer" value={newQuestion.correctAnswer} onChange={v=>setNewQuestion(p=>({...p,correctAnswer:v}))} placeholder={newQuestion.type==="mcq"?"Enter the correct option text":"Enter the correct answer"} required />
            <Input label="Marks" type="number" value={newQuestion.marks} onChange={v=>setNewQuestion(p=>({...p,marks:parseInt(v)||10}))} />
            <Btn onClick={addQuestionToNew} icon="ti-plus" small>Add Question</Btn>
          </Card>

          {newQuiz.questions.length > 0 && (
            <Card style={{ marginBottom:20 }}>
              <h3 style={{ margin:"0 0 16px", color:"#111827" }}>Questions Added ({newQuiz.questions.length})</h3>
              {newQuiz.questions.map((q,i) => (
                <div key={q.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:"1px solid #f3f4f6" }}>
                  <div style={{ flex:1 }}>
                    <span style={{ fontSize:12, color:"#6b7280" }}>Q{i+1}</span>
                    <span style={{ fontSize:14, color:"#374151", marginLeft:8 }}>{q.text.slice(0,60)}{q.text.length>60?"...":""}</span>
                  </div>
                  <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                    <Badge color="#6b7280" small>{q.marks} marks</Badge>
                    <button onClick={()=>setNewQuiz(p=>({...p,questions:p.questions.filter((_,j)=>j!==i)}))} style={{ background:"none", border:"none", cursor:"pointer", color:"#dc2626", fontSize:16 }}>
                      <i className="ti ti-trash" />
                    </button>
                  </div>
                </div>
              ))}
              <div style={{ marginTop:16, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <span style={{ color:"#6b7280", fontSize:13 }}>Total: {newQuiz.questions.reduce((a,q)=>a+q.marks,0)} marks</span>
                <Btn onClick={handleCreateQuiz} variant="success" icon="ti-rocket">Publish Quiz</Btn>
              </div>
            </Card>
          )}
        </div>
      );

      if (dashTab==="results") return (
        <div>
          <h2 style={{ color:"#111827", marginBottom:20 }}>Student Results</h2>
          {attempts.filter(a=>myQuizzes.find(q=>q.id===a.quizId)).length===0
            ? <Card style={{textAlign:"center",padding:32,color:"#6b7280"}}>No attempts on your quizzes yet.</Card>
            : attempts.filter(a=>myQuizzes.find(q=>q.id===a.quizId)).map(a => (
              <Card key={a.id} style={{ marginBottom:12, cursor:"pointer" }} onClick={()=>setViewAttempt(a)}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:8 }}>
                  <div>
                    <div style={{ fontWeight:500, color:"#111827" }}>{a.studentName}</div>
                    <div style={{ fontSize:13, color:"#6b7280" }}>{a.quizTitle} · {new Date(a.submittedAt).toLocaleString()}</div>
                  </div>
                  <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                    <span style={{ fontWeight:700, fontSize:18, color:GRADE_COLOR(a.result.grade) }}>{Math.round(a.result.percentage)}%</span>
                    <Badge color={GRADE_COLOR(a.result.grade)}>{a.result.grade}</Badge>
                  </div>
                </div>
              </Card>
          ))}
        </div>
      );
    }

    // ---- STUDENT ----
    if (role==="student") {
      if (dashTab==="overview") return (
        <div>
          <h2 style={{ color:"#111827", marginBottom:20 }}>Student Dashboard</h2>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:16, marginBottom:32 }}>
            {[
              { label:"Quizzes Taken", value:myAttempts.length, icon:"ti-writing", color:"#2563eb" },
              { label:"Average Score", value: myAttempts.length ? Math.round(myAttempts.reduce((a,b)=>a+b.result.percentage,0)/myAttempts.length)+"%":"—", icon:"ti-chart-bar", color:"#7c3aed" },
              { label:"Available Quizzes", value:quizzes.filter(q=>q.active).length, icon:"ti-list-check", color:"#059669" },
            ].map((s,i) => (
              <div key={i} style={{ background:"#fff", border:"1px solid #e5e7eb", borderRadius:12, padding:"20px", borderTop:`3px solid ${s.color}` }}>
                <i className={`ti ${s.icon}`} style={{ fontSize:24, color:s.color, marginBottom:8, display:"block" }} />
                <div style={{ fontSize:28, fontWeight:700, color:"#111827" }}>{s.value}</div>
                <div style={{ fontSize:12, color:"#6b7280" }}>{s.label}</div>
              </div>
            ))}
          </div>
          <h3 style={{ color:"#111827", marginBottom:16 }}>Available Quizzes</h3>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))", gap:16 }}>
            {quizzes.filter(q=>q.active).slice(0,4).map(q => (
              <Card key={q.id} style={{ borderTop:`3px solid ${SUBJECT_META[q.subject]?.color}` }}>
                <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:8 }}>
                  <i className={`ti ${SUBJECT_META[q.subject]?.icon}`} style={{ color:SUBJECT_META[q.subject]?.color, fontSize:20 }} />
                  <Badge color={SUBJECT_META[q.subject]?.color} small>{q.subject}</Badge>
                </div>
                <div style={{ fontWeight:600, color:"#111827", marginBottom:6 }}>{q.title}</div>
                <div style={{ fontSize:12, color:"#6b7280", marginBottom:12 }}>By {q.teacherName} · {q.questions.length} questions · {q.timeLimit} min</div>
                <Btn onClick={()=>handleStartQuiz(q)} full small icon="ti-player-play">Start Quiz</Btn>
              </Card>
            ))}
          </div>
        </div>
      );

      if (dashTab==="quizzes") return (
        <div>
          <h2 style={{ color:"#111827", marginBottom:20 }}>Available Quizzes</h2>
          {SUBJECTS.map(subj => {
            const subjQuizzes = quizzes.filter(q=>q.subject===subj&&q.active);
            if (subjQuizzes.length===0) return null;
            return (
              <div key={subj} style={{ marginBottom:28 }}>
                <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:14 }}>
                  <i className={`ti ${SUBJECT_META[subj].icon}`} style={{ color:SUBJECT_META[subj].color, fontSize:20 }} />
                  <h3 style={{ margin:0, color:"#111827" }}>{subj}</h3>
                  <Badge color={SUBJECT_META[subj].color} small>{subjQuizzes.length}</Badge>
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))", gap:14 }}>
                  {subjQuizzes.map(q => {
                    const taken = myAttempts.filter(a=>a.quizId===q.id);
                    const best = taken.length ? Math.max(...taken.map(a=>a.result.percentage)) : null;
                    return (
                      <Card key={q.id} style={{ borderLeft:`4px solid ${SUBJECT_META[subj].color}` }}>
                        <div style={{ fontWeight:600, color:"#111827", marginBottom:6 }}>{q.title}</div>
                        <div style={{ fontSize:12, color:"#6b7280", marginBottom:4 }}>By {q.teacherName}</div>
                        <div style={{ display:"flex", gap:8, marginBottom:12, flexWrap:"wrap" }}>
                          <Badge color="#6b7280" small><i className="ti ti-clock" style={{fontSize:11,marginRight:3}}/>{q.timeLimit} min</Badge>
                          <Badge color="#6b7280" small>{q.questions.length} questions</Badge>
                          <Badge color="#6b7280" small>{q.totalMarks} marks</Badge>
                          {taken.length>0 && <Badge color={GRADE_COLOR(GRADE_MAP(best))} small>Best: {Math.round(best)}%</Badge>}
                        </div>
                        <Btn onClick={()=>handleStartQuiz(q)} full small icon="ti-player-play">{taken.length?"Retake Quiz":"Start Quiz"}</Btn>
                      </Card>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      );

      if (dashTab==="myresults") return (
        <div>
          <h2 style={{ color:"#111827", marginBottom:20 }}>My Results ({myAttempts.length})</h2>
          {myAttempts.length===0 ? <Card style={{textAlign:"center",padding:40,color:"#6b7280"}}><i className="ti ti-writing" style={{fontSize:40,marginBottom:12,display:"block",color:"#d1d5db"}}/> Take your first quiz to see results here.</Card>
          : myAttempts.slice().reverse().map(a => (
            <Card key={a.id} style={{ marginBottom:14 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:12 }}>
                <div>
                  <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:4 }}>
                    <i className={`ti ${SUBJECT_META[a.subject]?.icon}`} style={{ color:SUBJECT_META[a.subject]?.color, fontSize:16 }} />
                    <span style={{ fontWeight:600, color:"#111827" }}>{a.quizTitle}</span>
                  </div>
                  <div style={{ fontSize:13, color:"#6b7280" }}>{new Date(a.submittedAt).toLocaleString()}</div>
                  <div style={{ fontSize:13, color:"#6b7280", marginTop:4 }}>{a.result.totalScore}/{a.result.totalPossible} marks</div>
                </div>
                <div style={{ textAlign:"center" }}>
                  <div style={{ fontSize:32, fontWeight:700, color:GRADE_COLOR(a.result.grade) }}>{Math.round(a.result.percentage)}%</div>
                  <Badge color={GRADE_COLOR(a.result.grade)}>{a.result.grade}</Badge>
                </div>
              </div>
              <div style={{ background:"#f9fafb", borderRadius:8, padding:"10px 12px", marginTop:12, fontSize:13, color:"#374151", lineHeight:1.5, borderLeft:"3px solid #d1d5db" }}>
                <i className="ti ti-brain" style={{ color:"#d97706", marginRight:6, fontSize:13 }} />
                {a.result.overallFeedback?.slice(0,160)}{a.result.overallFeedback?.length>160?"...":""}
              </div>
            </Card>
          ))}
        </div>
      );

      if (dashTab==="progress") return (
        <div>
          <h2 style={{ color:"#111827", marginBottom:20 }}>My Progress</h2>
          {myAttempts.length < 2 ? (
            <Card style={{ textAlign:"center", padding:40 }}>
              <i className="ti ti-chart-line" style={{ fontSize:40, color:"#d1d5db", marginBottom:12, display:"block" }} />
              <p style={{ color:"#6b7280", marginBottom:16 }}>Take more quizzes to see your progress chart. You need at least 2 attempts.</p>
              <Btn onClick={()=>setDashTab("quizzes")} small>Browse Quizzes</Btn>
            </Card>
          ) : (
            <>
              {/* Overall Stats */}
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:16, marginBottom:24 }}>
                {[
                  { label:"Quizzes Taken", value:myAttempts.length },
                  { label:"Average Score", value:Math.round(myAttempts.reduce((a,b)=>a+b.result.percentage,0)/myAttempts.length)+"%", color:"#2563eb" },
                  { label:"Best Score", value:Math.round(Math.max(...myAttempts.map(a=>a.result.percentage)))+"%", color:"#059669" },
                  { label:"Latest Score", value:Math.round(myAttempts[myAttempts.length-1]?.result.percentage)+"%", color:"#d97706" },
                ].map((s,i)=>(
                  <div key={i} style={{ background:"#fff", border:"1px solid #e5e7eb", borderRadius:12, padding:"18px", textAlign:"center" }}>
                    <div style={{ fontSize:26, fontWeight:700, color:s.color||"#111827" }}>{s.value}</div>
                    <div style={{ fontSize:12, color:"#6b7280", marginTop:4 }}>{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Score Timeline */}
              <Card style={{ marginBottom:20 }}>
                <h3 style={{ margin:"0 0 16px", color:"#111827", fontSize:15 }}>Score History</h3>
                <div style={{ position:"relative" }}>
                  {myAttempts.slice().reverse().map((a,i) => {
                    const pct = Math.round(a.result.percentage);
                    const col = pct>=80?"#059669":pct>=60?"#2563eb":pct>=40?"#d97706":"#dc2626";
                    return (
                      <div key={a.id} style={{ display:"flex", gap:12, alignItems:"center", marginBottom:12 }}>
                        <div style={{ fontSize:12, color:"#9ca3af", width:90, flexShrink:0 }}>{new Date(a.submittedAt).toLocaleDateString()}</div>
                        <div style={{ flex:1, background:"#f3f4f6", borderRadius:6, height:28, overflow:"hidden", position:"relative" }}>
                          <div style={{ height:"100%", width:`${pct}%`, background:col, borderRadius:6, display:"flex", alignItems:"center", paddingLeft:10, transition:"width 0.5s", minWidth:40 }}>
                            <span style={{ fontSize:12, fontWeight:600, color:"#fff" }}>{pct}%</span>
                          </div>
                        </div>
                        <Badge color={col} small>{a.result.grade}</Badge>
                        <div style={{ fontSize:12, color:"#9ca3af", width:80, flexShrink:0, textOverflow:"ellipsis", overflow:"hidden", whiteSpace:"nowrap" }}>{a.quizTitle.slice(0,15)}</div>
                      </div>
                    );
                  })}
                </div>
              </Card>

              {/* Per Subject Performance */}
              <Card>
                <h3 style={{ margin:"0 0 16px", color:"#111827", fontSize:15 }}>Performance by Subject</h3>
                {SUBJECTS.map(subj => {
                  const subjAttempts = myAttempts.filter(a=>a.subject===subj);
                  if (subjAttempts.length===0) return null;
                  const avg = Math.round(subjAttempts.reduce((a,b)=>a+b.result.percentage,0)/subjAttempts.length);
                  const col = SUBJECT_META[subj].color;
                  return (
                    <div key={subj} style={{ display:"flex", gap:12, alignItems:"center", marginBottom:14 }}>
                      <i className={`ti ${SUBJECT_META[subj].icon}`} style={{ color:col, fontSize:18, width:20, flexShrink:0 }} />
                      <div style={{ width:100, fontSize:13, color:"#374151", fontWeight:500 }}>{subj}</div>
                      <div style={{ flex:1, background:"#f3f4f6", borderRadius:6, height:20 }}>
                        <div style={{ height:"100%", width:`${avg}%`, background:col, borderRadius:6 }} />
                      </div>
                      <div style={{ fontSize:13, fontWeight:600, color:col, width:40 }}>{avg}%</div>
                      <div style={{ fontSize:12, color:"#9ca3af", width:50 }}>{subjAttempts.length} try</div>
                    </div>
                  );
                })}
              </Card>
            </>
          )}
        </div>
      );
    }

    return null;
  };

  // ---- ATTEMPT DETAIL MODAL ----
  const renderAttemptModal = () => {
    if (!viewAttempt) return null;
    const a = viewAttempt;
    return (
      <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.5)", zIndex:2000, overflowY:"auto", padding:20 }} onClick={e=>{if(e.target===e.currentTarget)setViewAttempt(null)}}>
        <div style={{ background:"#fff", borderRadius:16, maxWidth:720, margin:"20px auto", padding:32 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
            <h2 style={{ margin:0, color:"#111827" }}>Quiz Result Details</h2>
            <button onClick={()=>setViewAttempt(null)} style={{ background:"#f3f4f6", border:"none", borderRadius:8, width:36, height:36, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <i className="ti ti-x" style={{ fontSize:18 }} />
            </button>
          </div>
          <div style={{ display:"flex", gap:16, marginBottom:20, flexWrap:"wrap" }}>
            <div><div style={{ fontSize:12, color:"#6b7280" }}>Student</div><div style={{ fontWeight:600 }}>{a.studentName}</div></div>
            <div><div style={{ fontSize:12, color:"#6b7280" }}>Quiz</div><div style={{ fontWeight:600 }}>{a.quizTitle}</div></div>
            <div><div style={{ fontSize:12, color:"#6b7280" }}>Score</div><div style={{ fontWeight:700, color:GRADE_COLOR(a.result.grade), fontSize:18 }}>{Math.round(a.result.percentage)}% ({a.result.grade})</div></div>
            <div><div style={{ fontSize:12, color:"#6b7280" }}>Date</div><div>{new Date(a.submittedAt).toLocaleString()}</div></div>
          </div>
          <div style={{ background:"#f9fafb", borderRadius:10, padding:16, marginBottom:20 }}>
            <div style={{ fontSize:13, fontWeight:600, color:"#374151", marginBottom:6 }}>AI Overall Feedback</div>
            <div style={{ fontSize:13, color:"#6b7280", lineHeight:1.6 }}>{a.result.overallFeedback}</div>
          </div>
          {a.quiz?.questions.map((q,i)=>{
            const sc = a.result.scores?.[i]||{};
            return (
              <div key={q.id} style={{ borderBottom:"1px solid #f3f4f6", paddingBottom:14, marginBottom:14 }}>
                <div style={{ display:"flex", justifyContent:"space-between" }}>
                  <span style={{ fontSize:14, color:"#111827", fontWeight:500 }}>Q{i+1}: {q.text}</span>
                  <span style={{ fontWeight:700, color:GRADE_COLOR(GRADE_MAP((sc.marksAwarded/q.marks)*100)) }}>{sc.marksAwarded||0}/{q.marks}</span>
                </div>
                <div style={{ fontSize:13, color:"#6b7280", marginTop:4 }}>Student: {a.answers[q.id]||"(No answer)"}</div>
                {sc.feedback && <div style={{ fontSize:12, color:"#374151", background:"#eff6ff", borderRadius:6, padding:"6px 10px", marginTop:6 }}>{sc.feedback}</div>}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // ---- MAIN DASHBOARD LAYOUT ----
  return (
    <div style={{ minHeight:"100vh", background:"#f1f5f9", fontFamily:"'Inter', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Inter:wght@400;500;600&display=swap');
        @keyframes slideIn { from{transform:translateX(20px);opacity:0} to{transform:translateX(0);opacity:1} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        * { box-sizing:border-box; }
        textarea:focus, input:focus, select:focus { outline:2px solid #2563eb !important; outline-offset:-1px; }
      `}</style>

      {notification && <Notification msg={notification.msg} type={notification.type} />}
      {renderAttemptModal()}

      {/* Top Nav */}
      <div style={{ background:"#0f1f3d", padding:"0 24px", display:"flex", alignItems:"center", height:58, position:"sticky", top:0, zIndex:100 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, flex:1 }}>
          <div style={{ width:34, height:34, background:"#f59e0b", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center" }}>
            <i className="ti ti-school" style={{ color:"#fff", fontSize:18 }} />
          </div>
          <div>
            <div style={{ color:"#fff", fontWeight:600, fontSize:14, lineHeight:1 }}>QUIZ MASTER</div>
            <div style={{ color:"#f59e0b", fontSize:9, letterSpacing:2 }}>NA MR. JOSEPH SIR</div>
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:16 }}>
          <Avatar name={currentUser?.name} size={32} role={role} />
          <div style={{ display:"none" }} className="user-name-text">
            <div style={{ color:"#fff", fontSize:13, fontWeight:500 }}>{currentUser?.name}</div>
            <div style={{ color:"rgba(255,255,255,0.5)", fontSize:10, textTransform:"capitalize" }}>{role}</div>
          </div>
          <button onClick={handleLogout} style={{ background:"rgba(255,255,255,0.1)", border:"1px solid rgba(255,255,255,0.15)", color:"rgba(255,255,255,0.7)", borderRadius:8, padding:"6px 12px", cursor:"pointer", fontSize:12, display:"flex", alignItems:"center", gap:6 }}>
            <i className="ti ti-logout" style={{ fontSize:14 }} /> Logout
          </button>
        </div>
      </div>

      <div style={{ display:"flex", minHeight:"calc(100vh - 58px)" }}>
        {/* Sidebar */}
        <div style={{ width:220, background:"#fff", borderRight:"1px solid #e5e7eb", padding:"20px 12px", flexShrink:0 }}>
          <div style={{ marginBottom:20, padding:"0 8px" }}>
            <div style={{ fontWeight:600, color:"#111827", fontSize:14 }}>{currentUser?.name}</div>
            <div style={{ fontSize:12, color:"#9ca3af", textTransform:"capitalize", marginTop:2 }}>{role} account</div>
          </div>
          {(tabs[role]||[]).map(([id,icon,label,count])=>(
            <button key={id} onClick={()=>setDashTab(id)} style={{ width:"100%", display:"flex", alignItems:"center", gap:10, padding:"10px 12px", borderRadius:8, border:"none", cursor:"pointer", marginBottom:4, background:dashTab===id?"#eff6ff":"transparent", color:dashTab===id?"#1d4ed8":"#374151", fontWeight:dashTab===id?600:400, fontSize:13, textAlign:"left", transition:"all 0.15s" }}>
              <i className={`ti ${icon}`} style={{ fontSize:17, flexShrink:0 }} />
              <span style={{ flex:1 }}>{label}</span>
              {count>0 && <span style={{ background:"#dc2626", color:"#fff", borderRadius:10, padding:"1px 7px", fontSize:11, fontWeight:700 }}>{count}</span>}
            </button>
          ))}
        </div>

        {/* Main Content */}
        <div style={{ flex:1, padding:"28px", overflowY:"auto" }}>
          <div style={{ maxWidth:900 }}>
            {renderDashContent()}
          </div>
        </div>
      </div>
    </div>
  );
}
