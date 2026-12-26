import { useEffect, useMemo, useRef, useState } from 'react';
import { Archive, ArrowRight, BarChart3, Bath, BedDouble, Bell, Building2, Calculator, Car, Check, ChevronLeft, ChevronRight, CircleUserRound, Compass, Copy, CopyCheck, Eye, Fan, Fence, Flame, Gauge, Globe2, Heart, Home as HomeIcon, ImagePlus, Languages, Lightbulb, Lock, Mail, MapPin, Menu, MessageCircle, Moon, ParkingCircle, Phone, Plus, Search, ShieldAlert, ShieldCheck, SlidersHorizontal, Snowflake, Sparkles, Sprout, Store, Sun, Trash2, Trees, UtensilsCrossed, Users, WashingMachine, Waves, Wifi, Wind, Wrench, X, Zap } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Session } from '@supabase/supabase-js';

function useScrollReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('revealed'); observer.unobserve(entry.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    el.classList.add('reveal-trigger');
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return ref;
}

function useCountUp(target: number, duration = 1400) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (target <= 0) { setValue(0); return; }
    let raf = 0; const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.floor(target * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

function useParallax() {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      setOffset({ x, y });
    };
    window.addEventListener('mousemove', handler, { passive: true });
    return () => window.removeEventListener('mousemove', handler);
  }, []);
  return offset;
}

function PageTransition({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(false);
  const key = children?.toString();
  useEffect(() => {
    setVisible(false);
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, [key]);
  return <div className={visible ? 'page-enter-active' : 'page-enter'}>{children}</div>;
}

type Page = 'home' | 'properties' | 'property' | 'businesses' | 'business' | 'about' | 'services' | 'valuation' | 'news' | 'article' | 'contact' | 'fun' | 'admin';
type DealType = 'Vendita' | 'Affitto' | 'Condivisione' | 'Asta';
type Property = { id: string; title: string; city: string; category: string; deal_type: DealType; price: number; sqm: number; rooms: number; bathrooms: number; energy_class: string; description: string; featured?: boolean; amenities?: string[]; images?: string[]; property_type?: string; floor?: string; condition?: string };
type AmenityDef = { key: string; label: string; icon: typeof Car };
const baseAmenities: AmenityDef[] = [
  { key: 'garage', label: 'Garage / Box auto', icon: Car },
  { key: 'parking', label: 'Parcheggio', icon: ParkingCircle },
  { key: 'garden', label: 'Giardino', icon: Trees },
  { key: 'terrace', label: 'Terrazzo / Balcone', icon: HomeIcon },
  { key: 'elevator', label: 'Ascensore', icon: Gauge },
  { key: 'ac', label: 'Aria condizionata', icon: Snowflake },
  { key: 'heating', label: 'Riscaldamento autonomo', icon: Flame },
  { key: 'furnished', label: 'Arredato', icon: BedDouble },
];
const extraAmenities: AmenityDef[] = [
  { key: 'wifi', label: 'Wi-Fi / Fibra', icon: Wifi },
  { key: 'security', label: 'Sistema di allarme', icon: ShieldCheck },
  { key: 'alarm', label: 'Videosorveglianza', icon: Compass },
  { key: 'pool', label: 'Piscina', icon: Waves },
  { key: 'fireplace', label: 'Caminetto', icon: Flame },
  { key: 'solar', label: 'Pannelli solari', icon: Sun },
  { key: 'photovoltaic', label: 'Fotovoltaico', icon: Zap },
  { key: 'domotics', label: 'Domotica', icon: Lightbulb },
  { key: 'dishwasher', label: 'Lavastoviglie', icon: UtensilsCrossed },
  { key: 'washer', label: 'Lavatrice', icon: WashingMachine },
  { key: 'oven', label: 'Forno', icon: UtensilsCrossed },
  { key: 'window_double', label: 'Infissi a doppio vetro', icon: Building2 },
  { key: 'mosquito', label: 'Zanzariere', icon: Wind },
  { key: 'gated', label: 'Condominio recintato', icon: Fence },
  { key: 'concierge', label: 'Portineria', icon: CircleUserRound },
  { key: 'basement', label: 'Cantina', icon: Building2 },
  { key: 'attic', label: 'Mansarda', icon: HomeIcon },
  { key: 'bathroom_window', label: 'Bagno con finestra', icon: Bath },
  { key: 'ventilation', label: 'Sistema VMC', icon: Fan },
  { key: 'lawn', label: 'Prato all’inglese', icon: HomeIcon },
  { key: 'irrigation', label: 'Irrigazione automatica', icon: Sprout },
  { key: 'outdoor_kitchen', label: 'Cucina esterna', icon: Flame },
  { key: 'ev_charger', label: 'Colonnina EV', icon: Zap },
];
const energyClasses = [
  { class: 'A4', label: 'Massima efficienza', color: '#006b3c' },
  { class: 'A3', label: 'Altissima efficienza', color: '#00873c' },
  { class: 'A2', label: 'Alta efficienza', color: '#339933' },
  { class: 'A1', label: 'Alta efficienza', color: '#66b32d' },
  { class: 'B', label: 'Buona efficienza', color: '#99cc00' },
  { class: 'C', label: 'Media efficienza', color: '#cccc00' },
  { class: 'D', label: 'Sufficiente', color: '#e6b800' },
  { class: 'E', label: 'Bassa efficienza', color: '#e68a00' },
  { class: 'F', label: 'Molto bassa', color: '#e64d00' },
  { class: 'G', label: 'Minima efficienza', color: '#cc0000' },
];
const energyClassDef = (cls: string) => energyClasses.find(c => c.class === cls) ?? energyClasses[energyClasses.length - 1];
const allAmenities = [...baseAmenities, ...extraAmenities];
const amenityLabel = (key: string) => allAmenities.find(a => a.key === key)?.label ?? key;
const amenityIcon = (key: string) => allAmenities.find(a => a.key === key)?.icon ?? Check;
type Business = { id: string; title: string; city: string; sector: string; deal_type: 'Vendita' | 'Affitto'; price: number; revenue: number; employees: number; sqm: number; description: string; featured?: boolean; amenities?: string[]; images?: string[] };
const businessSectors = ['Bar/Caffè', 'Ristorante/Pizzeria', 'Negozio/Commercio', 'Officina/Auto', 'Estetica/Wellness', 'Albergo/Struttura', 'Altro'];
const fallbackBusinesses: Business[] = [];
type ContactInfo = { phones: string[]; emails: string[]; addresses: string[] };

const dealTypes: DealType[] = ['Vendita', 'Affitto', 'Condivisione', 'Asta'];
const propertyTypes = ['Appartamento', 'Casa indipendente', 'Villa', 'Ufficio', 'Garage', 'Terreno'];
const floorOptions = ['PT', '1', '2', '3', '4', '5+', 'Ultimo'];
const conditionOptions = ['Nuova costruzione', 'Ristrutturato', 'Da ristrutturare', 'Seconda mano'];
const filterAmenityKeys = ['garage', 'parking', 'terrace', 'garden', 'elevator', 'pool', 'basement', 'ac', 'furnished'];
const fallbackProperties: Property[] = [];
const services = ['Compravendita', 'Locazioni', 'Cessione e acquisto di attività', 'Valutazione gratuita', 'Consulenza su mutui', 'Pratiche e documenti', 'Italia e estero'];
const contactDefaults: ContactInfo = { phones: ['335-7091-916'], emails: ['salvosalvy@hotmail.it'], addresses: ['Viale Mentana, Parma'] };
const navItems: { id: Page; label: string }[] = [{ id: 'home', label: 'Home' }, { id: 'properties', label: 'Immobili' }, { id: 'businesses', label: 'Attività commerciali' }, { id: 'about', label: 'Chi siamo' }, { id: 'services', label: 'Servizi' }, { id: 'valuation', label: 'Valuta casa' }, { id: 'news', label: 'News' }, { id: 'contact', label: 'Contatti' }, { id: 'fun', label: 'Intrattenimento' }];

function formatPrice(value: number, deal: Property['deal_type']) { return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value) + (deal === 'Affitto' ? ' / mese' : ''); }
function logAction(visitorId: string | null, action: string, detail?: string) { if (supabase) void supabase.from('activity_log').insert({ visitor_id: visitorId, action, detail }); }
const notifySiteEvent = (eventKey: string, eventLabel: string, detail?: string, visitorName?: string) => { if (!supabase) return; const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-site-event-alert`; void fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` }, body: JSON.stringify({ eventKey, eventLabel, detail, visitorName }) }).catch(() => {}); };

function App() {
  const [page, setPage] = useState<Page>('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [language, setLanguage] = useState<'IT' | 'EN'>('IT');
  const [visitorName, setVisitorName] = useState(() => localStorage.getItem('mediaglobal_visitor_name') ?? '');
  const [visitorId, setVisitorId] = useState<string | null>(null);
  const [entryName, setEntryName] = useState('');
  const [properties, setProperties] = useState< Property[]>(fallbackProperties);
  const [businesses, setBusinesses] = useState<Business[]>(fallbackBusinesses);
  const [contacts, setContacts] = useState<ContactInfo>(contactDefaults);
  const [heroIndex, setHeroIndex] = useState(0);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [selectedBusiness, setSelectedBusiness] = useState<Business | null>(null);
  const [newsArticles, setNewsArticles] = useState<NewsArticle[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [visitCount, setVisitCount] = useState(0);
  const [adminUnlocked, setAdminUnlocked] = useState(() => localStorage.getItem('mediaglobal_admin_lock_v2') !== '1');
  const [adminAccess, setAdminAccess] = useState(false);
  const [secretLogoEnabled, setSecretLogoEnabled] = useState(() => localStorage.getItem('mediaglobal_secret_logo') !== '0');
  const [siteMode, setSiteMode] = useState<{ lockdown: boolean; maintenance: boolean }>({ lockdown: false, maintenance: false });
  const [adminSession, setAdminSession] = useState(false);
  const lockAdmin = () => { localStorage.setItem('mediaglobal_admin_lock_v2', '1'); setAdminUnlocked(false); };
  const unlockAdmin = () => { localStorage.removeItem('mediaglobal_admin_lock_v2'); setAdminUnlocked(true); };
  const toggleSecretLogo = () => setSecretLogoEnabled(prev => { const next = !prev; localStorage.setItem('mediaglobal_secret_logo', next ? '1' : '0'); return next; });
  const secretUnlock = () => { notifySiteEvent('secret_unlock', 'Sblocco segreto area admin', `L'area admin è stata sbloccata tenendo premuto il logo. Utente: ${visitorName || 'sconosciuto'}`); if (supabase) { const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-secret-unlock-alert`; void fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` }, body: JSON.stringify({ visitorName, timestamp: new Date().toISOString() }) }).catch(() => {}); } navigate('admin'); };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    document.title = `MediaGlobal — ${navItems.find(item => item.id === page)?.label ?? 'Immobili'}`;
  }, [dark, page]);
  useEffect(() => {
    if (!supabase) return;
    void supabase.from('properties').select('*').order('created_at', { ascending: false }).then(({ data, error }) => { if (error) console.error('Errore caricamento immobili:', error.message); if (data?.length) setProperties(data as Property[]); });
    void supabase.from('businesses').select('*').order('created_at', { ascending: false }).then(({ data, error }) => { if (error) console.error('Errore caricamento attività:', error.message); if (data?.length) setBusinesses(data as Business[]); });
    void supabase.from('settings').select('value').eq('key', 'contacts').maybeSingle().then(({ data }) => { if (data?.value) setContacts(data.value as ContactInfo); });
    void supabase.from('settings').select('value').eq('key', 'visit_counter').maybeSingle().then(({ data }) => { if (data?.value) setVisitCount(data.value as number); });
    void supabase.from('news_articles').select('*').order('published_at', { ascending: false }).then(({ data, error }) => { if (error) console.error('Errore caricamento news:', error.message); if (data?.length) setNewsArticles(data as NewsArticle[]); });
  }, []);
  useEffect(() => { if (!visitorName || !supabase) return; void supabase.from('visitors').select('id, permanently_banned, banned_until').eq('name', visitorName).maybeSingle().then(({ data }) => { if (data) setVisitorId(data.id); }); }, [visitorName]);
  useEffect(() => { const timer = window.setInterval(() => setHeroIndex(index => (index + 1) % Math.min(5, properties.length)), 5000); return () => window.clearInterval(timer); }, [properties.length]);
  useEffect(() => {
    if (!supabase) return;
    void supabase.from('settings').select('value').eq('key', 'admin_account').maybeSingle().then(({ data }) => { if (data?.value) lockAdmin(); });
  }, []);
  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => setAdminSession(!!data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setAdminSession(!!session));
    return () => listener.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!supabase) return;
    const loadMode = () => { if (!supabase) return; void supabase.from('settings').select('value').eq('key', 'site_mode').maybeSingle().then(({ data }) => { if (data?.value) setSiteMode(data.value as { lockdown: boolean; maintenance: boolean }); }); };
    loadMode();
    const timer = window.setInterval(loadMode, 10000);
    return () => window.clearInterval(timer);
  }, []);

  const enterSite = async () => {
    const cleanName = entryName.trim();
    if (cleanName.length < 2) return;
    localStorage.setItem('mediaglobal_visitor_name', cleanName);
    setVisitorName(cleanName);
    if (supabase) {
      const existing = await supabase.from('visitors').select('id').eq('name', cleanName).maybeSingle();
      const visitor = existing.data ?? (await supabase.from('visitors').insert({ name: cleanName }).select('id').maybeSingle()).data;
      const id = visitor?.id ?? null; setVisitorId(id); logAction(id, 'ingresso'); notifySiteEvent('visitor_enter', 'Nuovo accesso', `L'utente ${cleanName} è entrato nel sito`);
      const current = await supabase.from('settings').select('value').eq('key', 'visit_counter').maybeSingle();
      const prev = (current.data?.value as number | null) ?? 0;
      const next = prev + 1;
      await supabase.from('settings').upsert({ key: 'visit_counter', value: next as unknown as Record<string, unknown> });
      setVisitCount(next);
    }
  };
  const navigate = (next: Page) => { if (next !== 'admin' && adminUnlocked) lockAdmin(); setPage(next); setMenuOpen(false); if (visitorId) logAction(visitorId, 'pagina', next); const label = navItems.find(item => item.id === next)?.label ?? next; notifySiteEvent('page_view', 'Pagina visitata', `L'utente ha aperto la pagina ${label}`); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const openProperty = (property: Property) => { setSelectedProperty(property); setPage('property'); setMenuOpen(false); if (visitorId) logAction(visitorId, 'immobile', property.id); notifySiteEvent('property_open', 'Immobile aperto', `L'utente ha aperto la scheda dell'immobile "${property.title}" (${property.city})`); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const openBusiness = (business: Business) => { setSelectedBusiness(business); setPage('business'); setMenuOpen(false); if (visitorId) logAction(visitorId, 'attività', business.id); notifySiteEvent('business_open', 'Attività aperta', `L'utente ha aperto la scheda dell'attività "${business.title}" (${business.city})`); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const openArticle = (article: NewsArticle) => { setSelectedArticle(article); setPage('article'); setMenuOpen(false); if (visitorId) logAction(visitorId, 'articolo', article.id); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const exitSite = () => { if (visitorId) logAction(visitorId, 'uscita'); notifySiteEvent('visitor_exit', 'Uscita dal sito', `L'utente ${visitorName} è uscito dal sito`); localStorage.removeItem('mediaglobal_visitor_name'); setVisitorName(''); setVisitorId(null); };

  if (siteMode.lockdown && !adminSession && !adminAccess) return <div className={dark ? 'app dark-app' : 'app'}><LockdownScreen onEnterAdmin={() => { unlockAdmin(); setAdminAccess(true); navigate('admin'); }} /></div>;
  if (siteMode.maintenance && !adminSession && !adminAccess) return <div className={dark ? 'app dark-app' : 'app'}><MaintenanceScreen onEnterAdmin={() => { unlockAdmin(); setAdminAccess(true); navigate('admin'); }} /></div>;
  if (!visitorName) return <WelcomeScreen name={entryName} setName={setEntryName} onEnter={enterSite} />;
  return <div className={dark ? 'app dark-app' : 'app'}>
    <Header dark={dark} language={language} menuOpen={menuOpen} onMenu={() => setMenuOpen(value => !value)} onTheme={() => setDark(value => !value)} onLanguage={() => setLanguage(value => value === 'IT' ? 'EN' : 'IT')} onNavigate={navigate} onExit={exitSite} onSecretUnlock={secretUnlock} secretLogoEnabled={secretLogoEnabled} />
    <main className="site-main"><PageTransition>{page === 'home' && <Home properties={properties} contacts={contacts} heroIndex={heroIndex} setHeroIndex={setHeroIndex} onNavigate={navigate} onOpenProperty={openProperty} visitCount={visitCount} />}{page === 'properties' && <Properties properties={properties} onOpenProperty={openProperty} />}{page === 'property' && selectedProperty && <PropertyDetail property={selectedProperty} contacts={contacts} visitorId={visitorId} onBack={() => navigate('properties')} />}{page === 'businesses' && <Businesses businesses={businesses} onOpenBusiness={openBusiness} />}{page === 'business' && selectedBusiness && <BusinessDetail business={selectedBusiness} contacts={contacts} visitorId={visitorId} onBack={() => navigate('businesses')} />}{page === 'about' && <About />}{page === 'services' && <Services onNavigate={navigate} />}{page === 'valuation' && <Valuation contacts={contacts} />}{page === 'news' && <News articles={newsArticles} onOpenArticle={openArticle} />}{page === 'article' && selectedArticle && <ArticleDetail article={selectedArticle} onBack={() => navigate('news')} />}{page === 'contact' && <Contact contacts={contacts} visitorId={visitorId} />}{page === 'fun' && <Entertainment />}{page === 'admin' && <Admin unlocked={adminUnlocked} onLock={lockAdmin} onUnlock={unlockAdmin} secretLogoEnabled={secretLogoEnabled} onToggleSecretLogo={toggleSecretLogo} visitorName={visitorName} siteMode={siteMode} setSiteMode={setSiteMode} />}</PageTransition></main>
    <Footer contacts={contacts} onNavigate={navigate} />
  </div>;
}

function WelcomeScreen({ name, setName, onEnter }: { name: string; setName: (value: string) => void; onEnter: () => void }) { return <div className="welcome"><div className="welcome-card welcome-card-enter"><div className="welcome-glow" /><img src="/Screenshot_20261106_183830_cn_wps_moffice_eng_PDFReader1.jpg" alt="MediaGlobal" className="welcome-logo" /><span className="eyebrow">Intermediazioni immobiliari & aziendali</span><h1>Ti diamo il benvenuto.<br /><em>Presentati per entrare.</em></h1><p>Prima di procedere indica il tuo nome: il sito registra la navigazione per garantire la sicurezza del servizio.</p><label>Il tuo nome<input autoFocus minLength={2} value={name} onChange={event => setName(event.target.value)} placeholder="Nome e cognome" /></label><button className="button button-red" disabled={name.trim().length < 2} onClick={onEnter}>Entra nel sito <ArrowRight size={18} /></button><small>MediaGlobal · Parma · Italia & estero</small></div></div>; }

function LockdownScreen({ onEnterAdmin }: { onEnterAdmin: () => void }) {
  const [email, setEmail] = useState('geom.salvatoreporcheddu@gmail.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  if (showLogin) return <AdminLogin onUnlock={() => { setShowLogin(false); onEnterAdmin(); }} />;
  const login = async () => {
    if (!supabase) { setError('Autenticazione non disponibile.'); return; }
    setChecking(true); setError('');
    const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setChecking(false);
    if (authError) { setError('Credenziali non valide. Accesso non autorizzato.'); return; }
    logAdminAction('Admin ha effettuato l\'accesso durante il lockdown');
    window.location.reload();
  };
  return <div className="security-screen"><div className="security-card"><ShieldCheck size={44} /><span className="eyebrow eyebrow-red">MediaGlobal · Sicurezza</span><h1>Sito in lockdown.</h1><p>L'accesso al sito è stato temporaneamente limitato dall'amministrazione per motivi di sicurezza. L'ingresso è consentito esclusivamente all'amministratore mediante credenziali.</p><label>Email amministratore<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" /></label><label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" placeholder="Password dell'amministratore" /></label><button className="button button-red" disabled={checking || !password} onClick={() => void login()}>{checking ? 'Verifica…' : 'Accedi come amministratore'} <ArrowRight size={18} /></button>{error && <p className="form-error">{error}</p>}<button className="security-admin-link" onClick={() => setShowLogin(true)}>Area amministrazione</button><small>Tutte le connessioni sono registrate e monitorate. MediaGlobal · Parma · Italia & estero.</small></div></div>;
}

function MaintenanceScreen({ onEnterAdmin }: { onEnterAdmin: () => void }) {
  const [showLogin, setShowLogin] = useState(false);
  if (showLogin) return <AdminLogin onUnlock={() => { setShowLogin(false); onEnterAdmin(); }} />;
  return <div className="security-screen"><div className="security-card"><Building2 size={44} /><span className="eyebrow eyebrow-red">MediaGlobal</span><h1>Manutenzione<br /><em>in corso.</em></h1><p>Stiamo completando alcuni aggiornamenti per offrirti un servizio migliore. Il sito sarà di nuovo operativo al più presto: ti ringraziamo per la pazienza.</p><button className="security-admin-link" onClick={() => setShowLogin(true)}>Area amministrazione</button><small>MediaGlobal · Parma · Italia & estero.</small></div></div>;
}

function Header({ dark, language, menuOpen, onMenu, onTheme, onLanguage, onNavigate, onExit, onSecretUnlock, secretLogoEnabled }: { dark: boolean; language: string; menuOpen: boolean; onMenu: () => void; onTheme: () => void; onLanguage: () => void; onNavigate: (page: Page) => void; onExit: () => void; onSecretUnlock: () => void; secretLogoEnabled: boolean }) { const [compact, setCompact] = useState(false); const [logoHolding, setLogoHolding] = useState(false); const logoTimer = useRef<ReturnType<typeof setTimeout> | null>(null); const logoFired = useRef(false); const startLogoHold = () => { if (!secretLogoEnabled) return; logoFired.current = false; setLogoHolding(true); logoTimer.current = setTimeout(() => { logoFired.current = true; onSecretUnlock(); setLogoHolding(false); }, 3000); }; const cancelLogoHold = () => { if (logoTimer.current) { clearTimeout(logoTimer.current); logoTimer.current = null; } setLogoHolding(false); }; const handleLogoClick = () => { if (logoFired.current) { logoFired.current = false; return; } onNavigate('home'); }; useEffect(() => { const onScroll = () => setCompact(window.scrollY > 24); window.addEventListener('scroll', onScroll, { passive: true }); return () => window.removeEventListener('scroll', onScroll); }, []); return <><header className={`topbar ${compact ? 'topbar-compact' : ''}`}><button className="icon-button menu-button" aria-label="Apri menu" onClick={onMenu}><Menu /></button><button className={`brand${logoHolding ? ' logo-holding' : ''}`} onClick={handleLogoClick} onMouseDown={startLogoHold} onMouseUp={cancelLogoHold} onMouseLeave={cancelLogoHold} onTouchStart={startLogoHold} onTouchEnd={cancelLogoHold}><img src="/Screenshot_20261106_183830_cn_wps_moffice_eng_PDFReader1.jpg" alt="MediaGlobal" /></button><div className="top-actions"><button onClick={onLanguage} className="language-button"><Languages size={16} /> {language}</button><button className="icon-button" onClick={onTheme} aria-label="Cambia tema">{dark ? <Sun /> : <Moon />}</button></div>{menuOpen && <><div className="menu-backdrop" onClick={onMenu} /><nav className="dropdown-menu">{navItems.map(item => <button key={item.id} onClick={() => onNavigate(item.id)}>{item.label}<ArrowRight size={15} /></button>)}<button onClick={() => onNavigate('admin')}>Area amministratore<ShieldCheck size={15} /></button><button className="exit-item" onClick={onExit}>Esci <X size={15} /></button></nav></>}</header><div className="header-space" /></>; }

function Home({ properties, contacts, heroIndex, setHeroIndex, onNavigate, onOpenProperty, visitCount }: { properties: Property[]; contacts: ContactInfo; heroIndex: number; setHeroIndex: (value: number) => void; onNavigate: (page: Page) => void; onOpenProperty: (property: Property) => void; visitCount: number }) {
  const featured = properties.filter(property => property.featured);
  const active = featured[heroIndex] ?? properties[0];
  const parallax = useParallax();
  const animatedCount = useCountUp(visitCount);
  const heroRef = useScrollReveal<HTMLDivElement>();
  const featuredRef = useScrollReveal<HTMLDivElement>();
  const servicesRef = useScrollReveal<HTMLDivElement>();
  const contactRef = useScrollReveal<HTMLDivElement>();
  const tickerItems = ['Valutazione gratuita · Disponibile ora', 'Intermediazioni Italia & estero · Parma'];
  return <>
    <div className="ticker-bar"><div className="ticker-track">{[...tickerItems, ...tickerItems].map((item, i) => <span key={i} className="ticker-item"><Sparkles size={12} /> {item}</span>)}</div></div>
    <section className="hero section-dark" ref={heroRef}>
      <div className="hero-bg-grid" style={{ transform: `translate(${parallax.x * -12}px, ${parallax.y * -12}px)` }} />
      <div className="hero-copy">
        <span className="eyebrow eyebrow-red">MediaGlobal · Parma</span>
        <h1>Esplora le migliori offerte<br /><em>immobiliari nella tua zona!</em></h1>
        <p>Acquisti, vendite, affitti e cessioni di attività: un servizio di intermediazione fondato su precisione e riservatezza, in Italia e all'estero.</p>
        <div className="visit-counter"><Users size={18} /> <strong>{animatedCount.toLocaleString('it-IT')}</strong> visite dal primo giorno</div>
        <button className="button button-red" onClick={() => onNavigate('properties')}>Esplora gli immobili <ArrowRight size={18} /></button>
      </div>
      <div className="hero-orbit" style={{ transform: `translate(${parallax.x * 20}px, ${parallax.y * 20}px)` }}><div className="orbit orbit-one" /><div className="orbit orbit-two" /><Building2 size={92} strokeWidth={1} /></div>
    </section>
    <section className="section featured-section" ref={featuredRef}><SectionIntro eyebrow="Selezione in evidenza" title="In vendita adesso" action="Vedi tutti gli immobili" onAction={() => onNavigate('properties')} />{active && <div className="featured-card"><div className={`property-visual visual-${active.id}`}>{active.images && active.images.length > 0 ? <img src={active.images[0]} alt={active.title} className="property-img-cover" /> : <><span className="visual-label">MediaGlobal selection</span><span className="visual-number">0{heroIndex + 1}</span></>}</div><div className="featured-details"><span className="eyebrow">{active.category} · {active.city}</span><h2>{active.title}</h2><p>{active.description}</p><div className="property-meta"><span><HomeIcon size={16} />{active.sqm} m²</span><span><BedDouble size={16} />{active.rooms || '—'} locali</span><span><Compass size={16} />Classe {active.energy_class}</span></div><strong className="price">{formatPrice(active.price, active.deal_type)}</strong>{active.amenities && active.amenities.length > 0 && <div className="amenity-mini">{active.amenities.slice(0, 5).map(key => { const Icon = amenityIcon(key); return <span key={key} title={amenityLabel(key)}><Icon size={15} /></span>; })}{active.amenities.length > 5 && <span className="amenity-more">+{active.amenities.length - 5}</span>}</div>}<button className="text-button" onClick={() => onOpenProperty(active)}>Scopri di più <ArrowRight size={17} /></button></div><div className="carousel-controls"><button onClick={() => setHeroIndex((heroIndex - 1 + featured.length) % featured.length)}><ChevronLeft /></button><span>{String(heroIndex + 1).padStart(2, '0')} / {String(featured.length).padStart(2, '0')}</span><button onClick={() => setHeroIndex((heroIndex + 1) % featured.length)}><ChevronRight /></button></div></div>}</section>
    <section className="section section-tint" ref={servicesRef}><SectionIntro eyebrow="Cosa facciamo" title="Un metodo al servizio dei tuoi obiettivi" action="Scopri i servizi" onAction={() => onNavigate('services')} /><div className="service-grid">{services.slice(0, 3).map((service, index) => <article className="service-card" key={service} style={{ animationDelay: `${index * 120}ms` }}><span className="service-index">0{index + 1}</span><h3>{service}</h3><p>Una consulenza concreta e personalizzata, costruita sui tuoi obiettivi.</p><ArrowRight size={20} /></article>)}</div></section>
    <section className="section contact-strip" ref={contactRef}><div><span className="eyebrow eyebrow-red">Contatti</span><h2>Il tuo prossimo progetto<br /><em>merita un confronto.</em></h2></div><div className="quick-contact">{contacts.phones.map(phone => <a key={phone} href={`tel:${phone}`}><Phone size={17} />{phone}</a>)}{contacts.emails.map(email => <a key={email} href={`mailto:${email}`}><Mail size={17} />{email}</a>)}</div></section>
  </>;
}

function SectionIntro({ eyebrow, title, action, onAction }: { eyebrow: string; title: string; action?: string; onAction?: () => void }) { return <div className="section-intro"><div><span className="eyebrow eyebrow-red">{eyebrow}</span><h2>{title}</h2></div>{action && <button className="text-button" onClick={onAction}>{action} <ArrowRight size={17} /></button>}</div>; }

function PropertyCard({ property, onOpenProperty }: { property: Property; onOpenProperty: (property: Property) => void }) { const [liked, setLiked] = useState(false); const hasImg = property.images && property.images.length > 0; return <article className="property-card"><div className="property-photo">{hasImg ? <img src={property.images![0]} alt={property.title} className="property-img-cover" /> : <span>{property.category}</span>}<button aria-label="Aggiungi ai preferiti" onClick={() => setLiked(value => !value)} className={liked ? 'liked' : ''}><Heart size={18} fill={liked ? 'currentColor' : 'none'} /></button>{hasImg && property.images!.length > 1 && <span className="photo-count">{property.images!.length} foto</span>}</div><div className="property-card-body"><div className="property-card-top"><span>{property.city}</span><strong>{formatPrice(property.price, property.deal_type)}</strong></div><h3>{property.title}</h3><div className="property-meta"><span>{property.sqm} m²</span><span>{property.rooms || '—'} locali</span><span>Classe {property.energy_class}</span></div>{property.amenities && property.amenities.length > 0 && <div className="amenity-mini">{property.amenities.slice(0, 4).map(key => { const Icon = amenityIcon(key); return <span key={key} title={amenityLabel(key)}><Icon size={14} /></span>; })}{property.amenities.length > 4 && <span className="amenity-more">+{property.amenities.length - 4}</span>}</div>}<button className="text-button" onClick={() => onOpenProperty(property)}>Apri scheda <ArrowRight size={16} /></button></div></article>; }
function Properties({ properties, onOpenProperty }: { properties: Property[]; onOpenProperty: (property: Property) => void }) {
  const [query, setQuery] = useState('');
  const [deal, setDeal] = useState('Tutti');
  const [category, setCategory] = useState('Tutte');
  const [propType, setPropType] = useState('Tutti');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [sqmMin, setSqmMin] = useState('');
  const [sqmMax, setSqmMax] = useState('');
  const [minRooms, setMinRooms] = useState('0');
  const [minBathrooms, setMinBathrooms] = useState('0');
  const [floor, setFloor] = useState('Tutti');
  const [condition, setCondition] = useState('Tutti');
  const [energyFilter, setEnergyFilter] = useState<string[]>([]);
  const [amenityFilter, setAmenityFilter] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  const activeFilterCount = [deal !== 'Tutti', category !== 'Tutte', propType !== 'Tutti', priceMin, priceMax, sqmMin, sqmMax, Number(minRooms) > 0, Number(minBathrooms) > 0, floor !== 'Tutti', condition !== 'Tutti', energyFilter.length > 0, amenityFilter.length > 0].filter(Boolean).length;

  const resetFilters = () => { setDeal('Tutti'); setCategory('Tutte'); setPropType('Tutti'); setPriceMin(''); setPriceMax(''); setSqmMin(''); setSqmMax(''); setMinRooms('0'); setMinBathrooms('0'); setFloor('Tutti'); setCondition('Tutti'); setEnergyFilter([]); setAmenityFilter([]); };

  const toggleEnergy = (cls: string) => setEnergyFilter(prev => prev.includes(cls) ? prev.filter(c => c !== cls) : [...prev, cls]);
  const toggleAmenity = (key: string) => setAmenityFilter(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);

  const filtered = useMemo(() => properties.filter(p => {
    if (query && !`${p.title} ${p.city}`.toLowerCase().includes(query.toLowerCase())) return false;
    if (deal !== 'Tutti' && p.deal_type !== deal) return false;
    if (category !== 'Tutte' && p.category !== category) return false;
    if (propType !== 'Tutti' && p.property_type !== propType) return false;
    if (priceMin && p.price < Number(priceMin)) return false;
    if (priceMax && p.price > Number(priceMax)) return false;
    if (sqmMin && p.sqm < Number(sqmMin)) return false;
    if (sqmMax && p.sqm > Number(sqmMax)) return false;
    if (Number(minRooms) > 0 && p.rooms < Number(minRooms)) return false;
    if (Number(minBathrooms) > 0 && p.bathrooms < Number(minBathrooms)) return false;
    if (floor !== 'Tutti' && p.floor !== floor) return false;
    if (condition !== 'Tutti' && p.condition !== condition) return false;
    if (energyFilter.length > 0 && !energyFilter.includes(p.energy_class)) return false;
    if (amenityFilter.length > 0 && !amenityFilter.every(a => p.amenities?.includes(a))) return false;
    return true;
  }), [properties, query, deal, category, propType, priceMin, priceMax, sqmMin, sqmMax, minRooms, minBathrooms, floor, condition, energyFilter, amenityFilter]);

  return <section className="section page-section"><div className="page-heading"><span className="eyebrow eyebrow-red">Il catalogo</span><h1>Cerca, confronta<br /><em>e scegli bene.</em></h1><p>Residenziale, commerciale, industriale e terreni: ogni scheda contiene dati verificati e un consulente pronto ad assisterti.</p></div>
    <div className="filters-bar"><div className="search-field"><Search size={18} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Cerca per titolo o città" /></div><button className={`filter-toggle ${showFilters ? 'active' : ''}`} onClick={() => setShowFilters(v => !v)}><SlidersHorizontal size={16} /> Filtri {activeFilterCount > 0 && <span className="filter-count">{activeFilterCount}</span>}</button>{activeFilterCount > 0 && <button className="filter-reset" onClick={resetFilters}><X size={14} /> Azzera</button>}</div>
    {showFilters && <div className="filter-panel">
      <div className="filter-group"><label className="filter-label">Tipologia contratto</label><div className="filter-chips">{['Tutti', ...dealTypes].map(item => <button key={item} className={`filter-chip ${deal === item ? 'active' : ''}`} onClick={() => setDeal(item)}>{item}</button>)}</div></div>
      <div className="filter-group"><label className="filter-label">Categoria</label><div className="filter-chips">{['Tutte', 'Residenziale', 'Commerciale', 'Industriale', 'Terreni edificabili', 'Terreni agricoli'].map(item => <button key={item} className={`filter-chip ${category === item ? 'active' : ''}`} onClick={() => setCategory(item)}>{item}</button>)}</div></div>
      <div className="filter-group"><label className="filter-label">Tipologia immobile</label><div className="filter-chips">{['Tutti', ...propertyTypes].map(item => <button key={item} className={`filter-chip ${propType === item ? 'active' : ''}`} onClick={() => setPropType(item)}>{item}</button>)}</div></div>
      <div className="filter-row"><div className="filter-group"><label className="filter-label">Prezzo min (€)</label><input type="number" value={priceMin} onChange={e => setPriceMin(e.target.value)} placeholder="0" /></div><div className="filter-group"><label className="filter-label">Prezzo max (€)</label><input type="number" value={priceMax} onChange={e => setPriceMax(e.target.value)} placeholder="∞" /></div></div>
      <div className="filter-row"><div className="filter-group"><label className="filter-label">Superficie min (m²)</label><input type="number" value={sqmMin} onChange={e => setSqmMin(e.target.value)} placeholder="0" /></div><div className="filter-group"><label className="filter-label">Superficie max (m²)</label><input type="number" value={sqmMax} onChange={e => setSqmMax(e.target.value)} placeholder="∞" /></div></div>
      <div className="filter-row"><div className="filter-group"><label className="filter-label">Locali (min)</label><select value={minRooms} onChange={e => setMinRooms(e.target.value)}><option value="0">Tutti</option>{[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n}+</option>)}</select></div><div className="filter-group"><label className="filter-label">Bagni (min)</label><select value={minBathrooms} onChange={e => setMinBathrooms(e.target.value)}><option value="0">Tutti</option>{[1,2,3,4].map(n => <option key={n} value={n}>{n}+</option>)}</select></div><div className="filter-group"><label className="filter-label">Piano</label><select value={floor} onChange={e => setFloor(e.target.value)}><option>Tutti</option>{floorOptions.map(f => <option key={f}>{f}</option>)}</select></div><div className="filter-group"><label className="filter-label">Stato</label><select value={condition} onChange={e => setCondition(e.target.value)}><option>Tutti</option>{conditionOptions.map(c => <option key={c}>{c}</option>)}</select></div></div>
      <div className="filter-group"><label className="filter-label">Classe energetica</label><div className="filter-chips">{energyClasses.map(c => <button key={c.class} className={`filter-chip energy-chip ${energyFilter.includes(c.class) ? 'active' : ''}`} onClick={() => toggleEnergy(c.class)} style={energyFilter.includes(c.class) ? { borderColor: c.color, color: c.color } : {}}>{c.class}</button>)}</div></div>
      <div className="filter-group"><label className="filter-label">Caratteristiche e comfort</label><div className="filter-chips">{filterAmenityKeys.map(key => { const Icon = amenityIcon(key); return <button key={key} className={`filter-chip ${amenityFilter.includes(key) ? 'active' : ''}`} onClick={() => toggleAmenity(key)}><Icon size={15} /> {amenityLabel(key)}</button>; })}</div></div>
    </div>}
    <div className="filter-results-bar"><span>{filtered.length} {filtered.length === 1 ? 'immobile' : 'immobili'} trovati</span></div>
    {filtered.length ? <div className="property-grid">{filtered.map((property, i) => <div key={property.id} className="stagger-in" style={{ animationDelay: `${i * 80}ms` }}><PropertyCard property={property} onOpenProperty={onOpenProperty} /></div>)}</div> : <div className="empty-state"><Sparkles size={28} /><h3>Nessun immobile corrisponde ai filtri selezionati.</h3><p>Prova a modificare i criteri di ricerca.</p></div>}
  </section>;
}

function EnergyClassBar({ energyClass }: { energyClass: string }) {
  const def = energyClassDef(energyClass);
  const activeIndex = energyClasses.findIndex(c => c.class === energyClass);
  return <div className="energy-class-bar"><h3>Classe energetica</h3><div className="energy-bar-row">{energyClasses.map((c, idx) => {
    const isActive = c.class === energyClass;
    const isPast = idx <= activeIndex;
    return <div key={c.class} className={`energy-segment ${isActive ? 'energy-active' : ''}`} style={{ background: isPast ? c.color : 'var(--border)', opacity: isActive ? 1 : isPast ? 0.6 : 0.25, flexGrow: 1 }} title={`${c.class} — ${c.label}`}><span style={{ color: isPast || isActive ? '#fff' : 'var(--text-dim)' }}>{c.class}</span></div>;
  })}</div><div className="energy-class-info"><span className="energy-class-badge" style={{ background: def.color, color: '#fff' }}>{energyClass}</span><span>{def.label}</span></div></div>;
}

function PropertyDetail({ property, contacts, visitorId, onBack }: { property: Property; contacts: ContactInfo; visitorId: string | null; onBack: () => void }) {
  const [sent, setSent] = useState(false);
  const [sendError, setSendError] = useState('');
  const [contact, setContact] = useState('');
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [activeImg, setActiveImg] = useState(0);
  const imgs = property.images ?? [];
  const requestVisit = async () => {
    if (!contact.trim()) return;
    setSendError('');
    if (supabase) {
      const { error } = await supabase.from('contact_requests').insert({ visitor_id: visitorId, request_type: 'Visita', property_id: property.id.length > 20 ? property.id : null, name: name.trim() || 'Visitatore', contact: contact.trim(), message: message.trim() || `Richiesta visita per ${property.title}` });
      if (error) { setSendError('Errore invio: ' + error.message); return; }
    }
    setSent(true);
    notifySiteEvent('visit_request', 'Richiesta visita', `${name.trim() || 'Visitatore'} (${contact.trim()}) ha richiesto una visita per l'immobile "${property.title}" (${property.city}). Messaggio: ${message.trim() || 'nessun messaggio'}`);
  };
  return <section className="section page-section property-detail"><button className="text-button back-button" onClick={onBack}><ChevronLeft size={17} /> Torna agli immobili</button>{imgs.length > 0 ? <><div className="detail-gallery stagger-in"><div className="gallery-main"><img src={imgs[activeImg]} alt={property.title} /><div className="gallery-controls">{imgs.length > 1 && <><button onClick={() => setActiveImg((activeImg - 1 + imgs.length) % imgs.length)}><ChevronLeft size={20} /></button><button onClick={() => setActiveImg((activeImg + 1) % imgs.length)}><ChevronRight size={20} /></button></>}</div></div>{imgs.length > 1 && <div className="gallery-thumbs">{imgs.map((url, idx) => <button key={idx} className={idx === activeImg ? 'active' : ''} onClick={() => setActiveImg(idx)}><img src={url} alt={`Anteprima ${idx + 1}`} /></button>)}</div>}</div></> : <div className={`detail-visual visual-${property.id}`}><span className="visual-label">MediaGlobal selection</span></div>}<div className="detail-layout"><div className="stagger-in" style={{ animationDelay: '100ms' }}><span className="eyebrow eyebrow-red">{property.category} · {property.city}</span><h1>{property.title}</h1><p className="lead">{property.description}</p><div className="detail-stats"><strong>{formatPrice(property.price, property.deal_type)}</strong><span>{property.sqm} m²</span><span>{property.rooms || '—'} locali</span><span>{property.bathrooms} bagni</span></div><EnergyClassBar energyClass={property.energy_class} /><p className="detail-copy">Una scheda chiara per iniziare. Per disponibilità, documentazione e informazioni aggiornate, contatta direttamente MediaGlobal.</p>{property.amenities && property.amenities.length > 0 && <div className="amenity-display"><h3>Caratteristiche principali</h3><div className="amenity-tags">{property.amenities.filter(a => baseAmenities.some(b => b.key === a)).map(key => { const Icon = amenityIcon(key); return <span key={key} className="amenity-tag"><Icon size={15} /> {amenityLabel(key)}</span>; })}</div>{property.amenities.some(a => extraAmenities.some(e => e.key === a)) && <><h3>Altre opzioni</h3><div className="amenity-tags">{property.amenities.filter(a => extraAmenities.some(e => e.key === a)).map(key => { const Icon = amenityIcon(key); return <span key={key} className="amenity-tag"><Icon size={15} /> {amenityLabel(key)}</span>; })}</div></>}</div>}</div><div className="form-card stagger-in" style={{ animationDelay: '200ms' }}><h2>{sent ? 'Richiesta ricevuta.' : 'Prenota una visita'}</h2>{sent ? <><p>Ti ricontatteremo per concordare data e orario.</p><div className="success-mark"><Check /></div></> : <><p>Lascia i tuoi recapiti e ti ricontatteremo per questo immobile.</p><input value={name} onChange={e => setName(e.target.value)} placeholder="Il tuo nome" /><input value={contact} onChange={e => setContact(e.target.value)} placeholder="Telefono o email" required /><textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Messaggio (opzionale)" rows={2} />{sendError && <p className="form-error">{sendError}</p>}<button className="button button-red" onClick={() => void requestVisit()} disabled={!contact.trim()}>Richiedi visita <ArrowRight size={18} /></button></>}{contacts.phones.map(phone => <a className="detail-contact" href={`tel:${phone}`} key={phone}><Phone size={16} />{phone}</a>)}</div></div></section>;
}

function BusinessCard({ business, onOpenBusiness }: { business: Business; onOpenBusiness: (business: Business) => void }) { const hasImg = business.images && business.images.length > 0; return <article className="property-card"><div className="property-photo">{hasImg ? <img src={business.images![0]} alt={business.title} className="property-img-cover" /> : <span className="biz-fallback"><Store size={32} /></span>}</div><div className="property-card-body"><div className="property-card-top"><span>{business.city}</span><strong>{formatPrice(business.price, business.deal_type)}</strong></div><h3>{business.title}</h3><div className="property-meta"><span>{business.sector}</span><span>{business.sqm} m²</span>{business.revenue > 0 && <span>Ricavo {new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(business.revenue)}/mese</span>}</div><button className="text-button" onClick={() => onOpenBusiness(business)}>Apri scheda <ArrowRight size={16} /></button></div></article>; }

function Businesses({ businesses, onOpenBusiness }: { businesses: Business[]; onOpenBusiness: (business: Business) => void }) { const [query, setQuery] = useState(''); const [deal, setDeal] = useState('Tutti'); const [sector, setSector] = useState('Tutti'); const filtered = useMemo(() => businesses.filter(b => (!query || `${b.title} ${b.city}`.toLowerCase().includes(query.toLowerCase())) && (deal === 'Tutti' || b.deal_type === deal) && (sector === 'Tutti' || b.sector === sector)), [businesses, query, deal, sector]); return <section className="section page-section"><div className="page-heading"><span className="eyebrow eyebrow-red">Attività commerciali</span><h1>Cessioni di attività<br /><em>condotte con riservatezza.</em></h1><p>Bar, negozi, uffici e manifatture: trattative riservate con dati economici verificati e assistenza fino alla consegna.</p></div><div className="category-tabs">{['Tutti', ...businessSectors].map(item => <button className={sector === item ? 'active' : ''} onClick={() => setSector(item)} key={item}>{item}</button>)}</div><div className="filters"><div className="search-field"><Search size={18} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Cerca per titolo o città" /></div><select value={deal} onChange={event => setDeal(event.target.value)}><option>Tutti</option><option>Vendita</option><option>Affitto</option></select></div>{filtered.length ? <div className="property-grid">{filtered.map((b, i) => <div key={b.id} className="stagger-in" style={{ animationDelay: `${i * 80}ms` }}><BusinessCard business={b} onOpenBusiness={onOpenBusiness} /></div>)}</div> : <div className="empty-state"><Sparkles size={28} /><h3>Nessuna attività al momento.</h3><p>Torna a trovarci presto o contattaci direttamente.</p></div>}</section>; }

function BusinessDetail({ business, contacts, visitorId, onBack }: { business: Business; contacts: ContactInfo; visitorId: string | null; onBack: () => void }) { const [sent, setSent] = useState(false); const [sendError, setSendError] = useState(''); const [contact, setContact] = useState(''); const [name, setName] = useState(''); const [message, setMessage] = useState(''); const [activeImg, setActiveImg] = useState(0); const imgs = business.images ?? []; const requestInfo = async () => { if (!contact.trim()) return; setSendError(''); if (supabase) { const { error } = await supabase.from('contact_requests').insert({ visitor_id: visitorId, request_type: 'Attività', name: name.trim() || 'Visitatore', contact: contact.trim(), message: message.trim() || `Richiesta informazioni per ${business.title}` }); if (error) { setSendError('Errore invio: ' + error.message); return; } } setSent(true); notifySiteEvent('business_info_request', 'Richiesta informazioni attività', `${name.trim() || 'Visitatore'} (${contact.trim()}) ha richiesto informazioni sull'attività "${business.title}" (${business.city}). Messaggio: ${message.trim() || 'nessun messaggio'}`); }; return <section className="section page-section property-detail"><button className="text-button back-button" onClick={onBack}><ChevronLeft size={17} /> Torna alle attività</button>{imgs.length > 0 ? <><div className="detail-gallery stagger-in"><div className="gallery-main"><img src={imgs[activeImg]} alt={business.title} /><div className="gallery-controls">{imgs.length > 1 && <><button onClick={() => setActiveImg((activeImg - 1 + imgs.length) % imgs.length)}><ChevronLeft size={20} /></button><button onClick={() => setActiveImg((activeImg + 1) % imgs.length)}><ChevronRight size={20} /></button></>}</div></div>{imgs.length > 1 && <div className="gallery-thumbs">{imgs.map((url, idx) => <button key={idx} className={idx === activeImg ? 'active' : ''} onClick={() => setActiveImg(idx)}><img src={url} alt={`Anteprima ${idx + 1}`} /></button>)}</div>}</div></> : <div className="detail-visual detail-biz-visual"><Store size={64} strokeWidth={1} /><span className="visual-label">MediaGlobal · Attività commerciali</span></div>}<div className="detail-layout"><div className="stagger-in" style={{ animationDelay: '100ms' }}><span className="eyebrow eyebrow-red">{business.sector} · {business.city}</span><h1>{business.title}</h1><p className="lead">{business.description}</p><div className="detail-stats"><strong>{formatPrice(business.price, business.deal_type)}</strong><span>{business.sqm} m² locali</span><span>{business.employees} dipendenti</span>{business.revenue > 0 && <span>Ricavo mensile {new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(business.revenue)}</span>}</div><p className="detail-copy">Per dati finanziari dettagliati, bilanci, motivazioni di cessione e informazioni aggiornate, contatta direttamente MediaGlobal.</p></div><div className="form-card stagger-in" style={{ animationDelay: '200ms' }}><h2>{sent ? 'Richiesta ricevuta.' : 'Richiedi informazioni'}</h2>{sent ? <><p>Ti ricontatteremo con i dettagli dell'attività.</p><div className="success-mark"><Check /></div></> : <><p>Lascia i tuoi recapiti e ti ricontatteremo per questa attività.</p><input value={name} onChange={e => setName(e.target.value)} placeholder="Il tuo nome" /><input value={contact} onChange={e => setContact(e.target.value)} placeholder="Telefono o email" required /><textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Messaggio (opzionale)" rows={2} />{sendError && <p className="form-error">{sendError}</p>}<button className="button button-red" onClick={() => void requestInfo()} disabled={!contact.trim()}>Richiedi informazioni <ArrowRight size={18} /></button></>}{contacts.phones.map(phone => <a className="detail-contact" href={`tel:${phone}`} key={phone}><Phone size={16} />{phone}</a>)}</div></div></section>; }

function About() { return <section className="section page-section about-page"><span className="eyebrow eyebrow-red">L'agenzia</span><h1>Al tuo fianco<br /><em>in ogni passaggio.</em></h1><div className="about-layout stagger-in"><div className="about-number">01<small> / 03</small></div><div><p className="lead">MediaGlobal nasce a Parma per mettere ordine nelle decisioni importanti: comprare, vendere, affittare, far crescere un'attività.</p><p>Ascoltiamo prima di proporre, traduciamo la complessità in scelte comprensibili e restiamo presenti quando la carta diventa realtà. Operiamo in Italia e all'estero con una rete di relazioni costruita nel tempo.</p><p className="quote">“Promettiamo poco e consegniamo molto: metodo, trasparenza, risultati.”</p></div></div><div className="values-grid">{[{ icon: ShieldCheck, title: 'Affidabilità', desc: 'Informazioni chiare, tempi realistici, promesse mantenute.' }, { icon: Globe2, title: 'Visione', desc: 'Operiamo a Parma e in tutto il mondo, con una rete di partner selezionati.' }, { icon: CircleUserRound, title: 'Ascolto', desc: 'Dedichiamo a ogni progetto la massima attenzione.' }].map((v, i) => { const Icon = v.icon; return <div key={v.title} className="stagger-in" style={{ animationDelay: `${i * 120}ms` }}><Icon /><h3>{v.title}</h3><p>{v.desc}</p></div>; })}</div></section>; }

function Services({ onNavigate }: { onNavigate: (page: Page) => void }) { return <section className="section page-section"><div className="page-heading"><span className="eyebrow eyebrow-red">Competenze</span><h1>Dalla prima telefonata<br /><em>fino alla firma.</em></h1><p>Ogni operazione seguita passo dopo passo, con un referente unico sempre raggiungibile.</p></div><div className="numbered-list">{services.map((service, index) => <div key={service} className="numbered-item stagger-in" style={{ animationDelay: `${index * 90}ms` }}><span>0{index + 1}</span><div><h3>{service}</h3><p>{['Accompagniamo ogni compravendita con precisione, dalla prima visita al rogito.', 'Soluzioni abitative e professionali con una selezione attenta e trasparente.', 'Valorizziamo imprese e attività con riservatezza e visione.', 'Una lettura concreta del valore del tuo immobile, senza costi iniziali.', 'Orientamento chiaro per scegliere il percorso finanziario più adatto.', 'Ordine e supporto per arrivare preparati a ogni passaggio.', 'Intermediazioni immobiliari e aziendali anche oltre i confini italiani.'][index]}</p></div><ArrowRight /></div>)}</div><div className="cta-panel stagger-in"><div><span className="eyebrow eyebrow-red">Hai bisogno di una consulenza?</span><h2>Raccontaci<br />il tuo progetto.</h2></div><button className="button button-red" onClick={() => onNavigate('contact')}>Richiedi una consulenza <ArrowRight size={18} /></button></div></section>; }

function Valuation({ contacts }: { contacts: ContactInfo }) { const [amount, setAmount] = useState('180000'); const [years, setYears] = useState('25'); const [rate, setRate] = useState('3.4'); const monthly = useMemo(() => { const principal = Number(amount); const months = Number(years) * 12; const monthlyRate = Number(rate) / 100 / 12; return principal && months ? principal * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1) : 0; }, [amount, years, rate]); return <section className="section page-section"><div className="page-heading"><span className="eyebrow eyebrow-red">Valuta casa</span><h1>Quanto vale<br /><em>davvero il tuo immobile?</em></h1><p>Una stima rapida e un calcolo della rata per pianificare senza sorprese.</p></div><div className="tools-grid"><div className="form-card stagger-in" style={{ animationDelay: '0ms' }}><h2>Richiedi una valutazione</h2><p>Ti ricontatteremo per approfondire il valore reale del tuo immobile.</p><input placeholder="Indirizzo dell'immobile" /><input placeholder="Metri quadri" type="number" /><input placeholder="Telefono o email" /><button className="button button-red">Invia richiesta <ArrowRight size={18} /></button><small>Oppure chiamaci: {contacts.phones[0]}</small></div><div className="calculator-card stagger-in" style={{ animationDelay: '120ms' }}><div className="calculator-title"><Calculator /><div><span className="eyebrow eyebrow-red">Strumento</span><h2>Calcolatore mutuo</h2></div></div><label>Importo<input value={amount} onChange={event => setAmount(event.target.value)} type="number" /></label><label>Durata<input value={years} onChange={event => setYears(event.target.value)} type="number" /></label><label>Tasso annuo<input value={rate} onChange={event => setRate(event.target.value)} type="number" step="0.1" /></label><div className="monthly-result"><span>Rata mensile indicativa</span><strong>{monthly.toLocaleString('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })}</strong></div></div></div></section>; }

function News({ articles, onOpenArticle }: { articles: NewsArticle[]; onOpenArticle: (article: NewsArticle) => void }) { return <section className="section page-section"><div className="page-heading"><span className="eyebrow eyebrow-red">News</span><h1>Aggiornamenti<br /><em>dai mercati.</em></h1></div>{articles.length === 0 ? <div className="empty-state"><Sparkles size={28} /><h3>Nessun articolo disponibile al momento.</h3><p>Torna a trovarci presto.</p></div> : <div className="news-grid"><article className="news-feature stagger-in" style={{ animationDelay: '0ms' }}>{articles[0].cover_url && <img src={articles[0].cover_url} alt={articles[0].title} className="news-cover" />}<div className="news-date">{new Date(articles[0].published_at).toLocaleDateString('it-IT')} · {articles[0].author}</div><h2>{articles[0].title}</h2><p>{newsExcerptOf(articles[0])}</p><button className="text-button" onClick={() => onOpenArticle(articles[0])}>Leggi l'articolo <ArrowRight size={17} /></button></article>{articles.length > 1 && <article className="news-small stagger-in" style={{ animationDelay: '120ms' }}><span>Approfondimenti</span>{articles.slice(1, 4).map(item => <div key={item.id} className="news-small-item" onClick={() => onOpenArticle(item)} role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter') onOpenArticle(item); }}><h3>{item.title}</h3><p>{newsExcerptOf(item)}</p><ArrowRight /></div>)}</article>}</div>}</section>; }

function ArticleDetail({ article, onBack }: { article: NewsArticle; onBack: () => void }) { return <section className="section page-section article-detail"><button className="text-button back-button" onClick={onBack}><ChevronLeft size={17} /> Torna alle news</button>{article.cover_url && <img src={article.cover_url} alt={article.title} className="article-cover stagger-in" />}<div className="stagger-in" style={{ animationDelay: '80ms' }}><div className="news-date">{new Date(article.published_at).toLocaleDateString('it-IT')} · {article.author}</div><h1>{article.title}</h1><p className="article-body">{article.body || article.excerpt}</p></div></section>; }

function Contact({ contacts, visitorId }: { contacts: ContactInfo; visitorId: string | null }) { const [sent, setSent] = useState(false); const [sendError, setSendError] = useState(''); const [formName, setFormName] = useState(''); const [formContact, setFormContact] = useState(''); const [formMessage, setFormMessage] = useState(''); const [formSubject, setFormSubject] = useState(requestSubjects[0]); const submit = async (event: React.FormEvent) => { event.preventDefault(); if (!formName.trim() || !formContact.trim() || !formMessage.trim()) return; setSendError(''); if (supabase) { const { error } = await supabase.from('contact_requests').insert({ visitor_id: visitorId, request_type: formSubject, name: formName.trim(), contact: formContact.trim(), message: formMessage.trim() }); if (error) { setSendError('Errore invio: ' + error.message); return; } } setSent(true); notifySiteEvent('contact_form', `Richiesta dal form di contatto: ${formSubject}`, `${formName.trim()} (${formContact.trim()}) ha inviato una richiesta. Messaggio: ${formMessage.trim()}`); }; return <section className="section page-section contact-page"><div className="page-heading"><span className="eyebrow eyebrow-red">Contatti</span><h1>Scegli il canale<br /><em>che preferisci.</em></h1><p>Telefono, email o modulo: contattaci per una consulenza senza impegno.</p></div><div className="contact-layout"><div className="contact-details stagger-in" style={{ animationDelay: '0ms' }}>{contacts.phones.map(phone => <a href={`tel:${phone}`} key={phone}><Phone /><span>Telefono<strong>{phone}</strong></span></a>)}{contacts.emails.map(email => <a href={`mailto:${email}`} key={email}><Mail /><span>Email<strong>{email}</strong></span></a>)}{contacts.addresses.map(address => <div key={address}><MapPin /><span>Ufficio<strong>{address}</strong></span></div>)}</div><form className="form-card stagger-in" style={{ animationDelay: '120ms' }} onSubmit={submit}><h2>{sent ? 'Messaggio ricevuto.' : 'Scrivici'}</h2>{sent ? <><p>Grazie. Ti ricontatteremo al più presto.</p><div className="success-mark"><Check /></div></> : <><input placeholder="Nome e cognome" value={formName} onChange={e => setFormName(e.target.value)} required /><input placeholder="Telefono o email" value={formContact} onChange={e => setFormContact(e.target.value)} required /><label className="form-select-label">Motivo della richiesta<select value={formSubject} onChange={e => setFormSubject(e.target.value)}>{requestSubjects.map(s => <option key={s}>{s}</option>)}</select></label><textarea placeholder={formMessagePlaceholder(formSubject)} value={formMessage} onChange={e => setFormMessage(e.target.value)} rows={5} required />{sendError && <p className="form-error">{sendError}</p>}<button className="button button-red" type="submit">Invia messaggio <ArrowRight size={18} /></button></>}</form></div></section>; }

function Entertainment() { const signs = ['Ariete', 'Toro', 'Gemelli', 'Cancro', 'Leone', 'Vergine', 'Bilancia', 'Scorpione', 'Sagittario', 'Capricorno', 'Acquario', 'Pesci']; const forecasts = ['Oggi una visita inattesa apre una prospettiva interessante. Ascolta il tuo istinto, poi controlla i documenti.', 'Il mercato ti manda un segnale discreto: fai una domanda in più prima di dire sì.', 'Una stanza luminosa porta energia nuova. Potrebbe essere il momento di cambiare indirizzo.', 'Le stelle consigliano pazienza: la proposta giusta arriva quando smetti di inseguire quella sbagliata.', 'Giornata favorevole per fare ordine, anche tra metri quadri, desideri e budget.', 'Una conversazione sincera vale più di una brochure patinata. Inizia da lì.', 'Il tuo senso pratico è in ottima forma: trasformalo in una scelta concreta.', 'Oggi vedi dettagli che gli altri trascurano. È un ottimo talento per trovare casa.', 'Un piccolo spostamento può cambiare la prospettiva. Anche sul terrazzo.', 'Le cifre meritano attenzione, ma non dimenticare la domanda più importante: ti ci vedi?', 'Una nuova idea prende forma. Scrivila, prima che cambi piano.', 'Il tuo spazio ideale non deve essere perfetto: deve farti sentire nel posto giusto.']; const dayNumber = Math.floor(Date.now() / 86400000); const [sign, setSign] = useState(signs[dayNumber % signs.length]); const forecast = forecasts[(dayNumber + signs.indexOf(sign)) % forecasts.length]; return <section className="section page-section"><div className="page-heading"><span className="eyebrow eyebrow-red">Intrattenimento</span><h1>Borsa e oroscopo,<br /><em>in continuo aggiornamento.</em></h1><p>Le quotazioni dei principali mercati e l'oroscopo del giorno, sempre aggiornati.</p></div><div className="fun-grid"><div className="fun-card stagger-in" style={{ animationDelay: '0ms' }}><BarChart3 /><span className="eyebrow eyebrow-red">Borsa mondiale</span><h2>Andamenti dei principali mercati.</h2>{[['FTSE MIB','49.985','−1,03%'],['DAX','25.792','−2,03%'],['Nasdaq 100','27.151','+1,96%'],['S&P 500','—','+0,95%']].map(row => <div className="quote-row" key={row[0]}><span>{row[0]}</span><strong>{row[1]}</strong><em className={row[2].startsWith('+') ? 'positive' : 'negative'}>{row[2]}</em></div>)}<small>Valori rilevati venerdì 6 novembre 2026 · fonte: Teleborsa</small></div><div className="fun-card horoscope-card stagger-in" style={{ animationDelay: '120ms' }}><Sparkles /><span className="eyebrow eyebrow-red">Oroscopo</span><h2>Oroscopo</h2><p className="horoscope-date">Aggiornato oggi · cambia automaticamente ogni giorno</p><select value={sign} onChange={event => setSign(event.target.value)}>{signs.map(item => <option key={item}>{item}</option>)}</select><div className="horoscope-result"><span>{sign}</span><p>{forecast}</p></div><small>Contenuto di puro intrattenimento. Per le decisioni immobiliari e aziendali, rivolgiti a MediaGlobal.</small></div></div></section>; }

type AdminTab = 'overview' | 'properties' | 'businesses' | 'requests' | 'news' | 'services' | 'stock' | 'users' | 'activity' | 'adminlog' | 'contacts' | 'alerts' | 'security';
type RequestRow = { id: string; request_type: string; name: string; contact: string; message: string; handled: boolean; created_at: string; property_id?: string };
type NewsArticle = { id: string; title: string; author: string; excerpt: string; body: string; cover_url?: string | null; published_at: string };
const newsExcerptOf = (article: NewsArticle) => article.excerpt || (article.body.length > 140 ? `${article.body.slice(0, 140)}…` : article.body);
type ServiceRow = { id: string; title: string; description: string; sort_order: number; active: boolean };
type MarketQuote = { id: string; name: string; value: string; change_percent: number; source: string; observed_at: string };
type VisitorRow = { id: string; name: string; created_at: string; banned_until: string | null; permanently_banned: boolean };
type ActivityLogRow = { id: string; visitor_id: string | null; action: string; detail: string | null; created_at: string };
type AdminLogRow = { id: string; action: string; created_at: string };
const banDurations: { label: string; value: string }[] = [
  { label: '5 minuti', value: '5min' },
  { label: '1 ora', value: '1hour' },
  { label: '1 giorno', value: '1day' },
  { label: '30 giorni', value: '30days' },
  { label: 'Permanente', value: 'permanent' },
  { label: 'Revoca ban', value: 'revoke' },
];
const propertyCategories = ['Residenziale', 'Lusso', 'Commerciale', 'Attività Commerciale', 'Industriale'];
const logAdminAction = (action: string) => { if (supabase) void supabase.from('admin_action_log').insert({ action }); notifySiteEvent('admin_action', 'Azione amministratore', action); };

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
const toWhatsAppNumber = (value: string) => value.replace(/[\s\-()/.]/g, '').replace(/^00/, '').replace(/^\+/, '');
const buildWhatsAppUrl = (phone: string, message: string) => `https://api.whatsapp.com/send?phone=${toWhatsAppNumber(phone)}&text=${encodeURIComponent(message)}`;
const buildMailUrl = (email: string, subject: string, body: string) => `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
const requestSubjects = ['Interesse a un immobile', 'Vendita di un immobile', 'Affitto di un immobile', 'Valutazione immobile', 'Attività commerciale', 'Informazioni generali'];
const propRequestSubjects = ['Interesse a un immobile', 'Vendita di un immobile', 'Affitto di un immobile', 'Valutazione immobile'];
const formMessagePlaceholder = (subject: string) => {
  switch (subject) {
    case 'Interesse a un immobile': return 'Indichi l\'immobile di interesse e le sue domande';
    case 'Vendita di un immobile': return 'Indichi le caratteristiche dell\'immobile da vendere';
    case 'Affitto di un immobile': return 'Indichi le caratteristiche dell\'immobile da affittare';
    case 'Valutazione immobile': return 'Indichi indirizzo, superficie e caratteristiche dell\'immobile';
    case 'Attività commerciale': return 'Indichi il settore e le caratteristiche dell\'attività';
    default: return 'Come possiamo aiutarla?';
  }
};
const requestReplyPhrase = (type: string) => {
  switch (type) {
    case 'Interesse a un immobile': return "al suo interesse per l'immobile";
    case 'Vendita di un immobile': return "alla vendita del suo immobile";
    case 'Affitto di un immobile': return "all'affitto del suo immobile";
    case 'Valutazione immobile': return "alla valutazione del suo immobile";
    case 'Attività commerciale': return "alla sua richiesta riguardante l'attività commerciale";
    case 'Visita': return "alla sua richiesta di visita";
    case 'Attività': return "alla sua richiesta di informazioni sull'attività commerciale";
    default: return "alla sua richiesta di informazioni";
  }
};

function Admin({ unlocked, onLock, onUnlock, secretLogoEnabled, onToggleSecretLogo, visitorName, siteMode, setSiteMode }: { unlocked: boolean; onLock: () => void; onUnlock: () => void; secretLogoEnabled: boolean; onToggleSecretLogo: () => void; visitorName?: string; siteMode: { lockdown: boolean; maintenance: boolean }; setSiteMode: (mode: { lockdown: boolean; maintenance: boolean }) => void }) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [adminProps, setAdminProps] = useState<Property[]>([]);
  const [adminBiz, setAdminBiz] = useState<Business[]>([]);
  const [requests, setRequests] = useState<RequestRow[]>([]);
  const [contactInfo, setContactInfo] = useState<ContactInfo>(contactDefaults);
  const [saveMsg, setSaveMsg] = useState('');
  const [editingProp, setEditingProp] = useState<Property | null>(null);
  const [editingBiz, setEditingBiz] = useState<Business | null>(null);
  const [adminNews, setAdminNews] = useState<NewsArticle[]>([]);
  const [editingNews, setEditingNews] = useState<NewsArticle | null>(null);
  const [adminServices, setAdminServices] = useState<ServiceRow[]>([]);
  const [editingService, setEditingService] = useState<ServiceRow | null>(null);
  const [adminQuotes, setAdminQuotes] = useState<MarketQuote[]>([]);
  const [editingQuote, setEditingQuote] = useState<MarketQuote | null>(null);
  const [visitors, setVisitors] = useState<VisitorRow[]>([]);
  const [activityLog, setActivityLog] = useState<ActivityLogRow[]>([]);
  const [adminLog, setAdminLog] = useState<AdminLogRow[]>([]);
  const [activityFilter, setActivityFilter] = useState('');
  const [copiedId, setCopiedId] = useState('');
  const [alertEmails, setAlertEmails] = useState<string[]>([]);

  const loadProperties = () => { if (supabase) void supabase.from('properties').select('*').order('created_at', { ascending: false }).then(({ data }) => { if (data) setAdminProps(data as Property[]); }); };
  const loadBusinesses = () => { if (supabase) void supabase.from('businesses').select('*').order('created_at', { ascending: false }).then(({ data }) => { if (data) setAdminBiz(data as Business[]); }); };
  const loadRequests = () => { if (supabase) void supabase.from('contact_requests').select('*').order('created_at', { ascending: false }).then(({ data }) => { if (data) setRequests(data as RequestRow[]); }); };
  const loadContacts = () => { if (supabase) void supabase.from('settings').select('value').eq('key', 'contacts').maybeSingle().then(({ data }) => { if (data?.value) setContactInfo(data.value as ContactInfo); }); };
  const loadAlertEmails = () => { if (supabase) void supabase.from('settings').select('value').eq('key', 'secret_unlock_emails').maybeSingle().then(({ data }) => { if (data?.value) setAlertEmails(data.value as string[]); }); };

  const loadNews = () => { if (supabase) void supabase.from('news_articles').select('*').order('published_at', { ascending: false }).then(({ data }) => { if (data) setAdminNews(data as NewsArticle[]); }); };
  const loadServices = () => { if (supabase) void supabase.from('services').select('*').order('sort_order', { ascending: true }).then(({ data }) => { if (data) setAdminServices(data as ServiceRow[]); }); };
  const loadQuotes = () => { if (supabase) void supabase.from('market_quotes').select('*').order('observed_at', { ascending: false }).then(({ data }) => { if (data) setAdminQuotes(data as MarketQuote[]); }); };
  const loadVisitors = () => { if (supabase) void supabase.from('visitors').select('*').order('created_at', { ascending: false }).then(({ data }) => { if (data) setVisitors(data as VisitorRow[]); }); };
  const loadActivityLog = () => { if (supabase) void supabase.from('activity_log').select('*').order('created_at', { ascending: false }).limit(200).then(({ data }) => { if (data) setActivityLog(data as ActivityLogRow[]); }); };
  const loadAdminLog = () => { if (supabase) void supabase.from('admin_action_log').select('*').order('created_at', { ascending: false }).limit(200).then(({ data }) => { if (data) setAdminLog(data as AdminLogRow[]); }); };

  useEffect(() => { if (!unlocked || !supabase) return; loadProperties(); loadBusinesses(); loadRequests(); loadContacts(); loadNews(); loadServices(); loadQuotes(); loadVisitors(); loadActivityLog(); loadAdminLog(); loadAlertEmails(); }, [unlocked]);

  const [saveError, setSaveError] = useState('');
  const saveProperty = async (prop: Property) => {
    if (!supabase) return;
    setSaveError('');
    if (!prop.sqm || prop.sqm <= 0) { setSaveError('I metri quadri devono essere maggiori di zero.'); return; }
    if (!prop.price || prop.price < 0) { setSaveError('Il prezzo non è valido.'); return; }
    const { id, ...rest } = prop;
    let result;
    if (id.length > 10) { result = await supabase.from('properties').update(rest).eq('id', id); }
    else { result = await supabase.from('properties').insert({ ...rest }); }
    if (result.error) { setSaveError('Errore: ' + result.error.message); return; }
    setEditingProp(null); loadProperties(); logAdminAction(`Admin ha salvato l'immobile "${prop.title}"`); setSaveMsg('Immobile salvato con successo.'); setTimeout(() => setSaveMsg(''), 2500);
  };
  const saveBusiness = async (biz: Business) => {
    if (!supabase) return;
    setSaveError('');
    if (!biz.sqm || biz.sqm <= 0) { setSaveError('I metri quadri devono essere maggiori di zero.'); return; }
    if (!biz.price || biz.price < 0) { setSaveError('Il prezzo non è valido.'); return; }
    const { id, ...rest } = biz;
    let result;
    if (id.length > 10) { result = await supabase.from('businesses').update(rest).eq('id', id); }
    else { result = await supabase.from('businesses').insert({ ...rest }); }
    if (result.error) { setSaveError('Errore: ' + result.error.message); return; }
    setEditingBiz(null); loadBusinesses(); logAdminAction(`Admin ha salvato l'attività "${biz.title}"`); setSaveMsg('Attività salvata con successo.'); setTimeout(() => setSaveMsg(''), 2500);
  };
  const deleteBusiness = async (id: string) => {
    if (!supabase) return;
    await supabase.from('businesses').delete().eq('id', id); loadBusinesses(); logAdminAction(`Admin ha eliminato l'attività ID ${id.slice(0, 8)}`); setSaveMsg('Attività eliminata.'); setTimeout(() => setSaveMsg(''), 2500);
  };
  const deleteProperty = async (id: string) => {
    if (!supabase) return;
    await supabase.from('properties').delete().eq('id', id); loadProperties(); logAdminAction(`Admin ha eliminato l'immobile ID ${id.slice(0, 8)}`); setSaveMsg('Immobile eliminato.'); setTimeout(() => setSaveMsg(''), 2500);
  };
  const toggleRequest = async (id: string, handled: boolean) => {
    if (!supabase) return;
    await supabase.from('contact_requests').update({ handled: !handled }).eq('id', id); loadRequests();
  };
  const deleteRequest = async (id: string) => {
    if (!supabase) return;
    await supabase.from('contact_requests').delete().eq('id', id); loadRequests();
  };
  const saveContacts = async () => {
    if (!supabase) return;
    await supabase.from('settings').upsert({ key: 'contacts', value: contactInfo as unknown as Record<string, unknown> }); logAdminAction('Admin ha aggiornato i recapiti'); setSaveMsg('Recapiti salvati.'); setTimeout(() => setSaveMsg(''), 2500);
  };
  const saveAlertEmails = async (emails: string[]) => {
    if (!supabase) return;
    await supabase.from('settings').upsert({ key: 'secret_unlock_emails', value: emails as unknown as Record<string, unknown> }); logAdminAction('Admin ha aggiornato le email di avviso'); setSaveMsg('Email di avviso salvate.'); setTimeout(() => setSaveMsg(''), 2500);
  };
  const saveNews = async (article: NewsArticle) => {
    if (!supabase) return; setSaveError('');
    if (!article.title.trim()) { setSaveError('Il titolo è obbligatorio.'); return; }
    const { id, ...rest } = article;
    let result;
    if (id.length > 10) { result = await supabase.from('news_articles').update(rest).eq('id', id); }
    else { result = await supabase.from('news_articles').insert({ ...rest }); }
    if (result.error) { setSaveError('Errore: ' + result.error.message); return; }
    setEditingNews(null); loadNews(); logAdminAction(`Admin ha salvato l'articolo "${article.title}"`); setSaveMsg('Articolo salvato.'); setTimeout(() => setSaveMsg(''), 2500);
  };
  const deleteNews = async (id: string) => {
    if (!supabase) return;
    await supabase.from('news_articles').delete().eq('id', id); loadNews(); logAdminAction(`Admin ha eliminato un articolo`); setSaveMsg('Articolo eliminato.'); setTimeout(() => setSaveMsg(''), 2500);
  };
  const saveService = async (svc: ServiceRow) => {
    if (!supabase) return; setSaveError('');
    if (!svc.title.trim()) { setSaveError('Il titolo è obbligatorio.'); return; }
    const { id, ...rest } = svc;
    let result;
    if (id.length > 10) { result = await supabase.from('services').update(rest).eq('id', id); }
    else { result = await supabase.from('services').insert({ ...rest }); }
    if (result.error) { setSaveError('Errore: ' + result.error.message); return; }
    setEditingService(null); loadServices(); logAdminAction(`Admin ha salvato il servizio "${svc.title}"`); setSaveMsg('Servizio salvato.'); setTimeout(() => setSaveMsg(''), 2500);
  };
  const deleteService = async (id: string) => {
    if (!supabase) return;
    await supabase.from('services').delete().eq('id', id); loadServices(); logAdminAction('Admin ha eliminato un servizio'); setSaveMsg('Servizio eliminato.'); setTimeout(() => setSaveMsg(''), 2500);
  };
  const moveService = async (svc: ServiceRow, dir: -1 | 1) => {
    if (!supabase) return;
    const sorted = [...adminServices].sort((a, b) => a.sort_order - b.sort_order);
    const idx = sorted.findIndex(s => s.id === svc.id);
    const swap = sorted[idx + dir];
    if (!swap) return;
    await supabase.from('services').update({ sort_order: swap.sort_order }).eq('id', svc.id);
    await supabase.from('services').update({ sort_order: svc.sort_order }).eq('id', swap.id);
    loadServices();
  };
  const saveQuote = async (q: MarketQuote) => {
    if (!supabase) return; setSaveError('');
    if (!q.name.trim()) { setSaveError('Il nome è obbligatorio.'); return; }
    const { id, ...rest } = q;
    let result;
    if (id.length > 10) { result = await supabase.from('market_quotes').update(rest).eq('id', id); }
    else { result = await supabase.from('market_quotes').insert({ ...rest }); }
    if (result.error) { setSaveError('Errore: ' + result.error.message); return; }
    setEditingQuote(null); loadQuotes(); logAdminAction(`Admin ha aggiornato la quotazione "${q.name}"`); setSaveMsg('Quotazione salvata.'); setTimeout(() => setSaveMsg(''), 2500);
  };
  const deleteQuote = async (id: string) => {
    if (!supabase) return;
    await supabase.from('market_quotes').delete().eq('id', id); loadQuotes(); logAdminAction('Admin ha eliminato una quotazione'); setSaveMsg('Quotazione eliminata.'); setTimeout(() => setSaveMsg(''), 2500);
  };
  const banVisitor = async (visitor: VisitorRow, duration: string) => {
    if (!supabase) return;
    let update: { banned_until: string | null; permanently_banned: boolean } = { banned_until: null, permanently_banned: false };
    if (duration === 'permanent') { update = { banned_until: null, permanently_banned: true }; }
    else if (duration === 'revoke') { update = { banned_until: null, permanently_banned: false }; }
    else {
      const minutes = duration === '5min' ? 5 : duration === '1hour' ? 60 : duration === '1day' ? 1440 : 43200;
      update = { banned_until: new Date(Date.now() + minutes * 60000).toISOString(), permanently_banned: false };
    }
    await supabase.from('visitors').update(update).eq('id', visitor.id); loadVisitors(); loadActivityLog();
    logAdminAction(`Admin ha ${duration === 'revoke' ? 'revocato il ban di' : 'bannato'} ${visitor.name}`);
    setSaveMsg(duration === 'revoke' ? 'Ban revocato.' : 'Visitatore bannato.'); setTimeout(() => setSaveMsg(''), 2500);
  };
  const copyContact = async (text: string, id: string) => {
    try { await navigator.clipboard.writeText(text); setCopiedId(id); setTimeout(() => setCopiedId(''), 2000); } catch { /* ignore */ }
  };

  if (!unlocked) return <AdminLogin onUnlock={onUnlock} />;

  const pendingCount = requests.filter(r => !r.handled).length;

  return <section className="section page-section admin-page">
    <div className="page-heading"><span className="eyebrow eyebrow-red">Area riservata</span><h1>Pannello di<br /><em>amministrazione.</em></h1><p>Gestisci richieste, immobili, recapiti e sicurezza.</p></div>
    <div className="admin-warning"><ShieldCheck size={16} /> Area protetta: ogni accesso richiede credenziali.</div>
    <nav className="admin-tabs">{([['overview','Panoramica'],['properties','Immobili'],['businesses','Attività'],['requests','Richieste'],['news','News'],['services','Servizi'],['stock','Borsa'],['users','Utenti'],['activity','Registro utenti'],['adminlog','Registro admin'],['contacts','Recapiti'],['alerts','Avvisi'],['security','Sicurezza']] as [AdminTab, string][]).map(([id, label]) => <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>{label}{id === 'requests' && pendingCount > 0 && <span className="badge">{pendingCount}</span>}</button>)}</nav>
    {saveMsg && <div className="admin-toast"><Check size={16} /> {saveMsg}</div>}

    {tab === 'overview' && <><div className="admin-stats">{[{val:adminProps.length,label:'Immobili nel catalogo'},{val:adminBiz.length,label:'Attività commerciali'},{val:adminNews.length,label:'Articoli news'},{val:requests.length,label:'Richieste totali'},{val:pendingCount,label:'Da gestire'},{val:visitors.length,label:'Visitatori registrati'}].map((s,i)=><div key={s.label} className="stagger-in" style={{animationDelay:`${i*70}ms`}}><strong>{s.val}</strong><span>{s.label}</span></div>)}</div><VisitCounterManager /></>}

    {tab === 'properties' && <>
      <div className="admin-toolbar"><button className="button button-red" onClick={() => { setSaveError(''); setEditingProp({ id: '', title: '', city: '', category: 'Residenziale', deal_type: 'Vendita', price: 50000, sqm: 50, rooms: 1, bathrooms: 1, energy_class: 'G', description: '', featured: false, property_type: 'Appartamento', floor: '', condition: 'Seconda mano' }); }}><Plus size={16} /> Nuovo immobile</button></div>
      {editingProp && <PropertyEditor property={editingProp} onSave={saveProperty} onCancel={() => { setEditingProp(null); setSaveError(''); }} saveError={saveError} />}
      <div className="admin-list">{adminProps.map(prop => <div key={prop.id} className="admin-list-row"><div><strong>{prop.title}</strong><span>{prop.city} · {formatPrice(prop.price, prop.deal_type)}</span></div><div className="admin-row-actions"><button onClick={() => setEditingProp(prop)}>Modifica</button><button className="danger" onClick={() => void deleteProperty(prop.id)}><Trash2 size={15} /></button></div></div>)}</div>
    </>}

    {tab === 'businesses' && <>
      <div className="admin-toolbar"><button className="button button-red" onClick={() => { setSaveError(''); setEditingBiz({ id: '', title: '', city: '', sector: 'Bar/Caffè', deal_type: 'Vendita', price: 50000, revenue: 0, employees: 0, sqm: 50, description: '', featured: false, amenities: [], images: [] }); }}><Plus size={16} /> Nuova attività</button></div>
      {editingBiz && <BusinessEditor business={editingBiz} onSave={saveBusiness} onCancel={() => { setEditingBiz(null); setSaveError(''); }} saveError={saveError} />}
      <div className="admin-list">{adminBiz.map(biz => <div key={biz.id} className="admin-list-row"><div><strong>{biz.title}</strong><span>{biz.city} · {biz.sector} · {formatPrice(biz.price, biz.deal_type)}</span></div><div className="admin-row-actions"><button onClick={() => setEditingBiz(biz)}>Modifica</button><button className="danger" onClick={() => void deleteBusiness(biz.id)}><Trash2 size={15} /></button></div></div>)}</div>
    </>}

    {tab === 'requests' && <div className="admin-list">{requests.length === 0 ? <p className="empty-state">Nessuna richiesta al momento.</p> : requests.map(req => {
      const prop = adminProps.find(p => p.id === req.property_id);
      const propLabel = prop ? `${prop.title} — ${prop.city}` : '';
      const waMsg = `Gentile ${req.name}, sono un referente di MediaGlobal e la contatto in riferimento a ${requestReplyPhrase(req.request_type)}${propLabel ? ` relativa a "${propLabel}"` : ''}. Abbiamo preso in carico la sua richiesta e saremo lieti di fornirle tutte le informazioni necessarie, oltre a concordare un eventuale appuntamento secondo le sue disponibilità. Quando sarebbe possibile ricontattarla?\n\nCordiali saluti,\nMediaGlobal`;
      const mailSubject = `MediaGlobal — ${req.request_type}${propLabel ? ` per ${propLabel}` : ''}`;
      const mailBody = `Gentile ${req.name},\n\nLa contatto da MediaGlobal in riferimento a ${requestReplyPhrase(req.request_type)}${propLabel ? ` relativa a "${propLabel}"` : ''}.\n\nLa sua richiesta: ${req.message}\n\nSono a disposizione per fissare un appuntamento.\n\nCordiali saluti,\nMediaGlobal`;
      const email = isEmail(req.contact) ? req.contact.trim() : '';
      const phone = !email ? req.contact.trim() : '';
      return <div key={req.id} className="admin-list-row admin-request-row"><div><strong>{req.request_type} · {req.name}</strong><span>{req.contact}</span><span className="admin-msg">{req.message}</span><span className="admin-date">{new Date(req.created_at).toLocaleString('it-IT')} {req.handled && '· Gestita'}</span></div><div className="admin-row-actions">
        {phone && <a className="admin-wa-btn" href={buildWhatsAppUrl(phone, waMsg)} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} /> WhatsApp Business</a>}
        {email && <a className="admin-mail-btn" href={buildMailUrl(email, mailSubject, mailBody)}><Mail size={16} /> Email</a>}
        {phone && <a className="admin-mail-btn" href={`tel:${phone}`}><Phone size={16} /> Chiama</a>}
        <button onClick={() => void copyContact(`${req.name} — ${req.contact}`, req.id)}>{copiedId === req.id ? <CopyCheck size={15} /> : <Copy size={15} />} Copia</button>
        <button onClick={() => void toggleRequest(req.id, req.handled)}>{req.handled ? 'Riapri' : 'Segna gestita'}</button>
        <button className="danger" onClick={() => void deleteRequest(req.id)}><Trash2 size={15} /></button>
      </div></div>;
    })}</div>}

    {tab === 'news' && <>
      <div className="admin-toolbar"><button className="button button-red" onClick={() => { setSaveError(''); setEditingNews({ id: '', title: '', author: 'MediaGlobal', excerpt: '', body: '', cover_url: null, published_at: new Date().toISOString() }); }}><Plus size={16} /> Nuovo articolo</button></div>
      {editingNews && <NewsEditor article={editingNews} onSave={saveNews} onCancel={() => { setEditingNews(null); setSaveError(''); }} saveError={saveError} />}
      <div className="admin-list">{adminNews.map(art => <div key={art.id} className="admin-list-row"><div><strong>{art.title}</strong><span>{art.author} · {new Date(art.published_at).toLocaleDateString('it-IT')}</span></div><div className="admin-row-actions"><button onClick={() => setEditingNews(art)}>Modifica</button><button className="danger" onClick={() => void deleteNews(art.id)}><Trash2 size={15} /></button></div></div>)}</div>
    </>}

    {tab === 'services' && <>
      <div className="admin-toolbar"><button className="button button-red" onClick={() => { setSaveError(''); setEditingService({ id: '', title: '', description: '', sort_order: adminServices.length + 1, active: true }); }}><Plus size={16} /> Nuovo servizio</button></div>
      {editingService && <ServiceEditor service={editingService} onSave={saveService} onCancel={() => { setEditingService(null); setSaveError(''); }} saveError={saveError} />}
      <div className="admin-list">{adminServices.map((svc, idx) => <div key={svc.id} className="admin-list-row"><div><strong>{svc.title}</strong><span>Ordine {svc.sort_order}{!svc.active && ' · Inattivo'}</span></div><div className="admin-row-actions"><button disabled={idx === 0} onClick={() => void moveService(svc, -1)}><ChevronLeft size={15} /></button><button disabled={idx === adminServices.length - 1} onClick={() => void moveService(svc, 1)}><ChevronRight size={15} /></button><button onClick={() => setEditingService(svc)}>Modifica</button><button className="danger" onClick={() => void deleteService(svc.id)}><Trash2 size={15} /></button></div></div>)}</div>
    </>}

    {tab === 'stock' && <>
      <div className="admin-toolbar"><button className="button button-red" onClick={() => { setSaveError(''); setEditingQuote({ id: '', name: '', value: '', change_percent: 0, source: 'Teleborsa', observed_at: new Date().toISOString() }); }}><Plus size={16} /> Nuova quotazione</button></div>
      {editingQuote && <QuoteEditor quote={editingQuote} onSave={saveQuote} onCancel={() => { setEditingQuote(null); setSaveError(''); }} saveError={saveError} />}
      <div className="admin-list">{adminQuotes.map(q => <div key={q.id} className="admin-list-row"><div><strong>{q.name}</strong><span>{q.value} · {q.change_percent >= 0 ? '+' : ''}{q.change_percent}% · {q.source} · {new Date(q.observed_at).toLocaleString('it-IT')}</span></div><div className="admin-row-actions"><button onClick={() => setEditingQuote(q)}>Modifica</button><button className="danger" onClick={() => void deleteQuote(q.id)}><Trash2 size={15} /></button></div></div>)}</div>
    </>}

    {tab === 'users' && <div className="admin-list">{visitors.length === 0 ? <p className="empty-state">Nessun visitatore registrato.</p> : visitors.map(v => {
      const actionCount = activityLog.filter(a => a.visitor_id === v.id).length;
      const isBanned = v.permanently_banned || (v.banned_until && new Date(v.banned_until) > new Date());
      return <div key={v.id} className="admin-list-row admin-request-row"><div><strong>{v.name} {isBanned && <span className="badge" style={{ background: '#e30613' }}>Bannato</span>}</strong><span>Iscritto {new Date(v.created_at).toLocaleDateString('it-IT')} · {actionCount} azioni</span></div><div className="admin-row-actions"><button onClick={() => { setActivityFilter(v.id); setTab('activity'); }}><Eye size={15} /> Attività</button><select onChange={e => { if (e.target.value) void banVisitor(v, e.target.value); e.target.selectedIndex = 0; }} defaultValue=""><option value="" disabled>Modera…</option>{banDurations.map(b => <option key={b.value} value={b.value}>{b.label}</option>)}</select></div></div>;
    })}</div>}

    {tab === 'activity' && <div className="admin-list"><div className="admin-toolbar"><select value={activityFilter} onChange={e => setActivityFilter(e.target.value)}><option value="">Tutti gli utenti</option>{visitors.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}</select></div>{activityLog.filter(a => !activityFilter || a.visitor_id === activityFilter).map(a => { const visitor = visitors.find(v => v.id === a.visitor_id); return <div key={a.id} className="admin-list-row"><div><strong>{a.action}{a.detail ? ` · ${a.detail}` : ''}</strong><span>{visitor?.name ?? 'Anonimo'} · {new Date(a.created_at).toLocaleString('it-IT')}</span></div></div>; })}</div>}

    {tab === 'adminlog' && <div className="admin-list">{adminLog.length === 0 ? <p className="empty-state">Nessuna azione registrata.</p> : adminLog.map(a => <div key={a.id} className="admin-list-row"><div><strong>{a.action}</strong><span>{new Date(a.created_at).toLocaleString('it-IT')}</span></div></div>)}</div>}

    {tab === 'contacts' && <div className="form-card admin-contacts"><h2>Recapiti dell'agenzia</h2><label>Telefoni (uno per riga)<textarea value={contactInfo.phones.join('\n')} onChange={e => setContactInfo({ ...contactInfo, phones: e.target.value.split('\n').filter(Boolean) })} rows={3} /></label><label>Email (una per riga)<textarea value={contactInfo.emails.join('\n')} onChange={e => setContactInfo({ ...contactInfo, emails: e.target.value.split('\n').filter(Boolean) })} rows={3} /></label><label>Indirizzi (uno per riga)<textarea value={contactInfo.addresses.join('\n')} onChange={e => setContactInfo({ ...contactInfo, addresses: e.target.value.split('\n').filter(Boolean) })} rows={3} /></label><button className="button button-red" onClick={() => void saveContacts()}>Salva recapiti <ArrowRight size={18} /></button></div>}

    {tab === 'alerts' && <AdminAlerts emails={alertEmails} onSave={saveAlertEmails} visitorName={visitorName ?? ''} />}
    {tab === 'security' && <AdminSecurity onLock={onLock} onUnlock={onUnlock} secretLogoEnabled={secretLogoEnabled} onToggleSecretLogo={onToggleSecretLogo} siteMode={siteMode} setSiteMode={setSiteMode} />}
  </section>;
}

function AdminLogin({ onUnlock }: { onUnlock: () => void }) {
  const [email, setEmail] = useState('geom.salvatoreporcheddu@gmail.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [hasAccount, setHasAccount] = useState<boolean | null>(null);
  useEffect(() => { if (!supabase) { setHasAccount(false); return; } void (async () => { const [sessRes, accRes] = await Promise.all([supabase.auth.getSession(), supabase.from('settings').select('value').eq('key', 'admin_account').maybeSingle()]); setSession(sessRes.data.session); setHasAccount(accRes.data?.value ? true : false); })(); const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next)); return () => listener.subscription.unsubscribe(); }, []);
  const signIn = async () => {
    if (!supabase) { setError('Autenticazione non disponibile.'); return; }
    setLoading(true); setError('');
    const { data, error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (authError) { setError('Email o password non valide.'); return; }
    if (data.session) onUnlock();
  };
  return <section className="section page-section admin-page"><div className="page-heading"><span className="eyebrow eyebrow-red">Area riservata</span><h1>Pannello di<br /><em>amministrazione.</em></h1></div>
    <div className="admin-login form-card"><ShieldCheck size={32} /><h2>Accesso amministratore</h2>
    {session ? <><p>Per confermare l'accesso, inserisca di nuovo le credenziali.</p><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email dell'agenzia" autoComplete="username" /><input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" autoComplete="current-password" /><button className="button button-red" onClick={() => void signIn()} disabled={loading || !password}>{loading ? 'Verifica…' : 'Accedi'} <ArrowRight size={18} /></button>{error && <p className="form-error">{error}</p>}</> : hasAccount === false ? <><p>Nessuna password è ancora stata impostata: l'area è aperta. Puoi creare la password dalla scheda Sicurezza del pannello.</p><button className="button button-red" onClick={onUnlock}>Entra nel pannello <ArrowRight size={18} /></button></> : <>
    <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email dell'agenzia" autoComplete="username" />
    <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" autoComplete="current-password" />
    <button className="button button-red" onClick={() => void signIn()} disabled={loading || !password}>{loading ? 'Verifica…' : 'Accedi'} <ArrowRight size={18} /></button>
    {error && <p className="form-error">{error}</p>}
    </>}</div></section>;
}

type MovementRow = { ts: string; kind: string; label: string };

function MovementArchive() {
  const [rows, setRows] = useState<MovementRow[]>([]);
  const [filter, setFilter] = useState('Tutti');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    void (async () => {
      const [adminLog, activity, requests, visitors] = await Promise.all([
        supabase.from('admin_action_log').select('action, created_at').order('created_at', { ascending: false }).limit(100),
        supabase.from('activity_log').select('action, detail, created_at').order('created_at', { ascending: false }).limit(100),
        supabase.from('contact_requests').select('name, request_type, contact, message, created_at').order('created_at', { ascending: false }).limit(100),
        supabase.from('visitors').select('name, created_at').order('created_at', { ascending: false }).limit(100),
      ]);
      const merged: MovementRow[] = [];
      ((adminLog.data ?? []) as { created_at: string; action: string }[]).forEach(r => merged.push({ ts: r.created_at, kind: 'Admin', label: r.action }));
      ((activity.data ?? []) as { created_at: string; action: string; detail: string | null }[]).forEach(r => merged.push({ ts: r.created_at, kind: 'Visitatore', label: r.detail ? `${r.action} — ${r.detail}` : r.action }));
      ((requests.data ?? []) as { created_at: string; name: string; request_type: string; contact: string; message: string }[]).forEach(r => merged.push({ ts: r.created_at, kind: 'Richiesta', label: `${r.request_type} — ${r.name} (${r.contact}): ${r.message}` }));
      ((visitors.data ?? []) as { created_at: string; name: string }[]).forEach(r => merged.push({ ts: r.created_at, kind: 'Accesso', label: `${r.name} è entrato nel sito` }));
      merged.sort((a, b) => b.ts.localeCompare(a.ts));
      setRows(merged.slice(0, 300));
      setLoading(false);
    })();
  }, []);
  const kinds = ['Tutti', ...Array.from(new Set(rows.map(r => r.kind)))];
  const shown = filter === 'Tutti' ? rows : rows.filter(r => r.kind === filter);
  return <div className="admin-movement-archive"><h3><Archive size={18} /> Archivio movimenti del sito</h3><p>Registro completo di tutto ciò che accade nel sito: accessi dei visitatori, azioni dell'amministratore, richieste e messaggi ricevuti.</p>
    <div className="archive-filters">{kinds.map(k => <button key={k} className={filter === k ? 'active' : ''} onClick={() => setFilter(k)}>{k}</button>)}</div>
    {loading ? <p>Caricamento del registro…</p> : shown.length === 0 ? <p>Nessun movimento registrato per questa categoria.</p> : <div className="archive-list">{shown.map((r, i) => <div key={i} className="archive-row"><span className={`archive-kind kind-${r.kind.toLowerCase()}`}>{r.kind}</span><span className="archive-label">{r.label}</span><time>{new Date(r.ts).toLocaleString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</time></div>)}</div>}
  </div>;
}

function AdminSecurity({ onLock, onUnlock, secretLogoEnabled, onToggleSecretLogo, siteMode, setSiteMode }: { onLock: () => void; onUnlock: () => void; secretLogoEnabled: boolean; onToggleSecretLogo: () => void; siteMode: { lockdown: boolean; maintenance: boolean }; setSiteMode: (mode: { lockdown: boolean; maintenance: boolean }) => void }) {
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const changePassword = async () => {
    setMsg(''); setErr('');
    if (newPass.length < 6) { setErr('La password deve avere almeno 6 caratteri.'); return; }
    if (newPass !== confirmPass) { setErr('Le password non coincidono.'); return; }
    if (!supabase) { setErr('Servizio non disponibile in questo ambiente.'); return; }
    const { error: updErr } = await supabase.auth.updateUser({ password: newPass });
    if (updErr) { setErr('Modifica non riuscita: serve prima la verifica via email. Proceda con "Password dimenticata" qui sotto.'); return; }
    setMsg('Password aggiornata con successo.');
    setNewPass(''); setConfirmPass('');
    setTimeout(() => setMsg(''), 3000);
  };

  const sendResetEmail = async () => {
    setMsg(''); setErr('');
    if (!supabase) { setErr('Servizio non disponibile in questo ambiente.'); return; }
    const { data: sess } = await supabase.auth.getSession();
    const email = sess.session?.user.email;
    if (!email) { setErr('Nessun account amministratore collegato a questa sessione.'); return; }
    const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
    if (resetErr) { setErr('Invio non riuscito. Verificare la configurazione del servizio di posta.'); return; }
    setMsg(`Email di verifica inviata a ${email}. Apra il messaggio e clicchi sul tasto di verifica: potrà impostare la nuova password anche da lì.`);
    setTimeout(() => setMsg(''), 6000);
  };

  const applySiteMode = async (next: { lockdown: boolean; maintenance: boolean }) => {
    setSiteMode(next);
    if (supabase) await supabase.from('settings').upsert({ key: 'site_mode', value: next as unknown as Record<string, unknown> });
    logAdminAction(`Admin ha impostato la modalità del sito: lockdown ${next.lockdown ? 'ATTIVO' : 'disattivato'}, manutenzione ${next.maintenance ? 'ATTIVA' : 'disattivata'}`);
  };
  const toggleLockdown = () => {
    if (siteMode.lockdown) { void applySiteMode({ lockdown: false, maintenance: siteMode.maintenance }); return; }
    if (window.confirm('Attivare il lockdown? Il sito verrà chiuso immediatamente a tutti i visitatori e resterà accessibile solo con le credenziali amministratore, finché non lo disattiverai da qui.')) void applySiteMode({ lockdown: true, maintenance: siteMode.maintenance });
  };
  const toggleMaintenance = () => {
    const next = { lockdown: siteMode.lockdown, maintenance: !siteMode.maintenance };
    void applySiteMode(next);
  };

  const createAccount = async () => {
    setMsg(''); setErr('');
    if (newPass.length < 6) { setErr('La password deve avere almeno 6 caratteri.'); return; }
    if (newPass !== confirmPass) { setErr('Le password non coincidono.'); return; }
    if (!supabase) { setErr('Autenticazione non disponibile in questo ambiente.'); return; }
    const { data: sess } = await supabase.auth.getSession();
    if (!sess.session) { setErr('Nessuna sessione attiva: non è possibile modificare la password.'); return; }
    const { error: updErr } = await supabase.auth.updateUser({ password: newPass });
    if (updErr) { setErr('Modifica non riuscita: proceda con "Password dimenticata" qui sotto.'); return; }
    await supabase.from('settings').upsert({ key: 'admin_account', value: true as unknown as Record<string, unknown> });
    setMsg('Password aggiornata con successo.');
    setNewPass(''); setConfirmPass('');
  };
  useEffect(() => { if (!supabase) return; void supabase.auth.getSession().then(({ data }) => { if (!data.session) setErr('Sessione scaduta: rientri nel pannello per modificare la password.'); }); }, []);

  return <div className="form-card admin-security"><h2><Lock size={22} /> Sicurezza e password</h2><p>Da qui gestisce la password dell'area amministrazione: può modificarla direttamente oppure recuperarla via email se la dimentica.</p>
    <label>Nuova password<input type="password" value={newPass} onChange={e => setNewPass(e.target.value)} placeholder="Almeno 6 caratteri" /></label>
    <label>Conferma password<input type="password" value={confirmPass} onChange={e => setConfirmPass(e.target.value)} /></label>
    <button className="button button-red" onClick={() => void changePassword()} disabled={!newPass || !confirmPass}>Salva nuova password <ArrowRight size={18} /></button>
    <div className="admin-lock-section"><h3><Mail size={18} /> Password dimenticata</h3><p>Se la password è dimenticata, richieda l'email di verifica: le arriverà un messaggio con il tasto di verifica. Appena lo clicca, potrà impostare una nuova password — senza dover inserire quella vecchia — anche direttamente dal link ricevuto.</p><button className="button button-dark" onClick={() => void sendResetEmail()}>Inviami l'email di verifica</button></div>
    {msg && <p className="form-success">{msg}</p>}{err && <p className="form-error">{err}</p>}
    <div className="admin-lock-section"><h3>Blocca accesso con password</h3><p>Blocca l'ingresso libero: per rientrare serviranno email e password. Disattivabile in qualsiasi momento con il controllo qui sotto.</p><button className="button button-dark" onClick={onLock}>Blocca e richiedi password</button></div>
    <div className="admin-lock-section"><h3>Disattiva protezione</h3><p>Rendi l'area admin liberamente accessibile senza password. Potrai riattivare la protezione in qualsiasi momento dalla scheda Sicurezza.</p><button className="button button-dark" onClick={onUnlock}>Disattiva password e sblocca area</button></div>
    <div className="admin-lock-section"><h3>Sblocco segreto con il logo</h3><p>Tieni premuto il logo MediaGlobal per 3 secondi per aprire l'area admin anche se è bloccata da password. Utile se dimentichi la password.</p><label className="checkbox-label"><input type="checkbox" checked={secretLogoEnabled} onChange={onToggleSecretLogo} /> {secretLogoEnabled ? 'Attivo — il logo sblocca l\'area admin' : 'Disattivato — il logo non sblocca nulla'}</label></div>
    <div className="admin-lock-section admin-mode-section"><h3><ShieldAlert size={18} /> Lockdown di emergenza</h3><p>Massimo livello di sicurezza: il sito si chiude immediatamente a tutti i visitatori e chiunque stia navigando viene espulso. L'unico accesso possibile è quello dell'amministratore con email e password, a ogni tentativo, finché la funzione non viene disattivata da qui.</p><label className="alert-toggle"><input type="checkbox" checked={siteMode.lockdown} onChange={toggleLockdown} /><span>{siteMode.lockdown ? 'Attivo — il sito è chiuso' : 'Disattivo'}</span></label></div>
    <div className="admin-lock-section admin-mode-section"><h3><Wrench size={18} /> Modalità manutenzione</h3><p>Nasconde il sito ai visitatori e mostra una schermata in stile MediaGlobal che comunica che il sito è in manutenzione. L'amministratore continua a vedere il sito normalmente.</p><label className="alert-toggle"><input type="checkbox" checked={siteMode.maintenance} onChange={toggleMaintenance} /><span>{siteMode.maintenance ? 'Attiva — sito nascosto ai visitatori' : 'Disattiva'}</span></label></div>
    <MovementArchive />
  </div>;
}

function AdminAlerts({ emails, onSave, visitorName }: { emails: string[]; onSave: (emails: string[]) => void; visitorName: string }) {
  const [draft, setDraft] = useState(emails.join('\n'));
  const [msg, setMsg] = useState('');
  const [eventConfig, setEventConfig] = useState<Record<string, { enabled: boolean }>>({});
  const [testSending, setTestSending] = useState(false);
  useEffect(() => { setDraft(emails.join('\n')); }, [emails]);
  useEffect(() => {
    if (!supabase) return;
    void supabase.from('settings').select('value').eq('key', 'site_event_notifications').maybeSingle().then(({ data }) => {
      if (data?.value && typeof data.value === 'object' && data.value.events) setEventConfig(data.value.events as Record<string, { enabled: boolean }>);
    });
  }, []);
  const alertEvents: { key: string; label: string; description: string; template: (vName: string) => string }[] = [
    { key: 'visitor_enter', label: 'Nuovo accesso al sito', description: 'Quando un visitatore entra nel sito con il proprio nome.', template: (vName) => `Gentile Amministratore di MediaGlobal,\n\nLa informiamo che l'utente ${vName} è entrato nel sito istituzionale.\n\nIl sistema di monitoraggio registrerà tutte le attività svolte dalla persona in oggetto durante la permanenza sul sito, incluse le pagine consultate e le eventuali richieste inoltrate.\n\nCordiali saluti,\nSistema di notifiche MediaGlobal` },
    { key: 'visitor_exit', label: 'Uscita dal sito', description: 'Quando un visitatore esce dal sito.', template: (vName) => `Gentile Amministratore di MediaGlobal,\n\nLa informiamo che l'utente ${vName} ha terminato la sessione di navigazione ed è uscito dal sito.\n\nIl riepilogo completo delle attività svolte durante la sessione è consultabile nel pannello di amministrazione, sezione dedicata ai registri.\n\nCordiali saluti,\nSistema di notifiche MediaGlobal` },
    { key: 'page_view', label: 'Pagina visitata', description: 'Ogni volta che un visitatore apre una pagina del sito.', template: (vName) => `Gentile Amministratore di MediaGlobal,\n\nLa informiamo che l'utente ${vName} ha consultato una pagina del sito istituzionale.\n\nIl dettaglio della pagina e l'orario esatto di consultazione sono indicati nei dati dell'evento riportati in calce.\n\nCordiali saluti,\nSistema di notifiche MediaGlobal` },
    { key: 'property_open', label: 'Scheda immobile aperta', description: 'Quando un visitatore apre la scheda di un immobile.', template: (vName) => `Gentile Amministratore di MediaGlobal,\n\nLa informiamo che l'utente ${vName} ha visualizzato la scheda completa di un immobile pubblicato sul sito.\n\nTitolo e città dell'immobile sono indicati nei dati dell'evento. Si tratta di un segnale di interesse che potrebbe essere utile presidiare con attenzione.\n\nRestiamo a disposizione per ogni eventuale azione di contatto che riterrà opportuna.\n\nCordiali saluti,\nSistema di notifiche MediaGlobal` },
    { key: 'business_open', label: 'Scheda attività aperta', description: 'Quando un visitatore apre la scheda di un\'attività commerciale.', template: (vName) => `Gentile Amministratore di MediaGlobal,\n\nLa informiamo che l'utente ${vName} ha visualizzato la scheda completa di un'attività commerciale pubblicata sul sito.\n\nTitolo e città dell'attività sono indicati nei dati dell'evento. Si tratta di un segnale di interesse che potrebbe essere utile presidiare con attenzione.\n\nCordiali saluti,\nSistema di notifiche MediaGlobal` },
    { key: 'visit_request', label: 'Richiesta di visita a un immobile', description: 'Quando un visitatore prenota una visita per un immobile.', template: (vName) => `Gentile Amministratore di MediaGlobal,\n\nLa informiamo che è stata inoltrata una richiesta di visita relativa a un immobile del catalogo.\n\nRichiedente: ${vName}\n\nIl recapito della persona interessata, il titolo dell'immobile e l'eventuale messaggio sono riportati nei dati dell'evento e nella sezione Richieste del pannello di amministrazione.\n\nLe consigliamo di procedere tempestivamente al contatto per fissare l'appuntamento.\n\nCordiali saluti,\nSistema di notifiche MediaGlobal` },
    { key: 'business_info_request', label: 'Richiesta informazioni su un\'attività', description: 'Quando un visitatore chiede informazioni su un\'attività commerciale.', template: (vName) => `Gentile Amministratore di MediaGlobal,\n\nLa informiamo che è stata inoltrata una richiesta di informazioni relativa a un'attività commerciale in trattativa.\n\nRichiedente: ${vName}\n\nIl recapito della persona interessata e il testo completo della richiesta sono riportati nei dati dell'evento e nella sezione Richieste del pannello di amministrazione.\n\nCordiali saluti,\nSistema di notifiche MediaGlobal` },
    { key: 'contact_form', label: 'Messaggio dal form di contatto', description: 'Quando un visitatore invia il form della pagina Contatti.', template: (vName) => `Gentile Amministratore di MediaGlobal,\n\nLa informiamo che è stato ricevuto un nuovo messaggio attraverso il form di contatto del sito.\n\nMittente: ${vName}\n\nIl recapito, il motivo indicato e il testo completo del messaggio sono riportati nei dati dell'evento e nella sezione Richieste del pannello di amministrazione.\n\nLe consigliamo di dare riscontro al mittente nel più breve tempo possibile.\n\nCordiali saluti,\nSistema di notifiche MediaGlobal` },
    { key: 'admin_action', label: 'Azione nel pannello admin', description: 'Ogni azione compiuta dall\'amministratore nel pannello.', template: (vName) => `Gentile Amministratore di MediaGlobal,\n\nLa informiamo che è stata registrata una nuova azione all'interno del pannello di amministrazione.\n\nOperatore: ${vName}\n\nIl dettaglio dell'azione è riportato nei dati dell'evento e nel registro delle azioni amministrative.\n\nQualora l'azione non fosse stata compiuta da lei, la invitiamo a verificare immediatamente la sicurezza del proprio account.\n\nCordiali saluti,\nSistema di notifiche MediaGlobal` },
    { key: 'secret_unlock', label: 'Sblocco segreto con il logo', description: 'Quando l\'area admin viene sbloccata tenendo premuto il logo.', template: (vName) => `Gentile Amministratore di MediaGlobal,\n\nLa informiamo che l'area di amministrazione è stata sbloccata mediante la procedura di sblocco segreto con il logo.\n\nUtente: ${vName}\n\nQualora non fosse stato lei a effettuare questa operazione, la invitiamo a intervenire immediatamente per proteggere l'accesso, avvalendosi della scheda Sicurezza del pannello di amministrazione.\n\nCordiali saluti,\nSistema di notifiche MediaGlobal` },
    { key: 'admin_test', label: 'Email di prova', description: 'L\'email che riceve quando invia una prova dalla scheda Avvisi.', template: (vName) => `Gentile Amministratore di MediaGlobal,\n\nLa presente è un'email di prova inviata dal pannello di amministrazione per verificare il corretto funzionamento del sistema di notifiche.\n\nOperatore: ${vName}\n\nSe sta leggendo questo messaggio, il sistema di avvisi automatici è attivo e operativo.\n\nCordiali saluti,\nSistema di notifiche MediaGlobal` },
  ];
  const isEnabled = (key: string) => eventConfig[key]?.enabled !== false;
  const toggleEvent = async (key: string) => {
    const next = { ...eventConfig, [key]: { enabled: !isEnabled(key) } };
    setEventConfig(next);
    if (!supabase) return;
    const { data: row } = await supabase.from('settings').select('value').eq('key', 'site_event_notifications').maybeSingle();
    const current = (row?.value ?? {}) as Record<string, unknown>;
    await supabase.from('settings').upsert({ key: 'site_event_notifications', value: { ...current, events: next, recipients: getRecipients() } as unknown as Record<string, unknown> });
    logAdminAction(`Admin ha ${isEnabled(key) ? 'disattivato' : 'attivato'} le notifiche: ${alertEvents.find(e => e.key === key)?.label ?? key}`);
  };
  const getRecipients = () => draft.split('\n').map(e => e.trim()).filter(e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));
  const save = async () => {
    const cleaned = getRecipients();
    if (cleaned.length === 0) { setMsg('Inserisci almeno un indirizzo email valido.'); return; }
    setDraft(cleaned.join('\n'));
    if (supabase) {
      await supabase.from('settings').upsert({ key: 'site_event_notifications', value: { events: eventConfig, recipients: cleaned } as unknown as Record<string, unknown> });
      await supabase.from('settings').upsert({ key: 'secret_unlock_emails', value: cleaned as unknown as Record<string, unknown> });
    }
    onSave(cleaned); setMsg('Impostazioni degli avvisi salvate con successo.'); setTimeout(() => setMsg(''), 3000);
  };
  const sendTest = async () => {
    if (!supabase) return;
    setTestSending(true);
    const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-site-event-alert`;
    try {
      const response = await fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` }, body: JSON.stringify({ eventKey: 'admin_test', eventLabel: 'Email di prova', detail: 'Email di prova inviata dalla scheda Avvisi.', visitorName }) });
      const result = await response.json().catch(() => null);
      setMsg(result?.sent > 0 ? 'Email di prova inviata con successo.' : result?.reason === 'event_disabled' ? 'Le notifiche per le email di prova sono disattivate: attivarle qui sopra.' : 'Invio non riuscito. Verificare la configurazione del servizio di posta.');
    } catch { setMsg('Invio non riuscito. Verificare la connessione.'); }
    setTestSending(false);
    setTimeout(() => setMsg(''), 4000);
  };
  return <div className="form-card admin-alerts">
    <h2><Bell size={22} /> Avvisi automatici via email</h2>
    <p>Gestisca da qui gli avvisi: scelga quali eventi devono generare una notifica, modifichi l'elenco dei destinatari e invii una email di prova per verificare il sistema. Ogni email è redatta in forma completa e professionale.</p>
    <div className="alerts-event-list">
      {alertEvents.map(ev => <div key={ev.key} className="alert-event-row">
        <div className="alert-event-info">
          <strong>{ev.label}</strong>
          <span>{ev.description}</span>
          <details><summary>Anteprima dell'email</summary><pre className="alert-preview">{ev.template(visitorName || 'Visitatore')}</pre></details>
        </div>
        <label className="alert-toggle"><input type="checkbox" checked={isEnabled(ev.key)} onChange={() => void toggleEvent(ev.key)} /><span>{isEnabled(ev.key) ? 'Attivo' : 'Disattivo'}</span></label>
      </div>)}
    </div>
    <label>Email dei destinatari (una per riga)<textarea value={draft} onChange={e => setDraft(e.target.value)} rows={5} placeholder="esempio@email.com" /></label>
    <div className="alerts-actions">
      <button className="button button-red" onClick={() => void save()}>Salva impostazioni <ArrowRight size={18} /></button>
      <button className="button button-dark" disabled={testSending} onClick={() => void sendTest()}>{testSending ? 'Invio…' : 'Invia email di prova'}</button>
    </div>
    {msg && <p className="form-success">{msg}</p>}
  </div>;
}

function PropertyEditor({ property, onSave, onCancel, saveError }: { property: Property; onSave: (prop: Property) => void; onCancel: () => void; saveError: string }) {
  const [form, setForm] = useState({ ...property, amenities: property.amenities ?? [], images: property.images ?? [] });
  const [images, setImages] = useState<string[]>(property.images ?? []);
  const [uploading, setUploading] = useState(false);
  const [imgError, setImgError] = useState('');
  const set = (key: keyof Property, value: string | number | boolean) => setForm(prev => ({ ...prev, [key]: value }));
  const toggleAmenity = (key: string) => setForm(prev => ({ ...prev, amenities: prev.amenities?.includes(key) ? prev.amenities.filter(a => a !== key) : [...(prev.amenities ?? []), key] }));

  const uploadFiles = async (files: FileList) => {
    if (!supabase || !files.length) return;
    setUploading(true); setImgError('');
    const newImages: string[] = [];
    for (const file of Array.from(files)) {
      if (file.size > 10 * 1024 * 1024) { setImgError(`${file.name} supera 10MB.`); continue; }
      const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: upErr } = await supabase.storage.from('property-images').upload(path, file);
      if (upErr) { setImgError(`Errore caricamento ${file.name}.`); continue; }
      const { data: urlData } = supabase.storage.from('property-images').getPublicUrl(path);
      newImages.push(urlData.publicUrl);
    }
    const updated = [...images, ...newImages];
    setImages(updated); setForm(prev => ({ ...prev, images: updated }));
    setUploading(false);
  };

  const removeImage = (idx: number) => {
    const updated = images.filter((_, i) => i !== idx);
    setImages(updated); setForm(prev => ({ ...prev, images: updated }));
  };

  return <div className="form-card admin-editor"><h2>{property.id ? 'Modifica immobile' : 'Nuovo immobile'}</h2>
    <label>Titolo<input value={form.title} onChange={e => set('title', e.target.value)} /></label>
    <div className="editor-grid"><label>Città<input value={form.city} onChange={e => set('city', e.target.value)} /></label>
    <label>Categoria<select value={form.category} onChange={e => set('category', e.target.value)}>{propertyCategories.map(c => <option key={c}>{c}</option>)}</select></label></div>
    <div className="editor-grid"><label>Tipo<select value={form.deal_type} onChange={e => set('deal_type', e.target.value as Property['deal_type'])}>{dealTypes.map(d => <option key={d}>{d}</option>)}</select></label>
    <label>Prezzo (€)<input type="number" value={form.price} onChange={e => set('price', Number(e.target.value))} /></label></div>
    <div className="editor-grid"><label>Tipologia immobile<select value={form.property_type ?? ''} onChange={e => set('property_type', e.target.value)}><option value="">—</option>{propertyTypes.map(t => <option key={t}>{t}</option>)}</select></label>
    <label>Piano<select value={form.floor ?? ''} onChange={e => set('floor', e.target.value)}><option value="">—</option>{floorOptions.map(f => <option key={f}>{f}</option>)}</select></label>
    <label>Stato<select value={form.condition ?? ''} onChange={e => set('condition', e.target.value)}><option value="">—</option>{conditionOptions.map(c => <option key={c}>{c}</option>)}</select></label></div>
    <div className="editor-grid"><label>m²<input type="number" value={form.sqm} onChange={e => set('sqm', Number(e.target.value))} /></label>
    <label>Locali<input type="number" value={form.rooms} onChange={e => set('rooms', Number(e.target.value))} /></label>
    <label>Bagni<input type="number" value={form.bathrooms} onChange={e => set('bathrooms', Number(e.target.value))} /></label>
    <label>Classe energia<select value={form.energy_class} onChange={e => set('energy_class', e.target.value)}>{energyClasses.map(c => <option key={c.class} value={c.class}>{c.class} — {c.label}</option>)}</select></label></div>
    <label>Descrizione<textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3} /></label>
    <label className="checkbox-label"><input type="checkbox" checked={!!form.featured} onChange={e => set('featured', e.target.checked)} /> In evidenza in home</label>
    <div className="amenity-section"><h3>Caratteristiche principali</h3><div className="amenity-grid">{baseAmenities.map(am => { const Icon = am.icon; const checked = form.amenities?.includes(am.key) ?? false; return <label key={am.key} className={`amenity-chip ${checked ? 'checked' : ''}`}><input type="checkbox" checked={checked} onChange={() => toggleAmenity(am.key)} /><Icon size={16} /> {am.label}</label>; })}</div></div>
    <div className="amenity-section"><h3>Altre opzioni</h3><div className="amenity-grid">{extraAmenities.map(am => { const Icon = am.icon; const checked = form.amenities?.includes(am.key) ?? false; return <label key={am.key} className={`amenity-chip ${checked ? 'checked' : ''}`}><input type="checkbox" checked={checked} onChange={() => toggleAmenity(am.key)} /><Icon size={16} /> {am.label}</label>; })}</div></div>
    <div className="amenity-section"><h3>Immagini</h3><p className="img-hint">Carica quante immagini vuoi. Prima salvi l'immobile, prima le immagini vengono allegate.</p><div className="image-upload-zone"><label className="upload-trigger"><ImagePlus size={20} /> {uploading ? 'Caricamento…' : 'Aggiungi immagini'}<input type="file" accept="image/*" multiple hidden onChange={e => { if (e.target.files) void uploadFiles(e.target.files); }} /></label></div>{imgError && <p className="form-error">{imgError}</p>}{images.length > 0 && <div className="image-preview-grid">{images.map((url, idx) => <div key={idx} className="image-preview-item"><img src={url} alt={'Immagine ' + (idx + 1)} /><button type="button" className="image-remove" onClick={() => removeImage(idx)}><X size={14} /></button>{idx === 0 && <span className="cover-badge">Copertina</span>}</div>)}</div>}</div>
    <div className="editor-actions">{saveError && <p className="form-error" style={{ marginRight: 'auto' }}>{saveError}</p>}<button className="button button-red" onClick={() => onSave(form)} disabled={!form.title || !form.city || !form.sqm || form.sqm <= 0}>Salva <ArrowRight size={16} /></button><button className="button button-dark" onClick={onCancel}>Annulla</button></div>
  </div>;
}

function BusinessEditor({ business, onSave, onCancel, saveError }: { business: Business; onSave: (biz: Business) => void; onCancel: () => void; saveError: string }) {
  const [form, setForm] = useState<Business>(business);
  const [images, setImages] = useState<string[]>(business.images ?? []);
  const [uploading, setUploading] = useState(false);
  const [imgError, setImgError] = useState('');
  const set = (key: keyof Business, value: string | number | boolean) => setForm(prev => ({ ...prev, [key]: value }));

  const uploadFiles = async (files: FileList) => {
    if (!supabase || !files.length) return;
    setUploading(true); setImgError('');
    const newImages: string[] = [];
    for (const file of Array.from(files)) {
      if (file.size > 10 * 1024 * 1024) { setImgError(`${file.name} supera 10MB.`); continue; }
      const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: upErr } = await supabase.storage.from('property-images').upload(path, file);
      if (upErr) { setImgError(`Errore caricamento ${file.name}.`); continue; }
      const { data: urlData } = supabase.storage.from('property-images').getPublicUrl(path);
      newImages.push(urlData.publicUrl);
    }
    const updated = [...images, ...newImages];
    setImages(updated); setForm(prev => ({ ...prev, images: updated }));
    setUploading(false);
  };

  const removeImage = (idx: number) => {
    const updated = images.filter((_, i) => i !== idx);
    setImages(updated); setForm(prev => ({ ...prev, images: updated }));
  };

  return <div className="form-card admin-editor"><h2>{business.id ? 'Modifica attività' : 'Nuova attività'}</h2>
    <label>Nome attività<input value={form.title} onChange={e => set('title', e.target.value)} /></label>
    <div className="editor-grid"><label>Città<input value={form.city} onChange={e => set('city', e.target.value)} /></label>
    <label>Settore<select value={form.sector} onChange={e => set('sector', e.target.value)}>{businessSectors.map(s => <option key={s}>{s}</option>)}</select></label></div>
    <div className="editor-grid"><label>Tipo<select value={form.deal_type} onChange={e => set('deal_type', e.target.value as Business['deal_type'])}><option>Vendita</option><option>Affitto</option></select></label>
    <label>Prezzo (€)<input type="number" value={form.price} onChange={e => set('price', Number(e.target.value))} /></label></div>
    <div className="editor-grid"><label>m² locali<input type="number" value={form.sqm} onChange={e => set('sqm', Number(e.target.value))} /></label>
    <label>Dipendenti<input type="number" value={form.employees} onChange={e => set('employees', Number(e.target.value))} /></label>
    <label>Ricavo medio mensile (€)<input type="number" value={form.revenue} onChange={e => set('revenue', Number(e.target.value))} /></label></div>
    <label>Descrizione<textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3} /></label>
    <label className="checkbox-label"><input type="checkbox" checked={!!form.featured} onChange={e => set('featured', e.target.checked)} /> In evidenza</label>
    <div className="amenity-section"><h3>Immagini</h3><p className="img-hint">Carica quante immagini vuoi. La prima sarà la copertina.</p><div className="image-upload-zone"><label className="upload-trigger"><ImagePlus size={20} /> {uploading ? 'Caricamento…' : 'Aggiungi immagini'}<input type="file" accept="image/*" multiple hidden onChange={e => { if (e.target.files) void uploadFiles(e.target.files); }} /></label></div>{imgError && <p className="form-error">{imgError}</p>}{images.length > 0 && <div className="image-preview-grid">{images.map((url, idx) => <div key={idx} className="image-preview-item"><img src={url} alt={'Immagine ' + (idx + 1)} /><button type="button" className="image-remove" onClick={() => removeImage(idx)}><X size={14} /></button>{idx === 0 && <span className="cover-badge">Copertina</span>}</div>)}</div>}</div>
    <div className="editor-actions">{saveError && <p className="form-error" style={{ marginRight: 'auto' }}>{saveError}</p>}<button className="button button-red" onClick={() => onSave(form)} disabled={!form.title || !form.city || !form.sqm || form.sqm <= 0}>Salva <ArrowRight size={16} /></button><button className="button button-dark" onClick={onCancel}>Annulla</button></div>
  </div>;
}

function NewsEditor({ article, onSave, onCancel, saveError }: { article: NewsArticle; onSave: (a: NewsArticle) => void; onCancel: () => void; saveError: string }) {
  const [form, setForm] = useState<NewsArticle>(article);
  const [uploading, setUploading] = useState(false);
  const [imgError, setImgError] = useState('');
  const set = (key: keyof NewsArticle, value: string) => setForm(prev => ({ ...prev, [key]: value }));
  const uploadCover = async (files: FileList) => {
    if (!supabase || !files.length) return;
    setUploading(true); setImgError('');
    const file = files[0];
    if (file.size > 10 * 1024 * 1024) { setImgError(`${file.name} supera 10MB.`); setUploading(false); return; }
    const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error: upErr } = await supabase.storage.from('property-images').upload(path, file);
    if (upErr) { setImgError(`Errore caricamento ${file.name}.`); setUploading(false); return; }
    const { data: urlData } = supabase.storage.from('property-images').getPublicUrl(path);
    setForm(prev => ({ ...prev, cover_url: urlData.publicUrl }));
    setUploading(false);
  };
  return <div className="form-card admin-editor"><h2>{article.id ? 'Modifica articolo' : 'Nuovo articolo'}</h2>
    <label>Titolo<input value={form.title} onChange={e => set('title', e.target.value)} /></label>
    <div className="editor-grid"><label>Autore<input value={form.author} onChange={e => set('author', e.target.value)} /></label>
    <label>Data<input type="date" value={form.published_at.slice(0, 10)} onChange={e => set('published_at', new Date(e.target.value).toISOString())} /></label></div>
    <label>Estratto<textarea value={form.excerpt} onChange={e => set('excerpt', e.target.value)} rows={2} /></label>
    <label>Corpo<textarea value={form.body} onChange={e => set('body', e.target.value)} rows={5} /></label>
    <div className="amenity-section"><h3>Copertina</h3><div className="image-upload-zone"><label className="upload-trigger"><ImagePlus size={20} /> {uploading ? 'Caricamento…' : 'Carica copertina'}<input type="file" accept="image/*" hidden onChange={e => { if (e.target.files) void uploadCover(e.target.files); }} /></label></div>{imgError && <p className="form-error">{imgError}</p>}{form.cover_url && <div className="image-preview-grid"><div className="image-preview-item"><img src={form.cover_url} alt="Copertina" /><button type="button" className="image-remove" onClick={() => setForm(prev => ({ ...prev, cover_url: null }))}><X size={14} /></button></div></div>}</div>
    <div className="editor-actions">{saveError && <p className="form-error" style={{ marginRight: 'auto' }}>{saveError}</p>}<button className="button button-red" onClick={() => onSave(form)} disabled={!form.title.trim()}>Salva <ArrowRight size={16} /></button><button className="button button-dark" onClick={onCancel}>Annulla</button></div>
  </div>;
}

function ServiceEditor({ service, onSave, onCancel, saveError }: { service: ServiceRow; onSave: (s: ServiceRow) => void; onCancel: () => void; saveError: string }) {
  const [form, setForm] = useState<ServiceRow>(service);
  const set = (key: keyof ServiceRow, value: string | number | boolean) => setForm(prev => ({ ...prev, [key]: value }));
  return <div className="form-card admin-editor"><h2>{service.id ? 'Modifica servizio' : 'Nuovo servizio'}</h2>
    <label>Titolo<input value={form.title} onChange={e => set('title', e.target.value)} /></label>
    <label>Descrizione<textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3} /></label>
    <div className="editor-grid"><label>Ordine<input type="number" value={form.sort_order} onChange={e => set('sort_order', Number(e.target.value))} /></label>
    <label className="checkbox-label"><input type="checkbox" checked={form.active} onChange={e => set('active', e.target.checked)} /> Attivo</label></div>
    <div className="editor-actions">{saveError && <p className="form-error" style={{ marginRight: 'auto' }}>{saveError}</p>}<button className="button button-red" onClick={() => onSave(form)} disabled={!form.title.trim()}>Salva <ArrowRight size={16} /></button><button className="button button-dark" onClick={onCancel}>Annulla</button></div>
  </div>;
}

function QuoteEditor({ quote, onSave, onCancel, saveError }: { quote: MarketQuote; onSave: (q: MarketQuote) => void; onCancel: () => void; saveError: string }) {
  const [form, setForm] = useState<MarketQuote>(quote);
  const set = (key: keyof MarketQuote, value: string | number) => setForm(prev => ({ ...prev, [key]: value }));
  return <div className="form-card admin-editor"><h2>{quote.id ? 'Modifica quotazione' : 'Nuova quotazione'}</h2>
    <label>Nome (es. FTSE MIB)<input value={form.name} onChange={e => set('name', e.target.value)} /></label>
    <div className="editor-grid"><label>Valore<input value={form.value} onChange={e => set('value', e.target.value)} /></label>
    <label>Variazione %<input type="number" step="0.01" value={form.change_percent} onChange={e => set('change_percent', Number(e.target.value))} /></label></div>
    <div className="editor-grid"><label>Fonte<input value={form.source} onChange={e => set('source', e.target.value)} /></label>
    <label>Data/ora<input type="datetime-local" value={form.observed_at.slice(0, 16)} onChange={e => set('observed_at', new Date(e.target.value).toISOString())} /></label></div>
    <div className="editor-actions">{saveError && <p className="form-error" style={{ marginRight: 'auto' }}>{saveError}</p>}<button className="button button-red" onClick={() => onSave(form)} disabled={!form.name.trim()}>Salva <ArrowRight size={16} /></button><button className="button button-dark" onClick={onCancel}>Annulla</button></div>
  </div>;
}

function VisitCounterManager() {
  const [count, setCount] = useState(0);
  const [addAmount, setAddAmount] = useState('100');
  const [msg, setMsg] = useState('');

  useEffect(() => { if (supabase) void supabase.from('settings').select('value').eq('key', 'visit_counter').maybeSingle().then(({ data }) => { if (data?.value != null) setCount(data.value as number); }); }, []);

  const inflate = async () => {
    if (!supabase) return;
    const amount = Math.max(0, Math.floor(Number(addAmount) || 0));
    const next = count + amount;
    await supabase.from('settings').upsert({ key: 'visit_counter', value: next as unknown as Record<string, unknown> });
    setCount(next); logAdminAction(`Admin ha aggiunto ${amount} visite al contatore`);
    setMsg(`Aggiunte ${amount} visite.`); setTimeout(() => setMsg(''), 2500);
  };
  const setTotal = async () => {
    if (!supabase) return;
    const amount = Math.max(0, Math.floor(Number(addAmount) || 0));
    await supabase.from('settings').upsert({ key: 'visit_counter', value: amount as unknown as Record<string, unknown> });
    setCount(amount); logAdminAction(`Admin ha impostato il contatore visite a ${amount}`);
    setMsg(`Contatore impostato a ${amount}.`); setTimeout(() => setMsg(''), 2500);
  };

  return <div className="form-card admin-visit-counter"><h2><Users size={22} /> Contatore visite</h2>
    <div className="visit-counter-stats"><div><strong>{count.toLocaleString('it-IT')}</strong><span>Visite totali mostrate</span></div></div>
    <p>Il contatore aumenta automaticamente di uno ogni volta che un visitatore entra nel sito. Da qui puoi aggiungere qualsiasi numero o impostare un valore fisso.</p>
    <div className="visit-counter-actions"><input type="number" value={addAmount} onChange={e => setAddAmount(e.target.value)} placeholder="Quantità" /><button className="button button-red" onClick={() => void inflate()}><Plus size={16} /> Aggiungi</button><button className="button button-dark" onClick={() => void setTotal()}>Imposta valore</button></div>
    {msg && <p className="form-success">{msg}</p>}
  </div>;
}

function Footer({ contacts, onNavigate }: { contacts: ContactInfo; onNavigate: (page: Page) => void }) { return <footer><div className="footer-main"><div className="footer-brand"><img src="/Screenshot_20261106_183830_cn_wps_moffice_eng_PDFReader1.jpg" alt="MediaGlobal" /><p>Intermediazioni immobiliari & aziendali.<br />Parma · Italia · Mondo.</p></div><div className="footer-links"><span className="eyebrow eyebrow-red">Esplora</span>{navItems.slice(1, 6).map(item => <button key={item.id} onClick={() => onNavigate(item.id)}>{item.label}</button>)}</div><div className="footer-contact"><span className="eyebrow eyebrow-red">Parliamo</span>{contacts.phones.map(phone => <a key={phone} href={`tel:${phone}`}>{phone}</a>)}{contacts.emails.map(email => <a key={email} href={`mailto:${email}`}>{email}</a>)}</div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} MediaGlobal</span><span>MediaGlobal · Parma · Italia & estero.</span></div></footer>; }

export default App;
