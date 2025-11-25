
import React, { useState, useRef } from 'react';
import { 
  User as UserIcon, Music, Upload, Activity, Settings, LogOut, 
  FileAudio, AlertTriangle, Cpu, BarChart3, Zap, Gauge, Layers, 
  Waves, Lock, Download, Eye, UploadCloud, CheckCircle2, Sliders,
  Mic2, Speaker, Radio, Info, ChevronDown, ChevronUp, Wrench, FileText,
  FileCheck, ShieldCheck
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Cell, RadialBarChart, RadialBar, PolarAngleAxis
} from 'recharts';
import { UserRole, AuthState, AnalysisReport } from './types';
import { analyzeAudio } from './services/geminiService';

// --- Theme Constants ---
const THEME = {
  glass: "bg-[#121212]/80 backdrop-blur-md border border-white/5 shadow-xl",
  activeNav: "bg-[#4F46E5] text-white shadow-[0_0_15px_rgba(79,70,229,0.4)]",
  inactiveNav: "text-gray-400 hover:text-white hover:bg-white/5",
};

// --- Mock Data for Initial State ---
const INITIAL_SPECTRUM_DATA = Array.from({ length: 24 }, (_, i) => ({
  frequency: `${Math.floor(20 * Math.pow(1000, i / 24))}Hz`,
  amplitude: -60 - Math.random() * 20,
  isProblematic: false
}));

// --- UI Components ---

const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { 
  variant?: 'primary' | 'secondary' | 'outline' | 'success';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}> = ({ children, className = '', variant = 'primary', size = 'md', loading = false, ...props }) => {
  const variants = {
    primary: "bg-[#4F46E5] hover:bg-[#4338ca] text-white shadow-lg shadow-indigo-500/30",
    secondary: "bg-white/10 hover:bg-white/20 text-white border border-white/10",
    outline: "bg-transparent border border-gray-600 text-gray-300 hover:border-gray-300 hover:text-white",
    success: "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-500/30",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2.5",
    lg: "px-6 py-3 text-lg"
  };

  return (
    <button className={`${sizes[size]} rounded-xl font-medium transition-all flex items-center justify-center gap-2 disabled:opacity-50 ${variants[variant]} ${className}`} disabled={loading || props.disabled} {...props}>
      {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : children}
    </button>
  );
};

const Card: React.FC<{ children: React.ReactNode, className?: string, title?: string, icon?: any }> = ({ children, className = '', title, icon: Icon }) => (
  <div className={`rounded-2xl p-6 ${THEME.glass} ${className} flex flex-col`}>
    {title && (
      <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
        {Icon && <Icon size={14} />} {title}
      </h3>
    )}
    {children}
  </div>
);

// --- SPECIFIC TOOL VIEWS ---

const SpectrumView: React.FC<{ data: AnalysisReport | null }> = ({ data }) => (
  <div className="h-full flex flex-col gap-6">
    <Card className="flex-1 min-h-[400px]" title="Real-Time FFT Analyzer" icon={Activity}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data?.frequencyData || INITIAL_SPECTRUM_DATA}>
          <defs>
            <linearGradient id="spectrumGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
          <XAxis dataKey="frequency" stroke="#444" tick={{fontSize: 10}} />
          <YAxis stroke="#444" tick={{fontSize: 10}} domain={[-80, 0]} label={{ value: 'dB', angle: -90, position: 'insideLeft' }} />
          <Tooltip contentStyle={{ backgroundColor: '#000', border: '1px solid #333' }} itemStyle={{ color: '#fff' }} />
          <Area type="monotone" dataKey="amplitude" stroke="#4F46E5" fill="url(#spectrumGradient)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </Card>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card className="flex items-center justify-between">
        <span className="text-gray-400 text-sm">Peak Freq</span>
        <span className="text-xl font-mono text-white">120 Hz</span>
      </Card>
      <Card className="flex items-center justify-between">
        <span className="text-gray-400 text-sm">Slope</span>
        <span className="text-xl font-mono text-white">4.5 dB/oct</span>
      </Card>
      <Card className="flex items-center justify-between">
        <span className="text-gray-400 text-sm">Floor</span>
        <span className="text-xl font-mono text-white">-72 dB</span>
      </Card>
    </div>
  </div>
);

const ResonanceView: React.FC<{ data: AnalysisReport | null }> = ({ data }) => {
  const chartData = data?.frequencyData || INITIAL_SPECTRUM_DATA;
  
  const spectralIssues = [
    { id: 'Boomy', range: '80-150 Hz', desc: 'Previše basa' },
    { id: 'Muddy', range: '150-300 Hz', desc: 'Mutno, nejasno' },
    { id: 'Boxy', range: '250-500 Hz', desc: 'Kutijast zvuk' },
    { id: 'Honky', range: '500-1.2k Hz', desc: 'Megafon efekat' },
    { id: 'Nasal', range: '800-1.5k Hz', desc: 'Nosni zvuk' },
    { id: 'Harsh', range: '2k-5k Hz', desc: 'Oštro, bolno' },
    { id: 'Sibilant', range: '5k-8k Hz', desc: 'Previše "S", "SH"' },
    { id: 'Airy', range: '10k+ Hz', desc: 'Previše šuma' },
    { id: 'Plosive', range: '80-150 Hz', desc: 'P/B udarci' },
    { id: 'Thin', range: '200-500 Hz', desc: 'Nedostaje telo' },
    { id: 'Overcompressed', range: 'Dynamics', desc: 'Bez dinamike' },
    { id: 'Undercompressed', range: 'Dynamics', desc: 'Nekontrolisano' },
    { id: 'Room', range: 'Reverb', desc: 'Loša akustika' },
    { id: 'Clicks', range: 'Noise', desc: 'Šumovi/Dahovi' },
  ];

  return (
    <div className="h-full flex flex-col md:flex-row gap-6">
      <div className="flex-1 flex flex-col gap-6">
        <Card className="flex-1 min-h-[300px]" title="Resonance & Q-Factor" icon={Zap}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
              <XAxis dataKey="frequency" stroke="#444" tick={{fontSize: 10}} />
              <YAxis stroke="#444" tick={{fontSize: 10}} />
              <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: '#000', border: '1px solid #333' }} />
              <Bar dataKey="amplitude" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.isProblematic ? '#EF4444' : '#333'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="w-full md:w-96 flex flex-col gap-4">
        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
          <AlertTriangle size={14} /> Spectral Character Matrix
        </h3>
        <div className="grid grid-cols-1 gap-3 overflow-y-auto pr-2 custom-scrollbar" style={{maxHeight: '600px'}}>
           {spectralIssues.map(issue => {
             // Find specific issue details in the report
             const detectedIssue = data?.issues.find(i => i.name.includes(issue.id));
             const isDetected = !!detectedIssue;
             
             return (
               <div key={issue.id} className={`rounded-xl border transition-all ${
                 isDetected 
                   ? 'bg-[#1a0505] border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.15)] ring-1 ring-red-500/20' 
                   : 'bg-white/5 border-white/5 hover:bg-white/10'
               }`}>
                 <div className="p-3">
                   <div className="flex justify-between items-center mb-1">
                     <span className={`font-bold flex items-center gap-2 ${isDetected ? 'text-red-400' : 'text-gray-300'}`}>
                        {isDetected && <AlertTriangle size={12} className="fill-red-500/20 stroke-red-500"/>}
                        {issue.id}
                     </span>
                     <span className="text-[10px] font-mono text-gray-500 bg-black/30 px-1.5 py-0.5 rounded border border-white/5">{issue.range}</span>
                   </div>
                   {!isDetected && <p className="text-xs text-gray-500">{issue.desc}</p>}
                 </div>
                 
                 {isDetected && detectedIssue && (
                   <div className="bg-red-950/20 px-4 py-3 border-t border-red-500/10 rounded-b-xl">
                      <p className="text-xs text-red-200 mb-3 leading-relaxed">
                        {detectedIssue.description}
                      </p>
                      
                      <div className="bg-[#000000]/60 rounded-lg p-3 border-l-2 border-indigo-500">
                        <div className="flex items-center gap-2 mb-1">
                           <Wrench size={12} className="text-indigo-400" />
                           <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Solution / Fix</span>
                        </div>
                        <p className="text-sm text-gray-200 font-medium">
                           {detectedIssue.solution}
                        </p>
                      </div>
                   </div>
                 )}
               </div>
             );
           })}
        </div>
      </div>
    </div>
  );
};

const TonalView: React.FC<{ data: AnalysisReport | null }> = ({ data }) => {
  const tb = data?.tonalBalance || { low: 40, lowMid: 50, highMid: 60, high: 40 };
  const bands = [
    { name: 'Low (20-250Hz)', value: tb.low, color: '#3B82F6' },
    { name: 'Low-Mid (250-2k)', value: tb.lowMid, color: '#10B981' },
    { name: 'High-Mid (2k-8k)', value: tb.highMid, color: '#F59E0B' },
    { name: 'High (8k-20k)', value: tb.high, color: '#EC4899' },
  ];

  return (
    <div className="h-full flex flex-col gap-6 justify-center">
      <div className="grid grid-cols-4 gap-4 h-96 items-end p-8 bg-[#0A0A0A] rounded-2xl border border-white/10 relative overflow-hidden">
        {/* Target Curve Line (Visual Only) */}
        <div className="absolute top-1/2 w-full h-0.5 border-t border-dashed border-white/30 z-10"></div>
        
        {bands.map((band, idx) => (
          <div key={idx} className="flex flex-col items-center gap-3 h-full justify-end group">
            <div className="relative w-full h-full bg-[#1a1a1a] rounded-xl overflow-hidden">
              <div 
                className="absolute bottom-0 w-full transition-all duration-1000 ease-out hover:opacity-90"
                style={{ height: `${band.value}%`, backgroundColor: band.color }}
              />
            </div>
            <span className="text-xs font-bold text-gray-400 uppercase">{band.name.split(' ')[0]}</span>
            <span className="text-lg font-mono font-bold text-white">{band.value}%</span>
          </div>
        ))}
      </div>
      <Card title="Target Curve Comparison">
        <p className="text-gray-400">Analiza pokazuje {tb.low > 60 ? 'pojačan' : 'balansiran'} Low End u odnosu na "Modern Pop" referencu.</p>
      </Card>
    </div>
  );
};

const LoudnessView: React.FC<{ data: AnalysisReport | null }> = ({ data }) => (
  <div className="h-full flex flex-col gap-6">
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
       <Card title="Integrated LUFS" className="items-center justify-center py-12">
          <span className={`text-4xl md:text-5xl font-mono font-bold ${data && data.lufs > -9 ? 'text-red-500' : 'text-blue-400'}`}>
            {data?.lufs?.toFixed(1) || '-14.0'}
          </span>
          <span className="text-gray-500 text-sm mt-2">LUFS</span>
       </Card>
       <Card title="True Peak" className="items-center justify-center py-12">
          <span className={`text-4xl md:text-5xl font-mono font-bold ${data && data.truePeak > -1 ? 'text-red-500' : 'text-green-400'}`}>
            {data?.truePeak?.toFixed(1) || '-1.0'}
          </span>
          <span className="text-gray-500 text-sm mt-2">dBTP</span>
       </Card>
       <Card title="LRA (Range)" className="items-center justify-center py-12">
          <span className="text-4xl md:text-5xl font-mono font-bold text-yellow-400">
            {data?.dynamicRange?.toFixed(1) || '4.5'}
          </span>
          <span className="text-gray-500 text-sm mt-2">LU</span>
       </Card>
       <Card title="Crest Factor" className="items-center justify-center py-12">
          <span className="text-4xl md:text-5xl font-mono font-bold text-purple-400">12.2</span>
          <span className="text-gray-500 text-sm mt-2">dB</span>
       </Card>
    </div>
    <Card className="flex-1" title="Short-Term History">
       <div className="w-full h-full flex items-end gap-1 overflow-hidden opacity-50">
          {Array.from({length: 50}).map((_, i) => (
            <div key={i} className="flex-1 bg-blue-500/50 rounded-t-sm" style={{ height: `${20 + Math.random() * 40}%` }}></div>
          ))}
       </div>
    </Card>
  </div>
);

const StereoView: React.FC<{ data: AnalysisReport | null }> = ({ data }) => (
  <div className="h-full grid grid-cols-1 md:grid-cols-2 gap-6">
    <Card title="Vectorscope (Goniometer)" className="items-center justify-center relative overflow-hidden bg-black">
      {/* Simulation of Lissajous figure */}
      <div className="w-64 h-64 rounded-full border border-white/10 relative flex items-center justify-center">
         <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-green-500/20 to-transparent animate-pulse rounded-full transform rotate-45 scale-75 blur-xl"></div>
         <div className="absolute inset-0 bg-gradient-to-tl from-transparent via-green-500/20 to-transparent animate-pulse rounded-full transform -rotate-45 scale-50 blur-lg"></div>
         <div className="w-1 h-full bg-white/10 absolute top-0 left-1/2"></div>
         <div className="h-1 w-full bg-white/10 absolute top-1/2 left-0"></div>
         <span className="absolute top-2 text-xs text-gray-500 font-mono">+1</span>
         <span className="absolute bottom-2 text-xs text-gray-500 font-mono">-1</span>
         <span className="absolute left-2 text-xs text-gray-500 font-mono">L</span>
         <span className="absolute right-2 text-xs text-gray-500 font-mono">R</span>
      </div>
    </Card>
    <div className="flex flex-col gap-6">
      <Card title="Phase Correlation">
         <div className="mt-8 relative h-4 bg-gray-800 rounded-full overflow-hidden">
            <div className="absolute left-1/2 w-0.5 h-full bg-white z-10"></div>
            <div 
              className={`absolute h-full transition-all duration-1000 ${data && data.correlation < 0 ? 'bg-red-500' : 'bg-green-500'}`}
              style={{ 
                left: '50%', 
                width: `${Math.abs(data?.correlation || 0.8) * 50}%`,
                transform: data && data.correlation < 0 ? 'translateX(-100%)' : 'none'
              }}
            ></div>
         </div>
         <div className="flex justify-between text-xs text-gray-500 mt-2 font-mono">
            <span>-1 (Anti-Phase)</span>
            <span>0</span>
            <span>+1 (Mono)</span>
         </div>
         <p className="text-center mt-4 text-2xl font-mono font-bold text-white">
           {data?.correlation?.toFixed(2) || '+0.85'}
         </p>
      </Card>
      <Card title="Stereo Width (Side Content)">
         <div className="flex items-end justify-between h-32 px-8">
            <div className="w-16 bg-gray-700 rounded-t-lg h-3/4 relative group">
              <span className="absolute -bottom-6 w-full text-center text-xs text-gray-400">Mid</span>
            </div>
            <div className="w-16 bg-indigo-500 rounded-t-lg relative group transition-all duration-1000" style={{ height: `${data ? (data.stereoWidth / 1.5) : 50}%`}}>
              <span className="absolute -bottom-6 w-full text-center text-xs text-gray-400">Side</span>
            </div>
         </div>
         <p className="text-center mt-6 text-xl text-indigo-400 font-bold">{data?.stereoWidth || 100}% Width</p>
      </Card>
    </div>
  </div>
);

const TransientView: React.FC<{ data: AnalysisReport | null }> = ({ data }) => {
   const score = data?.transientScore || 75;
   return (
    <div className="h-full grid grid-cols-1 md:grid-cols-2 gap-6">
       <Card title="Punch Index" className="items-center justify-center">
          <ResponsiveContainer width="100%" height={250}>
            <RadialBarChart innerRadius="60%" outerRadius="100%" barSize={20} data={[{ name: 'Punch', value: score, fill: '#F59E0B' }]} startAngle={180} endAngle={0}>
              <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
              <RadialBar background dataKey="value" cornerRadius={10} />
              <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="fill-white text-4xl font-bold font-mono">
                {score}/100
              </text>
              <text x="50%" y="65%" textAnchor="middle" className="fill-gray-500 text-sm uppercase tracking-widest">Punch Score</text>
            </RadialBarChart>
          </ResponsiveContainer>
       </Card>
       <Card title="Transient Shaper Analysis">
          <div className="space-y-6 mt-4">
             <div>
                <div className="flex justify-between text-sm mb-2 text-gray-400"><span>Attack Sharpness</span> <span>High</span></div>
                <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                   <div className="h-full bg-orange-500 w-[80%]"></div>
                </div>
             </div>
             <div>
                <div className="flex justify-between text-sm mb-2 text-gray-400"><span>Sustain</span> <span>Balanced</span></div>
                <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                   <div className="h-full bg-blue-500 w-[60%]"></div>
                </div>
             </div>
             <div>
                <div className="flex justify-between text-sm mb-2 text-gray-400"><span>Micro-Dynamics</span> <span>Good</span></div>
                <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                   <div className="h-full bg-green-500 w-[75%]"></div>
                </div>
             </div>
          </div>
       </Card>
    </div>
   );
};

// --- SETTINGS VIEW ---
const SettingsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState('audio');
  const tabs = [
    { id: 'audio', label: 'Audio Engine', icon: Sliders },
    { id: 'display', label: 'Display', icon: Eye },
    { id: 'export', label: 'Export', icon: Download },
    { id: 'user', label: 'Korisnik', icon: UserIcon },
  ];

  return (
    <div className="max-w-4xl mx-auto h-full flex flex-col">
       <div className="flex gap-4 mb-8 border-b border-white/10 pb-1">
          {tabs.map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 px-2 flex items-center gap-2 text-sm font-medium transition-colors border-b-2 ${activeTab === tab.id ? 'border-[#4F46E5] text-white' : 'border-transparent text-gray-500 hover:text-white'}`}
            >
              <tab.icon size={16} /> {tab.label}
            </button>
          ))}
       </div>

       <div className={`flex-1 ${THEME.glass} rounded-2xl p-8`}>
          {activeTab === 'audio' && (
            <div className="space-y-8 animate-in fade-in">
               <h3 className="text-lg font-bold text-white mb-6">DSP Configuration</h3>
               <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-2">
                     <label className="text-sm text-gray-400 block">FFT Resolution</label>
                     <select className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg p-3 text-white focus:border-[#4F46E5] outline-none">
                        <option>2048 Points (Fast)</option>
                        <option selected>4096 Points (Balanced)</option>
                        <option>8192 Points (High Res)</option>
                     </select>
                  </div>
                  <div className="space-y-2">
                     <label className="text-sm text-gray-400 block">Windowing Function</label>
                     <select className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg p-3 text-white focus:border-[#4F46E5] outline-none">
                        <option selected>Hann</option>
                        <option>Blackman-Harris</option>
                        <option>Rectangular</option>
                     </select>
                  </div>
                  <div className="space-y-2">
                     <label className="text-sm text-gray-400 block">Metering Standard</label>
                     <div className="flex gap-4 pt-2">
                       <label className="flex items-center gap-2 cursor-pointer text-gray-300"><input type="radio" name="lufs" defaultChecked className="accent-[#4F46E5]"/> EBU R128</label>
                       <label className="flex items-center gap-2 cursor-pointer text-gray-300"><input type="radio" name="lufs" className="accent-[#4F46E5]"/> ITU-R BS.1770</label>
                     </div>
                  </div>
               </div>
            </div>
          )}
          {activeTab === 'display' && (
             <div className="space-y-6 animate-in fade-in">
               <div className="flex items-center justify-between py-4 border-b border-white/5">
                  <span className="text-white">Dark Mode</span>
                  <div className="w-12 h-6 bg-[#4F46E5] rounded-full relative cursor-pointer"><div className="w-4 h-4 bg-white rounded-full absolute top-1 right-1"></div></div>
               </div>
               <div className="flex items-center justify-between py-4 border-b border-white/5">
                  <span className="text-white">Show Grid Lines</span>
                  <div className="w-12 h-6 bg-[#4F46E5] rounded-full relative cursor-pointer"><div className="w-4 h-4 bg-white rounded-full absolute top-1 right-1"></div></div>
               </div>
               <div className="space-y-2 pt-4">
                  <label className="text-sm text-gray-400">Spectrum Theme</label>
                  <div className="flex gap-3">
                     <div className="w-16 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded cursor-pointer border-2 border-white"></div>
                     <div className="w-16 h-10 bg-gradient-to-r from-green-900 to-red-600 rounded cursor-pointer opacity-50"></div>
                     <div className="w-16 h-10 bg-[#0A0A0A] border border-green-500 rounded cursor-pointer opacity-50 relative"><div className="absolute top-1/2 left-0 w-full h-0.5 bg-green-500"></div></div>
                  </div>
               </div>
             </div>
          )}
          {activeTab === 'user' && (
             <div className="space-y-6 animate-in fade-in">
                <div className="flex items-center gap-4">
                   <div className="w-20 h-20 bg-[#4F46E5] rounded-full flex items-center justify-center text-2xl font-bold">M</div>
                   <Button variant="outline" size="sm">Promeni Sliku</Button>
                </div>
                <div className="space-y-2">
                   <label className="text-sm text-gray-400">Ime Studija</label>
                   <input type="text" value="EVLFRQ Studio" className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg p-3 text-white"/>
                </div>
             </div>
          )}
       </div>
    </div>
  );
};


// --- MAIN LAYOUT & LOGIC ---

const App: React.FC = () => {
  const [auth, setAuth] = useState<AuthState>({ isAuthenticated: false, user: null });
  const [currentView, setCurrentView] = useState('spectrum');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Authentication Mock
  const handleLogin = (role: UserRole) => {
    setAuth({
      isAuthenticated: true,
      user: {
        id: '1', 
        username: role === UserRole.ADMIN ? 'Admin' : 'Producer', 
        email: 'user@leflow.com', 
        role, 
        access: { hasAccess: true, accessType: 'LIFETIME' } 
      }
    });
  };

  const processFile = async (file: File) => {
    if (!file.type.includes('audio')) {
      alert("Molimo vas da otpremite validan audio fajl (.mp3, .wav).");
      return;
    }

    const MAX_FILE_SIZE = 60 * 1024 * 1024; // 60MB
    if (file.size > MAX_FILE_SIZE) {
      alert("Fajl je preveliki. Maksimalna dozvoljena veličina je 60MB.");
      return;
    }

    setIsAnalyzing(true);
    try {
      const result = await analyzeAudio(file);
      setReport(result);
      setCurrentView('resonance'); // Switch to resonance view to show detected issues first
    } catch (err) {
      console.error(err);
      alert("Greška pri analizi! Pokušajte ponovo.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleExportFix = () => {
    if (!report) return;

    const content = `
EVLFRQ | ENGINEERING LOG
=======================
Date: ${new Date().toLocaleDateString()}
File: ${report.fileName}
Mix Grade: ${report.mixGrade} (${report.mixScore}/100)
-----------------------

DETECTED ISSUES & SOLUTIONS:

${report.issues.map((issue, i) => `
[${i + 1}] ${issue.name.toUpperCase()}
Issue:    ${issue.description}
Solution: ${issue.solution}
`).join('\n')}

-----------------------
SUMMARY:
${report.summary}

-----------------------
Generated by EVLFRQ DSP Platform
Studio LeFlow
    `.trim();

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EVLFRQ_Fix_Log_${report.fileName}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Upload Handlers
  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await processFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  if (!auth.isAuthenticated) return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4 relative overflow-hidden">
       <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(79,70,229,0.1),transparent_50%)]"></div>
       <Card className="max-w-md w-full text-center relative z-10 border-white/10">
          <div className="w-16 h-16 bg-[#4F46E5] rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-2xl shadow-indigo-500/40">
            <Music size={32} className="text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2 tracking-tighter">EVLFRQ</h1>
          <p className="text-gray-400 mb-8">Evil Frequency Analysis <span className="text-[#4F46E5]">by Studio LeFlow</span></p>
          <div className="space-y-3">
            <Button onClick={() => handleLogin(UserRole.PRODUCER)} className="w-full py-4 text-lg">Producer Login</Button>
            <Button onClick={() => handleLogin(UserRole.ADMIN)} variant="secondary" className="w-full py-4">Admin Access</Button>
          </div>
       </Card>
    </div>
  );

  const hasAccess = auth.user?.access.hasAccess || auth.user?.role === UserRole.ADMIN;

  const renderContent = () => {
    if (!hasAccess && currentView !== 'settings') {
      return (
        <div className="h-full flex flex-col items-center justify-center text-center animate-in zoom-in duration-300">
           <div className="w-20 h-20 bg-[#1A1A1A] rounded-full flex items-center justify-center mb-6 border border-white/10 relative">
             <Lock size={32} className="text-gray-500" />
             <div className="absolute -top-2 -right-2 bg-[#4F46E5] text-xs px-2 py-1 rounded-full font-bold">PRO</div>
           </div>
           <h2 className="text-2xl font-bold text-white mb-2">Pristup Zaključan</h2>
           <p className="text-gray-400 max-w-sm mb-6">Ovaj alat zahteva premium licencu. Kontaktirajte administratora.</p>
           <Button>Nadogradi Nalog</Button>
        </div>
      );
    }

    if (currentView === 'settings') return <SettingsView />;

    // Common Header for Tool Views
    return (
      <div className="h-full flex flex-col">
         {/* Tool Toolbar */}
         <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                 {currentView === 'spectrum' && <Activity className="text-[#4F46E5]"/>}
                 {currentView === 'resonance' && <Zap className="text-[#4F46E5]"/>}
                 {currentView === 'tonal' && <BarChart3 className="text-[#4F46E5]"/>}
                 {currentView === 'lufs' && <Gauge className="text-[#4F46E5]"/>}
                 {currentView === 'stereo' && <Layers className="text-[#4F46E5]"/>}
                 {currentView === 'transient' && <Waves className="text-[#4F46E5]"/>}
                 {currentView === 'spectrum' && "Spectrum Analyzer"}
                 {currentView === 'resonance' && "Resonance Detector"}
                 {currentView === 'tonal' && "Tonal Balance"}
                 {currentView === 'lufs' && "Loudness Meter"}
                 {currentView === 'stereo' && "Stereo & Phase"}
                 {currentView === 'transient' && "Transient Meter"}
              </h2>
              {report && <p className="text-xs text-gray-500 font-mono mt-1">{report.fileName} • {report.detectedKey} • {report.duration}</p>}
            </div>
            
            <div className="flex gap-3">
               <input type="file" ref={fileInputRef} className="hidden" accept="audio/*" onChange={handleFileInputChange} />
               <Button onClick={() => fileInputRef.current?.click()} loading={isAnalyzing} size="sm">
                  <UploadCloud size={16} /> {report ? "Učitaj Novi" : "Učitaj Audio"}
               </Button>
            </div>
         </div>

         {/* Tool Content */}
         <div className="flex-1 overflow-hidden relative">
            {isAnalyzing && (
               <div className="absolute inset-0 z-50 bg-[#050505]/90 backdrop-blur-sm flex flex-col items-center justify-center text-center">
                  <Cpu size={48} className="text-[#4F46E5] animate-pulse mb-4" />
                  <h3 className="text-xl font-bold text-white">Processing Audio Signal...</h3>
                  <p className="text-gray-400 text-sm mt-2">Computing FFT, Dynamics & Spectral Balance...</p>
               </div>
            )}
            
            {!report && !isAnalyzing ? (
               <div 
                 className={`h-full flex flex-col items-center justify-center border-2 border-dashed rounded-2xl transition-all duration-300 p-8 text-center ${
                   isDragging 
                     ? 'border-[#4F46E5] bg-[#4F46E5]/10 scale-[0.99]' 
                     : 'border-white/10 bg-white/5 hover:bg-white/10'
                 }`}
               >
                  <UploadCloud size={48} className={`mb-6 transition-colors ${isDragging ? 'text-[#4F46E5]' : 'text-gray-500'}`} />
                  
                  <h3 className="text-lg font-bold text-white mb-2">
                    {isDragging ? "Pustite Vokalni Stem" : "Učitajte Vokalni Stem (Dry/Raw)"}
                  </h3>
                  <p className="text-gray-400 font-medium mb-8">
                    {isDragging ? "Spreman za analizu..." : "Prevucite fajl ili kliknite za pretragu"}
                  </p>
                  
                  <div className="bg-[#0A0A0A]/50 p-4 rounded-xl border border-white/5 text-center max-w-md mx-auto">
                      <div className="flex items-start gap-3 text-left">
                         <Info className="text-indigo-400 shrink-0 mt-0.5" size={16} />
                         <p className="text-xs text-gray-400 leading-relaxed">
                            <span className="text-indigo-400 font-bold block mb-1 uppercase tracking-wider">Profesionalni Savet</span>
                            Za najprecizniju detekciju rezonanci i tonalnog balansa, molimo vas otpremite isključivo <span className="text-white font-medium">neobrađen (Dry) vokalni stem</span> celom dužinom trake. <br/><br/>
                            <span className="text-gray-600">Formati: .WAV, .MP3 (Max 60MB)</span>
                         </p>
                      </div>
                  </div>
               </div>
            ) : (
               <>
                 {currentView === 'spectrum' && <SpectrumView data={report} />}
                 {currentView === 'resonance' && <ResonanceView data={report} />}
                 {currentView === 'tonal' && <TonalView data={report} />}
                 {currentView === 'lufs' && <LoudnessView data={report} />}
                 {currentView === 'stereo' && <StereoView data={report} />}
                 {currentView === 'transient' && <TransientView data={report} />}
               </>
            )}
         </div>

         {/* AI Summary Footer (Always Visible if report exists) */}
         {report && (
            <div className="mt-6 p-5 bg-[#121212] border border-white/10 rounded-xl flex items-start gap-6 animate-in slide-in-from-bottom-4 shadow-2xl">
               {/* Mix Grade Badge */}
               <div className="flex flex-col items-center gap-1 min-w-[80px]">
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center border-4 text-2xl font-bold bg-black shadow-inner
                    ${report.mixGrade === 'S' || report.mixGrade === 'A' ? 'border-emerald-500 text-emerald-400' : ''}
                    ${report.mixGrade === 'B' ? 'border-blue-500 text-blue-400' : ''}
                    ${report.mixGrade === 'C' ? 'border-yellow-500 text-yellow-400' : ''}
                    ${report.mixGrade === 'D' || report.mixGrade === 'F' ? 'border-red-500 text-red-400' : ''}
                  `}>
                    {report.mixGrade}
                  </div>
                  <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Mix Score: {report.mixScore}</span>
               </div>

               <div className="flex-1">
                  <h4 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                    <FileText size={16} className="text-[#4F46E5]"/>
                    Mix Analysis Report (Summary)
                  </h4>
                  <p className="text-sm text-gray-400 leading-relaxed mb-3">"{report.summary}"</p>
                  <div className="flex gap-2 flex-wrap">
                     {report.issues.slice(0, 3).map((issue, i) => (
                        <span key={i} className="text-[10px] bg-red-950/40 text-red-300 px-2 py-1 rounded border border-red-500/20 flex items-center gap-1">
                           <AlertTriangle size={10} /> {issue.name}
                        </span>
                     ))}
                  </div>
               </div>

               <div className="flex flex-col gap-2">
                 <Button onClick={handleExportFix} variant="success" size="sm" className="whitespace-nowrap">
                   <FileCheck size={16} /> Export Fix Report
                 </Button>
                 <Button variant="outline" size="sm" className="whitespace-nowrap opacity-60 hover:opacity-100" title="Premium Feature">
                   <ShieldCheck size={16} /> Pro Certify
                 </Button>
               </div>
            </div>
         )}
      </div>
    );
  };

  const navItems = [
    { id: 'spectrum', icon: Activity, label: 'Spectrum Analyzer' },
    { id: 'resonance', icon: Zap, label: 'Resonance Detector' },
    { id: 'tonal', icon: BarChart3, label: 'Tonal Balance' },
    { id: 'lufs', icon: Gauge, label: 'LUFS / Loudness' },
    { id: 'stereo', icon: Layers, label: 'Stereo & Phase' },
    { id: 'transient', icon: Waves, label: 'Transient Meter' },
  ];

  return (
    <div 
      className="flex h-screen bg-[#050505] text-gray-100 font-sans selection:bg-[#4F46E5] selection:text-white"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Global Drag Overlay */}
      {isDragging && (
        <div className="fixed inset-0 z-[100] bg-[#050505]/95 backdrop-blur-md border-4 border-[#4F46E5] border-dashed m-4 rounded-3xl flex flex-col items-center justify-center animate-in fade-in duration-200 pointer-events-none">
           <UploadCloud size={64} className="text-[#4F46E5] animate-bounce mb-6" />
           <h2 className="text-3xl font-bold text-white mb-2">Import Vokalnog Stema</h2>
           <p className="text-indigo-300 text-lg">Otpuštanje pokreće analizu sirovog signala</p>
           <div className="mt-8 flex gap-4 text-gray-500 text-sm font-mono">
              <span className="flex items-center gap-2"><CheckCircle2 size={14}/> DRY SIGNAL</span>
              <span className="flex items-center gap-2"><CheckCircle2 size={14}/> NO REVERB</span>
              <span className="flex items-center gap-2"><CheckCircle2 size={14}/> NO COMPRESSION</span>
           </div>
        </div>
      )}

      {/* Sidebar */}
      <aside className="w-72 bg-[#080808] border-r border-white/5 flex flex-col z-20">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-[#4F46E5] to-purple-600 rounded-lg flex items-center justify-center font-bold text-white shadow-lg">E</div>
          <div>
             <span className="font-bold text-lg tracking-wide text-white block leading-none">EVLFRQ</span>
             <span className="text-[10px] text-gray-500 font-mono">BY STUDIO LEFLOW</span>
          </div>
        </div>
        
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          <div className="text-xs font-bold text-gray-600 uppercase tracking-widest mb-3 px-4">Core Tools</div>
          {navItems.map(item => (
            <button 
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium text-sm group ${currentView === item.id ? THEME.activeNav : THEME.inactiveNav}`}
            >
              <item.icon size={18} /> {item.label}
            </button>
          ))}
          
          <div className="text-xs font-bold text-gray-600 uppercase tracking-widest mb-3 px-4 mt-8">System</div>
          <button onClick={() => setCurrentView('settings')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm ${currentView === 'settings' ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white'}`}>
            <Settings size={18} /> Podešavanja
          </button>
        </nav>

        <div className="p-4 border-t border-white/5 bg-[#0A0A0A]">
           <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 bg-gray-800 rounded-full flex items-center justify-center text-xs font-bold">{auth.user?.username[0]}</div>
              <div className="flex-1 overflow-hidden">
                 <p className="text-sm font-bold truncate">{auth.user?.username}</p>
                 <p className="text-[10px] text-gray-500 uppercase">{auth.user?.role}</p>
              </div>
           </div>
           <button onClick={() => setAuth({isAuthenticated: false, user: null})} className="flex items-center gap-2 text-xs text-red-400 hover:text-red-300 transition-colors w-full justify-center py-2 rounded hover:bg-red-500/5">
             <LogOut size={14} /> Odjavi se
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative bg-gradient-to-br from-[#050505] to-[#0A0A0A]">
         {/* Top Status Bar */}
         <header className="h-14 border-b border-white/5 flex items-center justify-between px-8 bg-[#050505]/50 backdrop-blur-sm z-10">
            <div className="flex items-center gap-2 text-xs text-gray-500 font-mono">
               <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span> SYSTEM ONLINE
            </div>
            <div className="flex items-center gap-4 text-xs font-mono text-gray-500">
               <span>AUDIO ENGINE: READY</span>
               <span>v2.5.1 BUILD</span>
            </div>
         </header>

         <div className="flex-1 overflow-y-auto p-8">
            {renderContent()}
         </div>
      </main>
    </div>
  );
};

export default App;
