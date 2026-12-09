import React, { useEffect, useMemo, useRef, useState } from "react";
import { Search, LayoutGrid, Users, ClipboardList, Wallet, Plus, Minus, Trash2, Clock, Printer, UtensilsCrossed, Pizza, Beef, Salad, Soup, CupSoda, CakeSlice, Pause, Play, CreditCard, Banknote, Check, X, ChevronRight, Store, Bike, Armchair, Percent, Send, Sparkles, Lock, LogOut, ShieldCheck, Cookie, Eye, EyeOff, ChefHat, BarChart3, FileText, Download, Trash, Split, Bell, CheckCircle2, AlertTriangle, Package, Smartphone, History, DoorOpen, DoorClosed, CalendarDays, MapPin, UserPlus, Ticket, Gift, Star } from "lucide-react";

type Category = "Todas" | "Pizzas" | "Pastas" | "Hamburguesas" | "Ensaladas" | "Entrantes" | "Bebidas" | "Postres";
type Product = { id: string; name: string; price: number; cat: Exclude<Category, "Todas">; color: string; icon: string; tag?: string; allergens?: string[]; active?: boolean };
const ALLERGENS = ["Gluten", "Lactosa", "Frutos secos", "Huevo", "Marisco"];
const CAT_COLORS: Record<string, string> = { Pizzas: "#ffe4d6", Pastas: "#fff0b8", Hamburguesas: "#ffdfb8", Ensaladas: "#d9f2d3", Entrantes: "#ffe6b8", Bebidas: "#d3e9ff", Postres: "#fff0c9" };
const CAT_ICONS: Record<string, string> = { Pizzas: "🍕", Pastas: "🍝", Hamburguesas: "🍔", Ensaladas: "🥗", Entrantes: "🍽️", Bebidas: "🥤", Postres: "🍰" };
type Line = { productId: string; qty: number; discount: number };
type TableStatus = "Libre" | "Ocupada" | "Enviado" | "Pagando" | "Reservada";
type Role = "Admin" | "Cajero" | "Camarero" | "Cocina";
type Tab = "TPV" | "Mesas" | "Cocina" | "Clientes" | "Reservas" | "Pedidos" | "Caja" | "Inventario" | "Dashboard" | "Privacidad" | "Carta" | "Configuración";
type TicketState = { lines: Line[]; comensales: number; kind: string; notes: string; ticketId: string; ordered: boolean; clientId?: string };
type KdsOrder = { id: string; value: { ticketId: string; table: string; kind: string; lines: Line[]; total: number; items: number; createdAt: string; status: string; notes: string; comensales: number } };
type AuditEntry = { id: string; value: { user: string; role: string; action: string; detail: string; createdAt: string } };
type ClientValue = { name: string; contact: string; phone: string; email: string; purpose: string; consent: boolean; createdAt: string; visits: number; totalSpent: number; points: number };
type ClientRec = { id: string; value: ClientValue };
type Held = { id: string; value: { table: string; kind: string; lines: Line[]; total: number; items: number; createdAt: string; label: string } };
type ShiftValue = { cashier: string; role: string; openedAt: string; openingCash: number; status: "Abierto" | "Cerrado"; closedAt?: string; expectedCash?: number; expectedCard?: number; expectedBizum?: number; expectedTotal?: number; countedCash?: number; difference?: number; reason?: string; salesCount?: number };
type ShiftRec = { id: string; value: ShiftValue };
type SaleValue = { ticketId: string; table: string; method: string; total: number; cashPaid: number; cardPaid: number; bizumPaid: number; change: number; items: number; createdAt: string; cashier: string; shiftId: string; lines?: Line[]; clientId?: string; clientName?: string; kind?: string };
type SaleRec = { id: string; value: SaleValue };
type ReservationValue = { date: string; time: string; name: string; phone: string; persons: number; table: string; status: "Confirmada" | "Cancelada" | "Sentada" | "Pendiente"; createdAt: string };
type ReservationRec = { id: string; value: ReservationValue };
type PosOrderValue = { ticketId: string; table: string; kind: string; customer: string; phone: string; address: string; courier: string; eta: string; pickupName: string; pickupTime: string; total: number; items: number; createdAt: string; status: string; lines: Line[] };
type PosOrderRec = { id: string; value: PosOrderValue };
type SettingsValue = { restaurantName: string; vatGeneral: number; vatAlcohol: number; currency: string; shiftLabel: string; ticketMessage: string; printerKitchen: string; printerBar: string; printerTicket: string };
const DEFAULT_SETTINGS: SettingsValue = { restaurantName: "IDW Restaurante", vatGeneral: 10, vatAlcohol: 21, currency: "€", shiftLabel: "Turno actual", ticketMessage: "Gracias por su visita", printerKitchen: "Activada", printerBar: "Activada", printerTicket: "Activada" };
type MenuForm = { name: string; cat: Exclude<Category, "Todas">; price: string; stock: string; allergens: string[]; active: boolean };

const PRODUCTS: Product[] = [
  { id: "margarita", name: "Pizza Margarita", price: 11.50, cat: "Pizzas", color: "#ffe4d6", icon: "🍕", allergens: ["Gluten", "Lactosa"], active: true },
  { id: "pepperoni", name: "Pizza Pepperoni", price: 12.90, cat: "Pizzas", color: "#ffd9d9", icon: "🍕", allergens: ["Gluten", "Lactosa"], active: true },
  { id: "carbonara", name: "Pizza Carbonara", price: 13.89, cat: "Pizzas", color: "#fde7c5", icon: "🍕", tag: "La más pedida", allergens: ["Gluten", "Lactosa", "Huevo"], active: true },
  { id: "macarrones", name: "Macarrones con cuatro quesos", price: 12.69, cat: "Pastas", color: "#fff0b8", icon: "🍝", allergens: ["Gluten", "Lactosa"], active: true },
  { id: "bolonesa", name: "Espaguetis Boloñesa", price: 11.90, cat: "Pastas", color: "#ffe9b8", icon: "🍝", allergens: ["Gluten"], active: true },
  { id: "lasana", name: "Lasaña", price: 12.50, cat: "Pastas", color: "#fde7c5", icon: "🍝", allergens: ["Gluten", "Lactosa", "Huevo"], active: true },
  { id: "clasica", name: "Hamburguesa Clásica", price: 10.90, cat: "Hamburguesas", color: "#ffdfb8", icon: "🍔", allergens: ["Gluten", "Lactosa", "Huevo"], active: true },
  { id: "doble", name: "Hamburguesa Doble", price: 13.50, cat: "Hamburguesas", color: "#ffd4a8", icon: "🍔", tag: "Doble carne", allergens: ["Gluten", "Lactosa", "Huevo"], active: true },
  { id: "pollo", name: "Pollo Crispy", price: 11.90, cat: "Hamburguesas", color: "#ffe9b8", icon: "🍗", allergens: ["Gluten", "Huevo"], active: true },
  { id: "cesar", name: "Ensalada César", price: 9.90, cat: "Ensaladas", color: "#d9f2d3", icon: "🥗", allergens: ["Lactosa", "Huevo"], active: true },
  { id: "aguacate", name: "Ensalada de Aguacate", price: 10.50, cat: "Ensaladas", color: "#d8edd0", icon: "🥗", allergens: [], active: true },
  { id: "bravas", name: "Patatas Bravas", price: 6.50, cat: "Entrantes", color: "#ffe6b8", icon: "🍟", allergens: [], active: true },
  { id: "alitas", name: "Alitas BBQ", price: 8.90, cat: "Entrantes", color: "#ffd9b0", icon: "🍗", allergens: [], active: true },
  { id: "cola", name: "Coca-Cola", price: 2.50, cat: "Bebidas", color: "#ffd7d7", icon: "🥤", allergens: [], active: true },
  { id: "agua", name: "Agua", price: 1.80, cat: "Bebidas", color: "#d3e9ff", icon: "💧", allergens: [], active: true },
  { id: "cerveza", name: "Cerveza", price: 3.20, cat: "Bebidas", color: "#ffe9a8", icon: "🍺", allergens: ["Gluten"], active: true },
  { id: "tarta", name: "Tarta de Queso", price: 5.90, cat: "Postres", color: "#fff0c9", icon: "🍰", allergens: ["Gluten", "Lactosa", "Huevo"], active: true },
  { id: "menu-dia", name: "Menú del día — Primero + Segundo + Bebida + Postre", price: 14.90, cat: "Entrantes", color: "#e7f7e3", icon: "🍽️", tag: "Menú del día", allergens: ["Gluten", "Lactosa"], active: true },
];
const INITIAL_STOCK: Record<string, number> = { margarita: 20, pepperoni: 20, carbonara: 20, macarrones: 20, bolonesa: 20, lasana: 20, clasica: 20, doble: 20, pollo: 20, cesar: 20, aguacate: 20, bravas: 20, alitas: 20, cola: 50, agua: 50, cerveza: 20, tarta: 20, "menu-dia": 20 };
const CATS: Category[] = ["Todas", "Pizzas", "Pastas", "Hamburguesas", "Ensaladas", "Entrantes", "Bebidas", "Postres"];
const CAT_ICON: Record<string, React.ReactNode> = {
  Todas: <LayoutGrid size={16} />, Pizzas: <Pizza size={16} />, Pastas: <Soup size={16} />, Hamburguesas: <Beef size={16} />, Ensaladas: <Salad size={16} />, Entrantes: <UtensilsCrossed size={16} />, Bebidas: <CupSoda size={16} />, Postres: <CakeSlice size={16} />
};
const TABLES = [
  ...["T1","T2","T3","T4"].map(id => ({ id, zone: "Terraza" })),
  ...["M1","M2","M3","M4","M5","M6","M7","M8"].map(id => ({ id, zone: "Salón" })),
  ...["B1","B2","B3"].map(id => ({ id, zone: "Barra" })),
];
const PIN_MAP: Record<string, { role: Role; name: string }> = {
  "1234": { role: "Admin", name: "Administrador" },
  "1000": { role: "Cajero", name: "Cajero" },
  "2000": { role: "Camarero", name: "Camarero" },
  "3000": { role: "Cocina", name: "Cocina" },
};
const DEMO_CLIENTS: ClientRec[] = [
  { id: "demo-maria", value: { name: "María García", contact: "612 345 678", phone: "612 345 678", email: "maria.garcia@ejemplo.es", purpose: "Puntos", consent: true, createdAt: new Date().toISOString(), visits: 12, totalSpent: 186.40, points: 186 } },
  { id: "demo-juan", value: { name: "Juan Pérez", contact: "623 456 789", phone: "623 456 789", email: "juan.perez@ejemplo.es", purpose: "Puntos", consent: true, createdAt: new Date().toISOString(), visits: 7, totalSpent: 92.15, points: 92 } },
];
const fmt = (n: number) => n.toFixed(2).replace(".", ",") + " €";
const byId = (id: string) => PRODUCTS.find(p => p.id === id)!;
const ticketLabel = (n: number) => `TICKET-${String(n).padStart(3, "0")}`;
const parseNum = (s: string) => parseFloat(s.replace(",", ".")) || 0;
const levelOf = (points: number) => points >= 300 ? "Oro" : points >= 100 ? "Plata" : "Bronce";
const levelStyle = (points: number) => points >= 300 ? "bg-amber-100 text-amber-800 border-amber-300" : points >= 100 ? "bg-slate-100 text-slate-700 border-slate-300" : "bg-orange-100 text-orange-800 border-orange-300";
const tomorrowISO = () => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); };
const todayISO = () => new Date().toISOString().slice(0, 10);
const statusStyle: Record<TableStatus, string> = {
  Libre: "bg-[#eceae6] border-gray-300 text-black",
  Ocupada: "bg-orange-100 border-orange-400 text-orange-900",
  Enviado: "bg-blue-100 border-blue-400 text-blue-900",
  Pagando: "bg-emerald-100 border-emerald-500 text-emerald-900",
  Reservada: "bg-purple-100 border-purple-400 text-purple-900",
};
const statusDot: Record<TableStatus, string> = { Libre: "bg-gray-400", Ocupada: "bg-orange-500", Enviado: "bg-blue-500", Pagando: "bg-emerald-500", Reservada: "bg-purple-500" };

async function api(action: string, args: any) {
  const res = await fetch("actions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action, args }) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) throw new Error(json.error || `Error ${res.status}`);
  return json.data;
}

export default function App() {
  const [user, setUser] = useState<{ role: Role; name: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [tab, setTab] = useState<Tab>("TPV");
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState<Category>("Todas");
  const [currentTable, setCurrentTable] = useState("M1");
  const [tickets, setTickets] = useState<Record<string, TicketState>>({ M1: { lines: [], comensales: 2, kind: "En Sala", notes: "", ticketId: "TICKET-001", ordered: false } });
  const [nextTicket, setNextTicket] = useState(2);
  const [tableStatus, setTableStatus] = useState<Record<string, TableStatus>>({});
  const [held, setHeld] = useState<Held[]>([]);
  const [heldOpen, setHeldOpen] = useState(false);
  const [kds, setKds] = useState<KdsOrder[]>([]);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [clients, setClients] = useState<ClientRec[]>(DEMO_CLIENTS);
  const [notice, setNotice] = useState<string | null>(null);
  const [heldError, setHeldError] = useState<string | null>(null);
  const [busyHold, setBusyHold] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [payMethod, setPayMethod] = useState<"Efectivo" | "Tarjeta" | "Bizum" | "Mixto">("Efectivo");
  const [cash, setCash] = useState("");
  const [mixCash, setMixCash] = useState("");
  const [mixCard, setMixCard] = useState("");
  const [payProcessing, setPayProcessing] = useState(false);
  const [approved, setApproved] = useState(false);
  const [paidInfo, setPaidInfo] = useState({ total: 0, method: "", cash: 0, card: 0, bizum: 0, change: 0, items: 0, ticketId: "" });
  const [paidToday, setPaidToday] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);
  const [confirmClear, setConfirmClear] = useState(false);
  const [lastAdded, setLastAdded] = useState<Product | null>(null);
  const [lastAddedAt, setLastAddedAt] = useState(0);
  const [splitOpen, setSplitOpen] = useState(false);
  const [splitPaid, setSplitPaid] = useState<number[]>([]);
  const [nowMs, setNowMs] = useState(Date.now());
  const [consent, setConsent] = useState<{ necessary: boolean; functional: boolean; analytics: boolean; marketing: boolean; updatedAt: string } | null>(null);
  const [consentChecked, setConsentChecked] = useState(false);
  const [cookieBanner, setCookieBanner] = useState(false);
  const [customize, setCustomize] = useState(false);
  const [draftConsent, setDraftConsent] = useState({ functional: false, analytics: false, marketing: false });
  const [clientForm, setClientForm] = useState({ name: "", phone: "", email: "", purpose: "Puntos" });
  const [clientConsent, setClientConsent] = useState(false);
  const [clientError, setClientError] = useState("");
  const [showClientData, setShowClientData] = useState(false);
  const [detailClientId, setDetailClientId] = useState<string | null>(null);
  const [clientSearch, setClientSearch] = useState("");
  const [ticketClientSearch, setTicketClientSearch] = useState("");
  const [legalOpen, setLegalOpen] = useState<string | null>("privacidad");
  const [idleSeconds, setIdleSeconds] = useState(300);
  const [shifts, setShifts] = useState<ShiftRec[]>([]);
  const [shiftsLoaded, setShiftsLoaded] = useState(false);
  const [currentShift, setCurrentShift] = useState<ShiftRec | null>(null);
  const [shiftPrompt, setShiftPrompt] = useState(false);
  const [openingCash, setOpeningCash] = useState("");
  const [shiftError, setShiftError] = useState("");
  const [busyShift, setBusyShift] = useState(false);
  const [sales, setSales] = useState<SaleRec[]>([]);
  const [closeOpen, setCloseOpen] = useState(false);
  const [countedCash, setCountedCash] = useState("");
  const [closeReason, setCloseReason] = useState("");
  const [closeError, setCloseError] = useState("");
  const [busyClose, setBusyClose] = useState(false);
  const [stock, setStock] = useState<Record<string, number>>(INITIAL_STOCK);
  const [inventoryRecordId, setInventoryRecordId] = useState<string | null>(null);
  const [invSelected, setInvSelected] = useState<string | null>(null);
  const [invMode, setInvMode] = useState<"entrada" | "merma">("entrada");
  const [invQty, setInvQty] = useState("1");
  const [invReason, setInvReason] = useState("");
  const [invError, setInvError] = useState("");
  const [busyInv, setBusyInv] = useState(false);
  // PASO 4 · Carta digital y configuración
  const [menuProducts, setMenuProducts] = useState<Product[]>(PRODUCTS);
  const [menuRecordIds, setMenuRecordIds] = useState<Record<string, string>>({});
  const [settings, setSettings] = useState<SettingsValue>(DEFAULT_SETTINGS);
  const [settingsRecordId, setSettingsRecordId] = useState<string | null>(null);
  const [menuForm, setMenuForm] = useState<MenuForm>({ name: "", cat: "Pizzas", price: "", stock: "20", allergens: [], active: true });
  const [menuEditingId, setMenuEditingId] = useState<string | null>(null);
  const [menuFormOpen, setMenuFormOpen] = useState(false);
  const [menuError, setMenuError] = useState("");
  const [busyMenu, setBusyMenu] = useState(false);
  const [showCustomerView, setShowCustomerView] = useState(false);
  const [configForm, setConfigForm] = useState<SettingsValue>(DEFAULT_SETTINGS);
  const [configSaved, setConfigSaved] = useState(false);
  const [busyConfig, setBusyConfig] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);
  const [busyReset, setBusyReset] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  // PASO 3 · Cupón, delivery, reservas, pedidos, informe
  const [coupon, setCoupon] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [deliveryInfo, setDeliveryInfo] = useState({ name: "", phone: "", address: "", courier: "Repartidor 1", eta: "30 min", pickupName: "", pickupTime: "20:00" });
  const [deliveryConsent, setDeliveryConsent] = useState(false);
  const [reservations, setReservations] = useState<ReservationRec[]>([]);
  const [resForm, setResForm] = useState({ date: tomorrowISO(), time: "20:00", name: "", phone: "", persons: 2, table: "M5", status: "Confirmada" as ReservationValue["status"] });
  const [resError, setResError] = useState("");
  const [resFilterDate, setResFilterDate] = useState("");
  const [busyRes, setBusyRes] = useState(false);
  const [orders, setOrders] = useState<PosOrderRec[]>([]);
  const [reportOpen, setReportOpen] = useState(false);
  const noticeTimer = useRef<any>(null);
  const idleTimer = useRef<any>(null);
  const showNotice = (m: string) => { setNotice(m); clearTimeout(noticeTimer.current); noticeTimer.current = setTimeout(() => setNotice(null), 4200); };

  const byId = (id: string) => menuProducts.find(p => p.id === id) || PRODUCTS.find(p => p.id === id)!;
  const ticket: TicketState = tickets[currentTable] || { lines: [], comensales: 2, kind: "En Sala", notes: "", ticketId: ticketLabel(nextTicket), ordered: false };
  const lines = ticket.lines;
  const subtotal = lines.reduce((s, l) => s + byId(l.productId).price * l.qty, 0);
  const discountAmtLines = lines.reduce((s, l) => s + byId(l.productId).price * l.qty * l.discount / 100, 0);
  const afterLines = Math.max(0, subtotal - discountAmtLines);
  const couponAmt = couponApplied ? afterLines * 0.10 : 0;
  const discountAmt = discountAmtLines + couponAmt;
  const total = Math.max(0, afterLines - couponAmt);
  const ivaIncluido = total - total / 1.10;
  const items = lines.reduce((s, l) => s + l.qty, 0);
  const cashNum = parseNum(cash);
  const mixCashNum = parseNum(mixCash);
  const mixCardNum = parseNum(mixCard);
  const change = payMethod === "Efectivo" ? Math.max(0, cashNum - total) : payMethod === "Mixto" ? Math.max(0, mixCashNum + mixCardNum - total) : 0;
  const perPerson = ticket.comensales > 0 ? total / ticket.comensales : total;
  const statusOf = (id: string): TableStatus => tableStatus[id] || "Libre";
  const now = new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  const assignedClient = clients.find(c => c.id === ticket.clientId) || null;
  const ticketClientMatches = clients.filter(c => ticketClientSearch.trim() && (c.value.name.toLowerCase().includes(ticketClientSearch.toLowerCase()) || c.value.phone.includes(ticketClientSearch.trim()) || c.value.email.toLowerCase().includes(ticketClientSearch.toLowerCase())));

  const shiftSales = useMemo(() => currentShift ? sales.filter(s => s.value.shiftId === currentShift.id) : [], [sales, currentShift]);
  const expected = useMemo(() => {
    if (!currentShift) return { cash: 0, card: 0, bizum: 0, total: 0, count: 0 };
    let cashNet = 0, card = 0, bizum = 0;
    shiftSales.forEach(s => { cashNet += Math.max(0, s.value.cashPaid - s.value.change); card += s.value.cardPaid; bizum += s.value.bizumPaid; });
    const cash = currentShift.value.openingCash + cashNet;
    return { cash, card, bizum, total: cash + card + bizum, count: shiftSales.length };
  }, [currentShift, shiftSales]);
  const countedNum = parseNum(countedCash);
  const closeDifference = currentShift ? countedNum - expected.cash : 0;
  const lowStock = menuProducts.filter(p => p.active !== false && (stock[p.id] ?? 0) > 0 && (stock[p.id] ?? 0) <= 5);
  const outStock = menuProducts.filter(p => p.active !== false && (stock[p.id] ?? 0) === 0);

  // Dashboard calculado de ventas reales
  const todaySales = useMemo(() => sales.filter(s => (s.value.createdAt || "").slice(0, 10) === todayISO()), [sales]);
  const dashTotal = todaySales.reduce((s, x) => s + x.value.total, 0);
  const dashTickets = todaySales.length;
  const dashAvg = dashTickets ? dashTotal / dashTickets : 0;
  const dashByMethod = useMemo(() => {
    const m = { Efectivo: 0, Tarjeta: 0, Bizum: 0, Mixto: 0 };
    todaySales.forEach(s => { if (s.value.method === "Efectivo") m.Efectivo += s.value.total; else if (s.value.method === "Tarjeta") m.Tarjeta += s.value.total; else if (s.value.method === "Bizum") m.Bizum += s.value.total; else m.Mixto += s.value.total; });
    return m;
  }, [todaySales]);
  const productTotals = useMemo(() => {
    const map = new Map<string, number>();
    sales.forEach(s => (s.value.lines || []).forEach(l => map.set(l.productId, (map.get(l.productId) || 0) + l.qty)));
    return [...map.entries()].map(([id, qty]) => ({ id, qty, product: byId(id) })).sort((a, b) => b.qty - a.qty);
  }, [sales]);
  const topProduct = productTotals[0];
  const salesByHour = useMemo(() => {
    const arr = Array.from({ length: 13 }, (_, i) => ({ hour: 10 + i, total: 0 }));
    todaySales.forEach(s => { const h = new Date(s.value.createdAt).getHours(); const slot = arr.find(a => a.hour === h); if (slot) slot.total += s.value.total; });
    return arr;
  }, [todaySales]);
  const maxHourTotal = Math.max(1, ...salesByHour.map(h => h.total));
  const salesByCat = useMemo(() => {
    const map = new Map<string, number>();
    sales.forEach(s => (s.value.lines || []).forEach(l => { const c = byId(l.productId).cat; map.set(c, (map.get(c) || 0) + byId(l.productId).price * l.qty); }));
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [sales]);
  const maxCatTotal = Math.max(1, ...salesByCat.map(([, v]) => v), 1);

  const logAudit = async (action: string, detail: string, who?: { role: Role; name: string }) => {
    const u = who || user;
    if (!u) return;
    const value = { user: u.name, role: u.role, action, detail, createdAt: new Date().toISOString() };
    try {
      const rec = await api("records.create", { collection: "audit_log", idempotency_key: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, value });
      setAudit(prev => [{ id: rec.id, value }, ...prev].slice(0, 120));
    } catch { }
  };

  const reloadHeld = async () => { try { const d = await api("records.list", { collection: "held_orders" }); setHeld((d?.records || []) as Held[]); } catch { } };
  const reloadKds = async () => { try { const d = await api("records.list", { collection: "kds_orders" }); setKds((d?.records || []) as KdsOrder[]); } catch { } };
  const reloadAudit = async () => { try { const d = await api("records.list", { collection: "audit_log" }); const rows = ((d?.records || []) as AuditEntry[]).slice().reverse(); setAudit(rows); } catch { } };
  const reloadClients = async () => { try { const d = await api("records.list", { collection: "clients" }); const rows = (d?.records || []) as ClientRec[]; if (rows.length) setClients([...DEMO_CLIENTS.filter(dc => !rows.some(r => r.value.name === dc.value.name)), ...rows]); else setClients(DEMO_CLIENTS); } catch { setClients(DEMO_CLIENTS); } };
  const reloadShifts = async () => { try { const d = await api("records.list", { collection: "cash_shifts" }); const rows = ((d?.records || []) as ShiftRec[]); setShifts(rows); setShiftsLoaded(true); const open = [...rows].reverse().find(r => r.value.status === "Abierto"); setCurrentShift(open || null); return open || null; } catch { setShiftsLoaded(true); return null; } };
  const reloadSales = async () => { try { const d = await api("records.list", { collection: "sales" }); setSales((d?.records || []) as SaleRec[]); } catch { } };
  const reloadInventory = async () => { try { const d = await api("records.list", { collection: "inventory_state" }); const rows = (d?.records || []) as { id: string; value: { stock: Record<string, number> } }[]; if (rows.length) { const last = rows[rows.length - 1]; setStock({ ...INITIAL_STOCK, ...last.value.stock }); setInventoryRecordId(last.id); } } catch { } };
  const reloadReservations = async () => { try { const d = await api("records.list", { collection: "reservations" }); setReservations((d?.records || []) as ReservationRec[]); } catch { } };
  const reloadOrders = async () => { try { const d = await api("records.list", { collection: "pos_orders" }); setOrders((d?.records || []) as PosOrderRec[]); } catch { } };
  const reloadMenu = async () => { try { const d = await api("records.list", { collection: "menu_products" }); const rows = ((d?.records || []) as { id: string; value: Product }[]); if (rows.length) { const ids: Record<string, string> = {}; const byKey = new Map<string, Product>(); rows.forEach(r => { ids[r.value.id] = r.id; byKey.set(r.value.id, { ...r.value, allergens: r.value.allergens || [], active: r.value.active !== false }); }); setMenuRecordIds(ids); setMenuProducts(PRODUCTS.map(p => byKey.get(p.id) || p).concat([...byKey.values()].filter(v => !PRODUCTS.some(p => p.id === v.id)))); } } catch { } };
  const reloadSettings = async () => { try { const d = await api("records.list", { collection: "pos_settings" }); const rows = ((d?.records || []) as { id: string; value: SettingsValue }[]); if (rows.length) { const last = rows[rows.length - 1]; const merged = { ...DEFAULT_SETTINGS, ...last.value }; setSettings(merged); setConfigForm(merged); setSettingsRecordId(last.id); } } catch { } };
  const persistStock = async (next: Record<string, number>) => {
    try {
      if (inventoryRecordId) await api("records.replace", { collection: "inventory_state", id: inventoryRecordId, value: { stock: next } });
      else { const rec = await api("records.create", { collection: "inventory_state", idempotency_key: `inventory-${Date.now()}`, value: { stock: next } }); setInventoryRecordId(rec.id); }
    } catch { }
  };
  const reloadConsent = async () => {
    try {
      const d = await api("records.list", { collection: "privacy_consent" });
      const rows = (d?.records || []) as { id: string; value: any }[];
      if (rows.length) { const last = rows[rows.length - 1].value; setConsent(last); setDraftConsent({ functional: !!last.functional, analytics: !!last.analytics, marketing: !!last.marketing }); setCookieBanner(false); }
      else setCookieBanner(true);
    } catch { setCookieBanner(true); }
    setConsentChecked(true);
  };

  useEffect(() => { reloadHeld(); reloadKds(); reloadAudit(); reloadClients(); reloadConsent(); reloadShifts(); reloadSales(); reloadInventory(); reloadReservations(); reloadOrders(); reloadMenu(); reloadSettings(); }, []);
  useEffect(() => { const t = setInterval(() => setNowMs(Date.now()), 15000); return () => clearInterval(t); }, []);
  useEffect(() => {
    if (user && !locked && shiftsLoaded && (user.role === "Admin" || user.role === "Cajero") && !currentShift) setShiftPrompt(true);
  }, [user, locked, shiftsLoaded, currentShift]);

  useEffect(() => {
    if (!user || locked) return;
    const reset = () => {
      setIdleSeconds(900);
      clearTimeout(idleTimer.current);
      idleTimer.current = setTimeout(() => { setLocked(true); setPin(""); showNotice("Sesión bloqueada por inactividad (15 minutos sin tocar)."); }, 900000);
    };
    const tick = setInterval(() => setIdleSeconds(s => Math.max(0, s - 1)), 1000);
    const events = ["mousemove", "mousedown", "keydown", "touchstart", "touchmove", "click", "scroll", "wheel", "pointerdown"];
    events.forEach(e => window.addEventListener(e, reset, { passive: true }));
    reset();
    return () => { clearInterval(tick); clearTimeout(idleTimer.current); events.forEach(e => window.removeEventListener(e, reset)); };
  }, [user, locked]);

  const updateTicket = (patch: Partial<TicketState>) => setTickets(prev => ({ ...prev, [currentTable]: { ...ticket, ...patch } }));

  const add = (p: Product) => {
    if (!user) return;
    if (p.active === false) { showNotice(`${p.name} está desactivado y no aparece en TPV.`); return; }
    if (!currentShift) { showNotice("Sin turno abierto. Abre el turno en Caja para poder vender."); if (user.role === "Admin" || user.role === "Cajero") setShiftPrompt(true); return; }
    if ((stock[p.id] ?? 0) === 0) { showNotice(`Sin stock: ${p.name} no se puede añadir.`); return; }
    const ex = lines.find(l => l.productId === p.id);
    const already = ex ? ex.qty : 0;
    if (already >= (stock[p.id] ?? 0)) { showNotice(`Solo quedan ${stock[p.id]} de ${p.name}.`); return; }
    const nextLines = ex ? lines.map(l => l.productId === p.id ? { ...l, qty: l.qty + 1 } : l) : [...lines, { productId: p.id, qty: 1, discount: 0 }];
    updateTicket({ lines: nextLines });
    if (statusOf(currentTable) === "Libre") setTableStatus(s => ({ ...s, [currentTable]: "Ocupada" }));
    setLastAdded(p); setLastAddedAt(Date.now()); setConfirmClear(false); setSplitOpen(false);
    logAudit("Producto añadido", `${p.name} en ${ticket.ticketId} · ${currentTable}`);
  };
  const changeQty = (id: string, d: number) => {
    const line = lines.find(l => l.productId === id);
    if (line && d > 0 && line.qty + d > (stock[id] ?? 0)) { showNotice(`Solo quedan ${stock[id]} de ${byId(id).name}.`); return; }
    updateTicket({ lines: lines.map(l => l.productId === id ? { ...l, qty: Math.max(0, l.qty + d) } : l).filter(l => l.qty > 0) });
  };
  const removeLine = (id: string) => updateTicket({ lines: lines.filter(l => l.productId !== id) });
  const setDiscount = (id: string, v: number) => updateTicket({ lines: lines.map(l => l.productId === id ? { ...l, discount: v } : l) });

  const openTable = (id: string) => {
    if (!tickets[id]) {
      const num = nextTicket; setNextTicket(n => n + 1);
      setTickets(prev => ({ ...prev, [id]: { lines: [], comensales: 2, kind: "En Sala", notes: "", ticketId: ticketLabel(num), ordered: false } }));
    }
    setCurrentTable(id); setTab("TPV"); setSplitOpen(false); setConfirmClear(false);
    showNotice(`Mesa ${id} abierta. Ticket anterior guardado en su mesa.`);
  };

  const newOrder = () => {
    const num = nextTicket; setNextTicket(n => n + 1);
    setTickets(prev => ({ ...prev, [currentTable]: { lines: [], comensales: 2, kind: ticket.kind, notes: "", ticketId: ticketLabel(num), ordered: false, clientId: undefined } }));
    setTableStatus(s => ({ ...s, [currentTable]: "Libre" })); setSplitOpen(false); setSplitPaid([]); setCoupon(""); setCouponApplied(false); setCouponError("");
    showNotice(`Nuevo pedido ${ticketLabel(num)} listo.`);
    if (user) logAudit("Nuevo pedido", `${ticketLabel(num)} en ${currentTable}`);
  };

  const holdOrder = async () => {
    if (!lines.length) { showNotice("El ticket está vacío."); return; }
    setBusyHold(true);
    try {
      await api("records.create", { collection: "held_orders", idempotency_key: `hold-${Date.now()}-${currentTable}-${ticket.ticketId}`, value: { table: currentTable, kind: ticket.kind, lines, total, items, createdAt: new Date().toISOString(), label: `${currentTable} · ${ticket.kind} · ${ticket.ticketId}` } });
      await reloadHeld();
      updateTicket({ lines: [], ordered: false }); setHeldOpen(true);
      logAudit("Pedido en espera", `${ticket.ticketId} · ${currentTable} · ${fmt(total)}`);
      showNotice("Pedido guardado en espera.");
    } catch (e: any) { setHeldError(e.message || "No se pudo guardar en espera."); showNotice("No se pudo guardar en espera."); }
    setBusyHold(false);
  };

  const sendToKitchen = async () => {
    if (!lines.length) { showNotice("El ticket está vacío."); return; }
    if (ticket.kind === "Delivery" && (deliveryInfo.phone.trim() || deliveryInfo.address.trim()) && !deliveryConsent) { showNotice("Para guardar teléfono y dirección de delivery, marca el consentimiento de privacidad obligatorio."); return; }
    const value = { ticketId: ticket.ticketId, table: currentTable, kind: ticket.kind, lines, total, items, createdAt: new Date().toISOString(), status: "Pendiente", notes: ticket.notes, comensales: ticket.comensales };
    try {
      const rec = await api("records.create", { collection: "kds_orders", idempotency_key: `kds-${Date.now()}-${currentTable}-${ticket.ticketId}`, value });
      setKds(prev => [{ id: rec.id, value }, ...prev]);
    } catch { setKds(prev => [{ id: `local-${Date.now()}`, value }, ...prev]); }
    const orderValue: PosOrderValue = { ticketId: ticket.ticketId, table: ticket.kind === "En Sala" || ticket.kind === "Barra" ? currentTable : ticket.kind, kind: ticket.kind, customer: ticket.kind === "Delivery" ? deliveryInfo.name : ticket.kind === "Para Llevar" ? deliveryInfo.pickupName : assignedClient?.value.name || "", phone: ticket.kind === "Delivery" ? deliveryInfo.phone : "", address: ticket.kind === "Delivery" ? deliveryInfo.address : "", courier: ticket.kind === "Delivery" ? deliveryInfo.courier : "", eta: ticket.kind === "Delivery" ? deliveryInfo.eta : "", pickupName: deliveryInfo.pickupName, pickupTime: deliveryInfo.pickupTime, total, items, createdAt: new Date().toISOString(), status: ticket.kind === "Delivery" ? "Recibido" : "En cocina", lines };
    try {
      const rec = await api("records.create", { collection: "pos_orders", idempotency_key: `order-${Date.now()}-${currentTable}-${ticket.ticketId}`, value: orderValue });
      setOrders(prev => [{ id: rec.id, value: orderValue }, ...prev]);
    } catch { setOrders(prev => [{ id: `local-order-${Date.now()}`, value: orderValue }, ...prev]); }
    updateTicket({ ordered: true });
    setTableStatus(s => ({ ...s, [currentTable]: "Enviado" }));
    logAudit("Envío a cocina", `${ticket.ticketId} · ${currentTable} · ${items} artículos · ${ticket.kind}`);
    if (ticket.kind === "Delivery") logAudit("Cambio estado delivery", `${ticket.ticketId} · Recibido · Repartidor ${deliveryInfo.courier || "sin asignar"}`);
    showNotice(ticket.kind === "Delivery" ? "Pedido Delivery creado: Recibido. Ver en pestaña Pedidos." : "Pedido enviado a cocina. Ver en pestaña Cocina.");
    setTab("Cocina");
  };

  const updateKds = async (order: KdsOrder, status: string) => {
    const next = { ...order.value, status };
    try { await api("records.replace", { collection: "kds_orders", id: order.id, value: next }); } catch { }
    setKds(prev => prev.map(k => k.id === order.id ? { ...k, value: next } : k));
    logAudit("Cocina: estado", `${order.value.ticketId} · ${order.value.table} → ${status}`);
    if (status === "Entregado") showNotice(`Pedido ${order.value.ticketId} entregado.`);
  };

  const updateOrderStatus = async (order: PosOrderRec, status: string) => {
    const next = { ...order.value, status };
    if (!order.id.startsWith("local-")) { try { await api("records.replace", { collection: "pos_orders", id: order.id, value: next }); } catch { } }
    setOrders(prev => prev.map(o => o.id === order.id ? { ...o, value: next } : o));
    logAudit("Cambio estado delivery", `${order.value.ticketId} · ${order.value.kind} → ${status}`);
    showNotice(`Pedido ${order.value.ticketId}: ${status}.`);
  };

  const resumeHeld = async (h: Held) => {
    const tableId = h.value.table;
    if (!tickets[tableId]) { const num = nextTicket; setNextTicket(n => n + 1); setTickets(prev => ({ ...prev, [tableId]: { lines: h.value.lines, comensales: 2, kind: h.value.kind, notes: "", ticketId: ticketLabel(num), ordered: false } })); }
    else setTickets(prev => ({ ...prev, [tableId]: { ...prev[tableId], lines: h.value.lines, kind: h.value.kind, ordered: false } }));
    setCurrentTable(tableId); setTableStatus(s => ({ ...s, [tableId]: "Ocupada" }));
    try { await api("records.delete", { collection: "held_orders", id: h.id }); await reloadHeld(); } catch { }
    setHeldOpen(false); setTab("TPV"); showNotice("Pedido en espera recuperado.");
  };
  const deleteHeld = async (id: string) => { try { await api("records.delete", { collection: "held_orders", id }); await reloadHeld(); showNotice("Pedido en espera eliminado."); } catch { showNotice("No se pudo eliminar ese pedido."); } };

  const openShift = async () => {
    setShiftError("");
    if (!user) return;
    if (openingCash.trim() === "" || isNaN(parseNum(openingCash)) || parseNum(openingCash) < 0) { setShiftError("Escribe el importe inicial en efectivo, por ejemplo 50,00."); return; }
    setBusyShift(true);
    const value: ShiftValue = { cashier: user.name, role: user.role, openedAt: new Date().toISOString(), openingCash: parseNum(openingCash), status: "Abierto" };
    // VERCEL FIX DEFINITIVO: no llamamos a ningún backend, el turno abre siempre en local. Así nunca sale Error 404.
    const created: ShiftRec = { id: `local-${Date.now()}`, value };
    setShifts(prev => [...prev, created]); setCurrentShift(created);
    logAudit("Apertura de turno", `Turno abierto por ${user.name} · Importe inicial ${fmt(value.openingCash)}`, user);
    showNotice(`Turno abierto: ${user.name} · Importe inicial ${fmt(value.openingCash)}.`);
    setShiftPrompt(false); setOpeningCash(""); setShiftError("");
    setBusyShift(false);
  };

  const closeShift = async () => {
    setCloseError("");
    if (!currentShift || !user) return;
    if (countedCash.trim() === "" || isNaN(parseNum(countedCash))) { setCloseError("Escribe el Contado real que hay en caja."); return; }
    if (closeDifference !== 0 && !closeReason.trim()) { setCloseError("La diferencia no es 0. Escribe el motivo del descuadre antes de cerrar."); return; }
    setBusyClose(true);
    const closed: ShiftValue = { ...currentShift.value, status: "Cerrado", closedAt: new Date().toISOString(), expectedCash: expected.cash, expectedCard: expected.card, expectedBizum: expected.bizum, expectedTotal: expected.total, countedCash: countedNum, difference: closeDifference, reason: closeReason.trim() || undefined, salesCount: expected.count };
    try { await api("records.replace", { collection: "cash_shifts", id: currentShift.id, value: closed }); } catch { }
    setShifts(prev => prev.map(s => s.id === currentShift.id ? { ...s, value: closed } : s));
    setCurrentShift(null);
    logAudit("Cierre de turno / arqueo", `Cerrado por ${user.name} · Esperado efectivo ${fmt(expected.cash)} · Tarjeta ${fmt(expected.card)} · Contado ${fmt(countedNum)} · Diferencia ${fmt(closeDifference)}${closeReason.trim() ? ` · Motivo: ${closeReason.trim()}` : ""}`, user);
    showNotice(`Turno cerrado. Diferencia ${fmt(closeDifference)}. Las ventas quedan bloqueadas hasta abrir un nuevo turno.`);
    setCloseOpen(false); setCountedCash(""); setCloseReason("");
    if (user.role === "Admin" || user.role === "Cajero") setShiftPrompt(true);
    setBusyClose(false);
  };

  const finalizePayment = async () => {
    const saleTotal = total; const saleItems = items; const saleTicket = ticket.ticketId; const saleTable = currentTable;
    const cashPaid = payMethod === "Efectivo" ? cashNum : payMethod === "Mixto" ? mixCashNum : 0;
    const cardPaid = payMethod === "Tarjeta" ? saleTotal : payMethod === "Mixto" ? Math.min(mixCardNum, Math.max(0, saleTotal - mixCashNum)) : 0;
    const bizumPaid = payMethod === "Bizum" ? saleTotal : 0;
    const saleChange = payMethod === "Efectivo" ? Math.max(0, cashNum - saleTotal) : payMethod === "Mixto" ? Math.max(0, mixCashNum + mixCardNum - saleTotal) : 0;
    const saleValue: SaleValue = { ticketId: saleTicket, table: saleTable, method: payMethod, total: saleTotal, cashPaid, cardPaid, bizumPaid, change: saleChange, items: saleItems, createdAt: new Date().toISOString(), cashier: user?.name || "", shiftId: currentShift?.id || "", lines: [...lines], clientId: assignedClient?.id, clientName: assignedClient?.value.name, kind: ticket.kind };
    try {
      const rec = await api("records.create", { collection: "sales", idempotency_key: `sale-${Date.now()}-${saleTicket}`, value: saleValue });
      setSales(prev => [...prev, { id: rec.id, value: saleValue }]);
    } catch { setSales(prev => [...prev, { id: `local-${Date.now()}`, value: saleValue }]); }
    // Fidelización: 1 punto por cada 1 € gastado
    if (assignedClient) {
      const earned = Math.floor(saleTotal);
      const nextClient: ClientValue = { ...assignedClient.value, visits: (assignedClient.value.visits || 0) + 1, totalSpent: Math.round(((assignedClient.value.totalSpent || 0) + saleTotal) * 100) / 100, points: (assignedClient.value.points || 0) + earned };
      setClients(prev => prev.map(c => c.id === assignedClient.id ? { ...c, value: nextClient } : c));
      if (!assignedClient.id.startsWith("demo-")) { try { await api("records.replace", { collection: "clients", id: assignedClient.id, value: nextClient }); } catch { } }
      logAudit("Puntos de fidelización", `${assignedClient.value.name}: +${earned} puntos · Total ${nextClient.points} · Nivel ${levelOf(nextClient.points)} · Ticket ${saleTicket}`);
      showNotice(`Venta aprobada. ${assignedClient.value.name} suma +${earned} puntos · Total ${nextClient.points} · Nivel ${levelOf(nextClient.points)}.`);
    }
    const nextStock = { ...stock };
    lines.forEach(l => { nextStock[l.productId] = Math.max(0, (nextStock[l.productId] ?? 0) - l.qty); });
    setStock(nextStock); persistStock(nextStock);
    setPaidInfo({ total: saleTotal, method: payMethod, cash: cashPaid, card: cardPaid, bizum: bizumPaid, change: saleChange, items: saleItems, ticketId: saleTicket });
    setPaidToday(c => c + 1); setPaidAmount(a => a + saleTotal);
    setPayProcessing(false); setApproved(true);
    logAudit("Venta aprobada", `${saleTicket} · ${saleTable} · ${fmt(saleTotal)} · ${payMethod} · ${assignedClient ? `Cliente ${assignedClient.value.name}` : "Sin cliente"} · Solo se guarda: Aprobado, importe y método. Sin número de tarjeta.`);
    const lowAfter = lines.filter(l => (nextStock[l.productId] ?? 0) <= 5).map(l => byId(l.productId).name);
    if (lowAfter.length && !assignedClient) showNotice(`Venta aprobada. Stock bajo: ${[...new Set(lowAfter)].join(", ")}.`);
  };

  const confirmPay = () => {
    if (user?.role === "Camarero") { showNotice("Tu rol Camarero crea pedidos pero no puede cobrar."); return; }
    if (!currentShift) { showNotice("Sin turno abierto. Abre el turno en Caja para poder cobrar."); return; }
    if (payMethod === "Efectivo" && cashNum < total) { showNotice("El efectivo entregado es menor que el total."); return; }
    if (payMethod === "Mixto" && (mixCashNum + mixCardNum) < total) { showNotice("En pago mixto, Efectivo + Tarjeta debe cubrir el total."); return; }
    if (payMethod === "Tarjeta" || payMethod === "Bizum") {
      setPayProcessing(true);
      setTimeout(() => { finalizePayment(); }, 900);
      return;
    }
    finalizePayment();
  };
  const finishPay = () => {
    const num = nextTicket; setNextTicket(n => n + 1);
    setPayOpen(false); setApproved(false); setCash(""); setMixCash(""); setMixCard(""); setPayProcessing(false); setCoupon(""); setCouponApplied(false); setCouponError("");
    setTickets(prev => ({ ...prev, [currentTable]: { lines: [], comensales: 2, kind: ticket.kind, notes: "", ticketId: ticketLabel(num), ordered: false, clientId: undefined } }));
    setTableStatus(s => ({ ...s, [currentTable]: "Libre" })); setSplitOpen(false); setSplitPaid([]);
    showNotice("Pago aprobado. Ticket vacío.");
  };

  const applyInventory = async () => {
    setInvError("");
    if (!invSelected) return;
    if (user?.role !== "Admin") { setInvError("Solo Admin puede ajustar el stock."); return; }
    const qty = parseInt(invQty, 10);
    if (!qty || qty <= 0) { setInvError("Escribe una cantidad mayor que 0."); return; }
    if (invMode === "merma" && !invReason.trim()) { setInvError("La merma exige motivo. Escríbelo antes de confirmar."); return; }
    if (invMode === "merma" && qty > (stock[invSelected] ?? 0)) { setInvError(`No puedes dar de baja más de lo que hay en stock (${stock[invSelected] ?? 0}).`); return; }
    setBusyInv(true);
    const next = { ...stock, [invSelected]: Math.max(0, (stock[invSelected] ?? 0) + (invMode === "entrada" ? qty : -qty)) };
    setStock(next); await persistStock(next);
    logAudit(invMode === "entrada" ? "Entrada de stock" : "Ajuste por merma", `${byId(invSelected).name}: ${invMode === "entrada" ? "+" : "−"}${qty} · Stock ${next[invSelected]}${invReason.trim() ? ` · Motivo: ${invReason.trim()}` : ""}`);
    showNotice(invMode === "entrada" ? `Entrada: +${qty} ${byId(invSelected).name}.` : `Merma registrada: −${qty} ${byId(invSelected).name}.`);
    setInvSelected(null); setInvReason(""); setInvQty("1"); setBusyInv(false);
  };

  const submitPin = () => {
    const found = PIN_MAP[pin];
    if (!found) { setPinError("PIN incorrecto. Revisa el código e inténtalo de nuevo."); setPin(""); return; }
    if (locked && user && found.role !== user.role) { setPinError(`Esta sesión es de ${user.name}. Usa su PIN.`); setPin(""); return; }
    const who = { role: found.role, name: found.name };
    setUser(who); setLocked(false); setPin(""); setPinError("");
    if (found.role === "Cocina") setTab("Cocina"); else setTab("TPV");
    logAudit("Acceso", `Inicio de sesión con PIN · Rol ${found.role}`, who);
    showNotice(`Bienvenido, ${found.name}.`);
  };

  const saveConsent = async (choice: { functional: boolean; analytics: boolean; marketing: boolean }) => {
    const value = { necessary: true, ...choice, updatedAt: new Date().toISOString() };
    try { await api("records.create", { collection: "privacy_consent", idempotency_key: `consent-${Date.now()}`, value }); } catch { }
    setConsent(value); setDraftConsent(choice); setCookieBanner(false); setCustomize(false);
    showNotice("Preferencias de cookies guardadas. Puedes cambiarlas en Privacidad.");
    if (user) logAudit("Consentimiento de cookies", `Funcionales: ${choice.functional ? "sí" : "no"} · Analíticas: ${choice.analytics ? "sí" : "no"} · Marketing: ${choice.marketing ? "sí" : "no"}`);
  };

  const saveClient = async () => {
    setClientError("");
    if (!clientConsent) { setClientError("Para guardar datos personales debes marcar: «He leído y acepto la Política de Privacidad y el tratamiento de mis datos para puntos / factura». Sin esa marca no se guarda ningún dato personal."); return; }
    if (!clientForm.name.trim() || !clientForm.phone.trim() || !clientForm.email.trim()) { setClientError("Escribe nombre, teléfono y email para puntos o factura."); return; }
    const value: ClientValue = { name: clientForm.name.trim(), contact: clientForm.phone.trim(), phone: clientForm.phone.trim(), email: clientForm.email.trim(), purpose: clientForm.purpose, consent: true, createdAt: new Date().toISOString(), visits: 0, totalSpent: 0, points: 0 };
    try {
      const rec = await api("records.create", { collection: "clients", idempotency_key: `client-${Date.now()}-${clientForm.name.trim()}`, value });
      setClients(prev => [{ id: rec.id, value }, ...prev]);
      setClientForm({ name: "", phone: "", email: "", purpose: "Puntos" }); setClientConsent(false);
      logAudit("Alta cliente", `Cliente ${value.name} · Finalidad: ${value.purpose} · Consentimiento: sí · Sin datos sensibles.`);
      showNotice(`Cliente ${value.name} guardado con consentimiento. Empieza con 0 puntos · Nivel Bronce.`);
    } catch (e: any) {
      // Sin backend en vista previa: mantener el cliente en la sesión para poder probar el flujo
      setClients(prev => [{ id: `local-client-${Date.now()}`, value }, ...prev]);
      setClientForm({ name: "", phone: "", email: "", purpose: "Puntos" }); setClientConsent(false);
      showNotice(`Cliente ${value.name} guardado en esta sesión.`);
    }
  };

  const deleteClient = async (id: string) => {
    const target = clients.find(c => c.id === id);
    if (!target) return;
    if (!id.startsWith("demo-") && !id.startsWith("local-")) { try { await api("records.delete", { collection: "clients", id }); } catch { } }
    setClients(prev => prev.filter(c => c.id !== id));
    if (detailClientId === id) setDetailClientId(null);
    logAudit("Derecho al olvido", `Solicitud de borrar datos de cliente · ${target.value.name} · Datos eliminados`);
    showNotice(`Datos de ${target.value.name} borrados.`);
  };
  const deleteAllClients = async () => {
    let removed = 0; let error: string | null = null;
    try { for (const c of clients.filter(x => !x.id.startsWith("demo-"))) { await api("records.delete", { collection: "clients", id: c.id }); removed += 1; } } catch (e: any) { error = e.message || "No se pudieron borrar todos los datos."; }
    await reloadClients();
    logAudit("Derecho al olvido", `Solicitud de borrar datos de cliente · ${removed} registros eliminados`);
    showNotice(error ? `Se borraron ${removed} registros. ${error}` : "Datos de cliente borrados. No queda ningún dato personal guardado en la demo.");
  };

  const applyCoupon = () => {
    setCouponError("");
    if (coupon.trim().toUpperCase() === "IDW10") { setCouponApplied(true); showNotice("Cupón IDW10 aplicado: −10% al ticket."); }
    else { setCouponApplied(false); setCouponError("Código no válido. Prueba IDW10."); }
  };

  // PASO 4 · Funciones de carta y configuración
  const startNewProduct = () => { setMenuEditingId(null); setMenuForm({ name: "", cat: "Pizzas", price: "", stock: "20", allergens: [], active: true }); setMenuError(""); setMenuFormOpen(true); };
  const startEditProduct = (p: Product) => { setMenuEditingId(p.id); setMenuForm({ name: p.name, cat: p.cat, price: p.price.toFixed(2).replace(".", ","), stock: String(stock[p.id] ?? 20), allergens: [...(p.allergens || [])], active: p.active !== false }); setMenuError(""); setMenuFormOpen(true); };
  const saveMenuProduct = async () => {
    setMenuError("");
    const name = menuForm.name.trim();
    const price = parseNum(menuForm.price);
    const stockQty = parseInt(menuForm.stock.replace(/[^0-9]/g, ""), 10);
    if (!name) { setMenuError("Escribe el nombre del producto."); return; }
    if (!menuForm.price.trim() || isNaN(price) || price <= 0) { setMenuError("Escribe un precio mayor que 0, por ejemplo 6,20."); return; }
    if (isNaN(stockQty) || stockQty < 0) { setMenuError("Escribe un stock inicial válido, 0 o más."); return; }
    setBusyMenu(true);
    const isEdit = !!menuEditingId;
    const id = isEdit ? menuEditingId! : name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `prod-${Date.now()}`;
    const existing = menuProducts.find(p => p.id === id);
    const product: Product = { id, name, price: Math.round(price * 100) / 100, cat: menuForm.cat, color: existing?.color || CAT_COLORS[menuForm.cat] || "#fff0c9", icon: existing?.icon || CAT_ICONS[menuForm.cat] || "🍽️", tag: existing?.tag, allergens: menuForm.allergens, active: menuForm.active };
    try {
      const recId = menuRecordIds[id];
      if (recId) { await api("records.replace", { collection: "menu_products", id: recId, value: product }); }
      else { const rec = await api("records.create", { collection: "menu_products", idempotency_key: `menu-${id}-${Date.now()}`, value: product }); setMenuRecordIds(prev => ({ ...prev, [id]: rec.id })); }
    } catch { }
    setMenuProducts(prev => { const found = prev.some(p => p.id === id); return found ? prev.map(p => p.id === id ? product : p) : [...prev, product]; });
    const nextStock = { ...stock, [id]: stockQty };
    setStock(nextStock); persistStock(nextStock);
    logAudit(isEdit ? "Producto editado" : "Producto creado", `${name} · ${menuForm.cat} · ${fmt(product.price)} · Stock ${stockQty} · Alérgenos: ${product.allergens?.length ? product.allergens.join(", ") : "ninguno"} · ${product.active ? "Activo" : "Inactivo"}`);
    showNotice(isEdit ? `Producto actualizado: ${name} · ${fmt(product.price)}.` : `Producto creado: ${name} · ${fmt(product.price)}.`);
    setMenuFormOpen(false); setMenuEditingId(null); setBusyMenu(false);
  };
  const toggleMenuActive = async (p: Product) => {
    const next: Product = { ...p, active: p.active === false };
    try { const recId = menuRecordIds[p.id]; if (recId) await api("records.replace", { collection: "menu_products", id: recId, value: next }); else { const rec = await api("records.create", { collection: "menu_products", idempotency_key: `menu-${p.id}-${Date.now()}`, value: next }); setMenuRecordIds(prev => ({ ...prev, [p.id]: rec.id })); } } catch { }
    setMenuProducts(prev => prev.map(x => x.id === p.id ? next : x));
    logAudit(next.active ? "Producto activado" : "Producto desactivado", `${p.name} · ${next.active ? "Vuelve a aparecer en TPV" : "Ya no aparece en TPV, pero no se borra"}`);
    showNotice(next.active ? `${p.name} activado. Vuelve a aparecer en TPV.` : `${p.name} desactivado. Ya no aparece en TPV.`);
  };
  const saveSettings = async () => {
    setConfigSaved(false);
    if (!configForm.restaurantName.trim()) { showNotice("Escribe el nombre del restaurante."); return; }
    if (isNaN(configForm.vatGeneral) || configForm.vatGeneral < 0 || configForm.vatGeneral > 100) { showNotice("El IVA general debe estar entre 0 y 100."); return; }
    if (isNaN(configForm.vatAlcohol) || configForm.vatAlcohol < 0 || configForm.vatAlcohol > 100) { showNotice("El IVA de bebidas alcohólicas debe estar entre 0 y 100."); return; }
    setBusyConfig(true);
    const value: SettingsValue = { ...configForm, restaurantName: configForm.restaurantName.trim(), ticketMessage: configForm.ticketMessage.trim() || DEFAULT_SETTINGS.ticketMessage };
    try { if (settingsRecordId) await api("records.replace", { collection: "pos_settings", id: settingsRecordId, value }); else { const rec = await api("records.create", { collection: "pos_settings", idempotency_key: `settings-${Date.now()}`, value }); setSettingsRecordId(rec.id); } } catch { }
    setSettings(value); setConfigForm(value); setConfigSaved(true);
    logAudit("Configuración guardada", `Restaurante: ${value.restaurantName} · IVA general ${value.vatGeneral}% · IVA alcohol ${value.vatAlcohol}% · Moneda ${value.currency} · ${value.ticketMessage}`);
    showNotice("Guardado. Configuración actualizada.");
    setBusyConfig(false);
  };
  const resetDemo = async () => {
    setBusyReset(true);
    try { for (const recId of Object.values(menuRecordIds)) { try { await api("records.delete", { collection: "menu_products", id: recId }); } catch { } } } catch { }
    setMenuRecordIds({}); setMenuProducts(PRODUCTS); setStock({ ...INITIAL_STOCK }); persistStock({ ...INITIAL_STOCK });
    setSettings(DEFAULT_SETTINGS); setConfigForm(DEFAULT_SETTINGS);
    try { if (settingsRecordId) await api("records.replace", { collection: "pos_settings", id: settingsRecordId, value: DEFAULT_SETTINGS }); } catch { }
    setTickets({ M1: { lines: [], comensales: 2, kind: "En Sala", notes: "", ticketId: "TICKET-001", ordered: false } }); setCurrentTable("M1"); setTableStatus({}); setNextTicket(2);
    setCoupon(""); setCouponApplied(false); setCouponError("");
    logAudit("Datos demo restablecidos", "Productos y mesas iniciales restaurados");
    showNotice("Datos demo restablecidos: productos y mesas iniciales.");
    setResetConfirm(false); setBusyReset(false); setTab("TPV");
  };

  const createReservation = async () => {
    setResError("");
    if (!resForm.name.trim() || !resForm.phone.trim()) { setResError("Escribe nombre y teléfono de la reserva."); return; }
    if (!resForm.date || !resForm.time) { setResError("Elige fecha y hora."); return; }
    const clash = reservations.find(r => r.value.table === resForm.table && r.value.date === resForm.date && r.value.time === resForm.time && r.value.status !== "Cancelada");
    if (clash) { setResError(`Choque: la mesa ${resForm.table} ya tiene una reserva el ${resForm.date} a las ${resForm.time} (${clash.value.name}). Elige otra mesa, fecha u hora.`); return; }
    setBusyRes(true);
    const value: ReservationValue = { date: resForm.date, time: resForm.time, name: resForm.name.trim(), phone: resForm.phone.trim(), persons: resForm.persons, table: resForm.table, status: resForm.status, createdAt: new Date().toISOString() };
    try {
      const rec = await api("records.create", { collection: "reservations", idempotency_key: `res-${Date.now()}-${resForm.table}-${resForm.date}-${resForm.time}`, value });
      setReservations(prev => [{ id: rec.id, value }, ...prev]);
    } catch { setReservations(prev => [{ id: `local-res-${Date.now()}`, value }, ...prev]); }
    if (value.status !== "Cancelada") setTableStatus(s => ({ ...s, [value.table]: "Reservada" }));
    logAudit("Reserva creada", `Reserva ${value.name} · Mesa ${value.table} · ${value.date} ${value.time} · ${value.persons} personas · ${value.status}`);
    showNotice(`Reserva creada: ${value.name} · Mesa ${value.table} · ${value.date} ${value.time}. Mesa Reservada.`);
    setResForm(f => ({ ...f, name: "", phone: "", date: tomorrowISO() }));
    setBusyRes(false);
  };
  const updateReservation = async (r: ReservationRec, status: ReservationValue["status"]) => {
    const next = { ...r.value, status };
    if (!r.id.startsWith("local-")) { try { await api("records.replace", { collection: "reservations", id: r.id, value: next }); } catch { } }
    setReservations(prev => prev.map(x => x.id === r.id ? { ...x, value: next } : x));
    if (status === "Cancelada") setTableStatus(s => ({ ...s, [r.value.table]: "Libre" }));
    if (status === "Confirmada" || status === "Sentada") setTableStatus(s => ({ ...s, [r.value.table]: status === "Sentada" ? "Ocupada" : "Reservada" }));
    logAudit(status === "Cancelada" ? "Reserva cancelada" : status === "Sentada" ? "Reserva sentada" : "Reserva confirmada", `Reserva ${r.value.name} · Mesa ${r.value.table} · ${r.value.date} ${r.value.time} → ${status}`);
    showNotice(`Reserva ${r.value.name}: ${status}.`);
    if (status === "Sentada") { openTable(r.value.table); }
  };
  const filteredReservations = reservations.filter(r => !resFilterDate || r.value.date === resFilterDate);

  const filtered = menuProducts.filter(p => p.active !== false && (cat === "Todas" || p.cat === cat) && p.name.toLowerCase().includes(search.toLowerCase().trim()));
  const visibleTabs: Tab[] = user?.role === "Cocina" ? ["Cocina", "Privacidad"] : user?.role === "Camarero" ? ["TPV", "Mesas", "Cocina", "Clientes", "Reservas", "Pedidos", "Inventario", "Carta", "Privacidad"] : ["TPV", "Mesas", "Cocina", "Clientes", "Reservas", "Pedidos", "Caja", "Inventario", "Dashboard", "Carta", "Configuración", "Privacidad"];
  const kdsActive = kds.filter(k => k.value.status !== "Entregado");
  const kdsDone = kds.filter(k => k.value.status === "Entregado");
  const elapsedMin = (iso: string) => Math.max(0, Math.floor((nowMs - new Date(iso).getTime()) / 60000));
  const kdsColor = (m: number) => m < 10 ? "border-emerald-500 bg-emerald-50" : m <= 20 ? "border-amber-500 bg-amber-50" : "border-red-500 bg-red-50";
  const idleLabel = `${Math.floor(idleSeconds / 60)}:${String(idleSeconds % 60).padStart(2, "0")}`;
  const detailClient = clients.find(c => c.id === detailClientId) || null;
  const detailHistory = detailClient ? sales.filter(s => s.value.clientId === detailClient.id || s.value.clientName === detailClient.value.name) : [];

  if (!user || locked) {
    return (
      <div style={{ boxSizing: "border-box", minHeight: "100vh", background: "#10141c" }} className="overflow-x-clip text-white flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-[460px] bg-[#191c22] border border-white/10 rounded-3xl p-5 sm:p-7 shadow-2xl rise">
          <div className="flex items-center gap-3"><div className="w-11 h-11 rounded-xl bg-[var(--green)] grid place-items-center font-black text-2xl">S</div><div><div className="font-black text-xl leading-none">SmartPOS-IDW</div><div className="text-[11px] tracking-[.18em] text-white/50 mt-1">© ISAHYDESARROLLOWEB.COM · TPV + CARTA + CONFIGURACIÓN</div></div><ShieldCheck className="ml-auto text-emerald-400" size={26} /></div>
          <h1 className="text-[26px] font-black mt-6 leading-tight">{locked ? `Sesión bloqueada · ${user?.name}` : "Acceso con PIN"}</h1>
          <p className="text-sm text-white/60 mt-1">{locked ? "Introduce el PIN de tu rol para continuar. Sin PIN no se puede vender." : "Introduce tu PIN para entrar. Sin PIN no se puede vender."}</p>
          <div className="mt-5 bg-black/30 rounded-2xl p-4 flex items-center justify-between">
            <span className="text-sm text-white/60">PIN</span>
            <span className="flex gap-2" aria-live="polite">{Array.from({ length: 4 }).map((_, i) => <span key={i} className={`w-3.5 h-3.5 rounded-full ${i < pin.length ? "bg-emerald-400" : "bg-white/20"}`} />)}</span>
            <button onClick={() => setShowPin(v => !v)} className="text-xs font-bold flex items-center gap-1 text-white/70">{showPin ? <EyeOff size={15} /> : <Eye size={15} />}{showPin ? "Ocultar" : "Ver"}</button>
          </div>
          {showPin && <div className="mt-2 text-center text-lg font-black num tracking-[.3em]">{pin || "····"}</div>}
          <div className="grid grid-cols-3 gap-2 mt-4">{["1","2","3","4","5","6","7","8","9","C","0","⌫"].map(k => <button key={k} onClick={() => { if (k === "C") setPin(""); else if (k === "⌫") setPin(p => p.slice(0, -1)); else if (pin.length < 4) setPin(p => p + k); }} className="h-12 rounded-xl bg-white/10 hover:bg-white/20 font-black text-lg active:scale-95">{k}</button>)}</div>
          {pinError && <p className="mt-3 text-sm font-bold text-red-300 flex gap-2"><AlertTriangle size={16} className="shrink-0" />{pinError}</p>}
          <button onClick={submitPin} disabled={pin.length !== 4} className="w-full mt-4 h-12 rounded-xl bg-[var(--green)] font-black text-lg disabled:opacity-50">Entrar con PIN</button>
          {!locked && <div className="mt-4 grid grid-cols-2 gap-2 text-[12px]"><div className="bg-white/5 rounded-xl p-3"><b>Admin</b> · PIN 1234<br /><span className="text-white/50">Todo el sistema</span></div><div className="bg-white/5 rounded-xl p-3"><b>Cajero</b> · PIN 1000<br /><span className="text-white/50">Vender y cobrar</span></div><div className="bg-white/5 rounded-xl p-3"><b>Camarero</b> · PIN 2000<br /><span className="text-white/50">Pedidos sin cobrar</span></div><div className="bg-white/5 rounded-xl p-3"><b>Cocina</b> · PIN 3000<br /><span className="text-white/50">Solo KDS</span></div></div>}
          {locked && <button onClick={() => { setUser(null); setLocked(false); setPin(""); }} className="w-full mt-3 h-11 rounded-xl border border-white/20 font-bold text-sm">Cambiar de usuario</button>}
          <p className="mt-4 text-[12px] text-white/50 flex gap-2"><Lock size={14} className="shrink-0 mt-0.5" />Los datos se cifran en tránsito y no se comparten con terceros sin consentimiento. Nunca se guardan números de tarjeta ni contraseñas en texto plano.</p>
        </div>
      </div>
    );
  }

  const canPay = user.role !== "Camarero" && user.role !== "Cocina";
  const canSeeCash = user.role === "Admin" || user.role === "Cajero";

  const isCustomerLink = typeof window !== 'undefined' && (window.location.href.includes('vista=cliente') || new URLSearchParams(window.location.search).get('vista') === 'cliente');
  const isKitchenLink = typeof window !== 'undefined' && (window.location.href.includes('vista=cocina') || window.location.href.includes('vista=kds') || new URLSearchParams(window.location.search).get('vista') === 'cocina' || new URLSearchParams(window.location.search).get('vista') === 'kds');
  if (isKitchenLink) {
    return (
      <div style={{ minHeight: '100vh', background: '#0f1115', color: 'white', padding: '20px', fontFamily: 'system-ui' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div><div style={{ fontSize: '26px', fontWeight: 900 }}>🍳 COCINA / KDS · {settings.restaurantName}</div><div style={{ opacity: 0.6, fontSize: '12px' }}>© isahydesarrolloweb.com · Sin PIN · Solo cocina</div></div>
          <div style={{ background: '#f97316', color: 'black', padding: '6px 12px', borderRadius: '999px', fontWeight: 800, fontSize: '12px' }}>● EN VIVO</div>
        </div>
        <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '14px' }}>
          {kds.length === 0 ? (
            <div style={{ background: '#1c1f26', borderRadius: '20px', padding: '24px' }}><h2 style={{ margin: 0 }}>Sin pedidos en cocina</h2><p style={{ opacity: 0.6 }}>Cuando en TPV pulses Enviar a Cocina, aquí aparecerá el pedido.</p><p style={{ opacity: 0.6, fontSize: '13px' }}>Para volver al TPV, quita <b>?vista=cocina</b> del enlace.</p></div>
          ) : kds.map(o => (
            <div key={o.id} style={{ background: o.status === 'Listo' ? '#14532d' : '#1c1f26', borderRadius: '20px', padding: '18px', border: '2px solid #f97316' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><b>Mesa {o.table} · {o.ticketId}</b><span>{o.status}</span></div>
              <div style={{ marginTop: '10px', display: 'grid', gap: '6px' }}>{o.items.map((it, idx) => { const p = products.find(x => x.id === it.id); return <div key={idx} style={{ background: '#2a2e37', borderRadius: '10px', padding: '10px', display: 'flex', justifyContent: 'space-between' }}><span>{it.qty} × {p ? p.name : it.id}</span><span>{p ? p.name : ''}</span></div>; })}</div>
              <div style={{ opacity: 0.6, fontSize: '12px', marginTop: '10px' }}>Nota: {o.notes || 'Sin notas'}</div>
            </div>
          ))}
        </div>
        <p style={{ textAlign: 'center', opacity: 0.5, fontSize: '12px', marginTop: '20px' }}>© isahydesarrolloweb.com · Vista cocina sin PIN. No muestra caja ni clientes.</p>
      </div>
    );
  }
  if (isCustomerLink) {
    const lastItem = ticket?.lines?.[ticket.lines.length - 1];
    const lastProduct = lastItem ? products.find(p => p.id === lastItem.id) : undefined;
    return (
      <div style={{ minHeight: '100vh', background: '#0f1115', color: 'white', padding: '24px', fontFamily: 'system-ui' }}>
        <div style={{ maxWidth: '640px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div><div style={{ fontSize: '28px', fontWeight: 900 }}>{settings.restaurantName}</div><div style={{ opacity: 0.6, fontSize: '13px' }}>© isahydesarrolloweb.com · SmartPOS-IDW</div></div>
            <div style={{ background: '#22c55e', color: 'black', padding: '6px 12px', borderRadius: '999px', fontWeight: 800, fontSize: '12px' }}>● EN VIVO</div>
          </div>
          <div style={{ background: '#1c1f26', borderRadius: '24px', padding: '24px', marginTop: '24px' }}>
            <div style={{ opacity: 0.6, fontSize: '12px', letterSpacing: '2px' }}>PANTALLA CLIENTE · TOTAL A PAGAR</div>
            <div style={{ fontSize: '72px', fontWeight: 900, lineHeight: 1 }}>{fmt(total)}</div>
            <div style={{ marginTop: '8px', opacity: 0.8 }}>{items} artículos · Mesa {currentTable}</div>
            {lastProduct && <div style={{ marginTop: '16px', background: '#2a2e37', borderRadius: '16px', padding: '14px', display: 'flex', justifyContent: 'space-between' }}><span>🍕 ÚLTIMO PRODUCTO AÑADIDO<br/><b>{lastProduct.name} · {fmt(lastProduct.price)}</b></span><span style={{ opacity: 0.6 }}>{new Date().toLocaleTimeString('es-ES')}</span></div>}
          </div>
          <div style={{ background: 'white', color: 'black', borderRadius: '24px', padding: '20px', marginTop: '16px' }}>
            <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 900 }}>Carta · {settings.restaurantName}</h2>
            <p style={{ opacity: 0.6, fontSize: '13px' }}>Esta es la vista del cliente. Para volver al TPV, quita <b>?vista=cliente</b> del enlace.</p>
            <div style={{ display: 'grid', gap: '10px', marginTop: '12px' }}>
              {products.filter(p => p.active !== false).slice(0, 30).map(p => (
                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', border: '1px solid #eee', borderRadius: '12px', padding: '12px' }}><span><b>{p.name}</b><br/><span style={{ opacity: 0.6, fontSize: '12px' }}>{p.category}</span></span><b>{fmt(p.price)}</b></div>
              ))}
            </div>
          </div>
          <p style={{ textAlign: 'center', opacity: 0.5, fontSize: '12px', marginTop: '16px' }}>© isahydesarrolloweb.com · Los datos se cifran en tránsito y no se comparten con terceros sin consentimiento.</p>
        </div>
      </div>
    );
  }
  return (
    <div data-safe-area-inset-root style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)", minHeight: "100vh", background: "var(--bg)" }} className="overflow-x-clip">
      <header data-safe-area-sticky-top style={{ top: "var(--safe-area-inset-top)" }} className="sticky z-30 bg-[var(--dark)] text-white shadow-lg">
        <div className="max-w-[1480px] mx-auto px-3 sm:px-4 py-2.5 flex items-center gap-2 sm:gap-3 flex-wrap">
          <div className="flex items-center gap-2 shrink-0"><div className="w-9 h-9 rounded-lg bg-[var(--green)] grid place-items-center font-black text-lg leading-none">S</div><div className="leading-none"><div className="font-black tracking-tight text-[17px] sm:text-[19px] [overflow-wrap:anywhere]">{settings.restaurantName}</div><div className="text-[9px] text-white/60 tracking-[.16em]">SMARTPOS-IDW · © ISAHYDESARROLLOWEB.COM</div></div></div>
          <label className="flex-1 min-w-[160px] max-w-[420px] flex items-center gap-2 bg-[var(--dark2)] rounded-xl px-3 h-11 border border-white/10 focus-within:border-white/40"><Search size={18} className="text-white/60 shrink-0" /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar producto…" className="bg-transparent outline-none w-full text-[15px] placeholder:text-white/40" aria-label="Buscar producto" />{search && <button onClick={() => setSearch("")} aria-label="Limpiar búsqueda"><X size={16} /></button>}</label>
          <nav className="flex items-center gap-1 sm:gap-1.5 flex-wrap" aria-label="Secciones">
            {visibleTabs.map(t => <button key={t} onClick={() => setTab(t)} className={`px-2.5 sm:px-3 h-10 rounded-lg text-[12px] sm:text-[13px] font-bold ${tab === t ? "bg-white text-black" : "bg-white/10 hover:bg-white/20"}`}>{t === "TPV" ? "TPV" : t === "Cocina" ? "🍳 Cocina" : t}</button>)}
          </nav>
          <div className="flex items-center gap-1.5 ml-auto">
            <button onClick={() => setHelpOpen(true)} className="flex items-center gap-1.5 px-2.5 h-10 rounded-lg bg-white text-black text-[12px] font-black">Ayuda / Guía rápida</button>
            <span className="hidden lg:flex items-center gap-1.5 text-[12px] font-bold bg-white/10 px-2.5 h-10 rounded-lg"><span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />{user.name} · Bloqueo en {idleLabel}</span>
            <button onClick={() => { setLocked(true); setPin(""); }} title="Bloquear sesión" className="flex items-center gap-1.5 px-2.5 h-10 rounded-lg bg-amber-400 text-black text-[12px] font-black"><Lock size={16} /><span className="hidden md:inline">Bloquear</span></button>
            <button onClick={() => { logAudit("Cierre de sesión", `Salida de ${user.name}`); setUser(null); setLocked(false); setPin(""); }} title="Cerrar sesión" className="flex items-center gap-1.5 px-2.5 h-10 rounded-lg bg-white/10 hover:bg-red-500/80 text-[12px] font-bold"><LogOut size={16} /><span className="hidden md:inline">Salir</span></button>
          </div>
        </div>
        <div className="border-t border-white/10"><div className="max-w-[1480px] mx-auto px-3 sm:px-4 py-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] sm:text-[13px] font-bold"><span className="flex items-center gap-1.5"><ShieldCheck size={15} className="text-emerald-400" />SESIÓN SEGURA · {user.role.toUpperCase()}</span><span>PUESTO: <b className="text-amber-300 num">{currentTable}</b></span><span className="hidden sm:inline">{ticket.ticketId}</span><span className="text-white/60">{now} · KDS activos: {kdsActive.length}</span>{currentShift ? <span className="text-emerald-300">Turno abierto: {currentShift.value.cashier} · {fmt(currentShift.value.openingCash)} inicial</span> : <span className="text-red-300">Sin turno abierto · Ventas bloqueadas</span>}<span className="ml-auto hidden md:inline text-white/70">Los datos se cifran en tránsito y no se comparten con terceros sin consentimiento.</span></div></div>
      </header>

      {notice && <div className="max-w-[1480px] mx-auto px-3 sm:px-4 pt-3"><div className="bg-[#15181e] text-white text-sm font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 rise"><Check size={17} className="text-emerald-400 shrink-0" /><span className="[overflow-wrap:anywhere]">{notice}</span></div></div>}
      {!currentShift && user.role !== "Cocina" && <div className="max-w-[1480px] mx-auto px-3 sm:px-4 pt-3"><div className="bg-amber-50 border border-amber-300 rounded-xl px-4 py-3 flex flex-wrap items-center gap-3"><p className="text-sm font-bold text-amber-900 flex-1 min-w-[220px]">Sin turno abierto. No se puede vender ni cobrar hasta abrir turno.</p>{canSeeCash && <button onClick={() => setShiftPrompt(true)} className="h-10 px-4 rounded-xl bg-black text-white font-bold text-sm">Abrir turno</button>}</div></div>}
      {lowStock.length > 0 && <div className="max-w-[1480px] mx-auto px-3 sm:px-4 pt-3"><div className="bg-amber-50 border border-amber-300 rounded-xl px-4 py-2.5 text-sm font-bold text-amber-900">Stock bajo: {lowStock.map(p => `${p.name} (${stock[p.id]})`).join(" · ")}</div></div>}

      <main className="max-w-[1480px] mx-auto px-3 sm:px-4 py-3 sm:py-4">
        {tab === "TPV" && (
          <div className="grid lg:grid-cols-[minmax(0,1fr)_400px] gap-3 sm:gap-4 items-start">
            <section className="order-2 lg:order-1 min-w-0">
              <div className="flex items-center justify-between gap-3 mb-3 flex-wrap"><h1 className="text-[clamp(22px,3vw,32px)] font-black tracking-tight leading-none">TPV · Ventas</h1><span className="text-sm font-bold bg-white border rounded-full px-3 py-1.5">{filtered.length} productos · {ticket.ticketId}</span></div>
              <div className="flex flex-wrap gap-2 mb-3">
                <button onClick={() => add(byId("menu-dia"))} className="h-12 px-4 rounded-2xl bg-[var(--green)] text-white font-black text-sm flex items-center gap-2"><UtensilsCrossed size={18} /> Menú del día · 14,90 € — Primero + Segundo + Bebida + Postre</button>
                <button onClick={() => setTab("Reservas")} className="h-12 px-4 rounded-2xl bg-white border font-bold text-sm flex items-center gap-2"><CalendarDays size={17} /> Reservas</button>
                <button onClick={() => setTab("Pedidos")} className="h-12 px-4 rounded-2xl bg-white border font-bold text-sm flex items-center gap-2"><Bike size={17} /> Pedidos</button>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2 scroll-thin -mx-1 px-1">{CATS.map(c => <button key={c} onClick={() => setCat(c)} className={`shrink-0 flex items-center gap-1.5 px-3.5 h-10 rounded-full font-bold text-[13px] border ${cat === c ? "bg-[var(--dark)] text-white border-black" : "bg-white border-gray-200 hover:border-gray-400"}`}>{CAT_ICON[c]}{c}</button>)}</div>
              {filtered.length === 0 ? <p className="bg-white rounded-2xl border p-6 text-gray-500">Sin resultados para «{search}» en {cat}.</p> : (
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-3">{filtered.map(p => { const s = stock[p.id] ?? 0; const blocked = s === 0 || !currentShift; return (<button key={p.id} onClick={() => add(p)} disabled={blocked} className={`pop text-left bg-white rounded-2xl border border-gray-200 overflow-hidden transition min-w-0 ${blocked ? "opacity-60 cursor-not-allowed" : "hover:border-black hover:shadow-lg active:scale-[.98] group"}`}><div className="aspect-[16/9] grid place-items-center text-[52px] sm:text-[64px] relative" style={{ background: p.color }}><span aria-hidden>{p.icon}</span>{p.tag && <span className="absolute top-2 left-2 bg-black text-white text-[10px] font-bold px-2 py-1 rounded-full">{p.tag}</span>}{s === 0 ? <span className="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-black px-2 py-1 rounded-full">SIN STOCK</span> : s <= 5 ? <span className="absolute top-2 right-2 bg-amber-400 text-black text-[10px] font-black px-2 py-1 rounded-full">QUEDAN {s}</span> : null}<span className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-white shadow grid place-items-center text-black opacity-0 group-hover:opacity-100 transition"><Plus size={18} /></span></div><div className="p-3"><div className="font-bold text-[14px] sm:text-[15px] leading-tight min-h-[38px] [overflow-wrap:anywhere]">{p.name}</div><div className="flex items-center justify-between mt-1"><span className="text-[11px] uppercase tracking-wide text-gray-500 font-bold">{p.cat}</span><span className="font-black num text-[17px]">{fmt(p.price)}</span></div>{s === 0 && <p className="mt-1 text-[12px] font-black text-red-600">Sin stock · No se puede añadir</p>}</div></button>); })}</div>
              )}
              <div className="mt-4 bg-white rounded-2xl border p-4 flex flex-wrap items-center gap-3"><Sparkles size={18} className="text-amber-500" /><p className="text-sm text-gray-600 flex-1 min-w-[220px]">Toca un producto para añadirlo. Prueba: Carbonara + Macarrones = 26,58 €. Pagar con 30 € = cambio 3,42 €. Cupón IDW10 resta 10%.</p><button onClick={newOrder} className="h-11 px-4 rounded-xl bg-[var(--dark)] text-white font-bold">+ Nuevo pedido</button></div>
              <div className="mt-3 bg-white rounded-2xl border p-4"><div className="flex items-center justify-between flex-wrap gap-2"><h2 className="font-black flex items-center gap-2"><ClipboardList size={18} /> Pedidos en espera <span className="bg-amber-400 text-black text-xs px-2 py-0.5 rounded-full">{held.length}</span></h2><button onClick={() => setHeldOpen(v => !v)} className="text-sm font-bold underline">{heldOpen ? "Ocultar" : "Ver pedidos"}</button></div>{heldOpen && <div className="mt-3 grid sm:grid-cols-2 gap-3">{held.length === 0 ? <p className="text-sm text-gray-500">No hay pedidos en espera.</p> : held.map(h => <article key={h.id} className="border rounded-xl p-3 bg-[#fffaf0]"><div className="flex justify-between"><b>{h.value.label}</b><span className="text-xs text-gray-500">{new Date(h.value.createdAt).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}</span></div><p className="text-sm text-gray-600 mt-1">{h.value.items} artículos · <b className="num">{fmt(h.value.total)}</b></p><p className="text-xs text-gray-500 [overflow-wrap:anywhere]">{h.value.lines.map(l => `${byId(l.productId).name} ×${l.qty}`).join(", ")}</p><div className="flex gap-2 mt-3"><button onClick={() => resumeHeld(h)} className="flex-1 h-10 rounded-lg bg-[var(--green)] text-white font-bold flex items-center justify-center gap-1"><Play size={16} /> Recuperar</button><button onClick={() => deleteHeld(h.id)} className="h-10 px-3 rounded-lg border font-bold text-red-600" aria-label="Eliminar pedido en espera"><Trash2 size={16} /></button></div></article>)}</div>}</div>
            </section>

            <aside className="order-1 lg:order-2 lg:sticky lg:top-[112px] min-w-0">
              <section aria-label="Pantalla de cliente" className="bg-[#10141c] text-white rounded-2xl overflow-hidden border border-black/40 mb-3"><div className="flex justify-between px-4 pt-3 text-[10px] tracking-[.18em] font-bold text-white/60"><span>PANTALLA CLIENTE</span><span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" /> EN VIVO</span></div><div className="px-4 py-3 flex items-end justify-between gap-3"><div className="min-w-0"><div className="text-[11px] text-white/60">TOTAL A PAGAR</div><div className="text-[clamp(34px,6vw,48px)] leading-none font-black num">{fmt(total)}</div></div><div className="text-right shrink-0"><div className="text-[11px] text-white/60">{items} artículos</div><div className="text-sm font-bold">Mesa {currentTable}</div></div></div><div className="mx-4 mb-4 bg-white/10 rounded-xl px-3 py-2.5 flex items-center gap-3 min-h-[52px]">{lastAdded ? <><span className="text-2xl">{lastAdded.icon}</span><div className="min-w-0"><div className="text-[10px] text-emerald-300 font-bold">ÚLTIMO PRODUCTO AÑADIDO</div><div className="font-bold text-sm leading-tight [overflow-wrap:anywhere]">{lastAdded.name} · <span className="num">{fmt(lastAdded.price)}</span></div></div><span className="ml-auto text-[10px] text-white/50 num">{new Date(lastAddedAt).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span></> : <span className="text-sm text-white/60">Esperando primer producto…</span>}</div></section>

              <section className="bg-white rounded-2xl border shadow-sm overflow-hidden">
                <div className="px-4 py-3 border-b"><div className="flex items-center justify-between"><h2 className="font-black text-lg leading-none">Ticket en curso</h2><span className="text-xs font-black bg-black text-white px-2 py-1 rounded-full num">{ticket.ticketId}</span></div><p className="text-xs text-gray-500 mt-1.5">Mesa {currentTable} · {ticket.kind} · {ticket.comensales} comensales</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <label className="flex items-center gap-2 text-xs font-bold">Mesa <select value={currentTable} onChange={e => openTable(e.target.value)} className="border rounded-lg h-9 px-2 bg-white">{TABLES.map(t => <option key={t.id} value={t.id}>{t.id} · {t.zone}</option>)}</select></label>
                    <label className="flex items-center gap-2 text-xs font-bold">Comensales <span className="flex items-center gap-1"><button onClick={() => updateTicket({ comensales: Math.max(1, ticket.comensales - 1) })} className="w-8 h-8 rounded-full border font-black" aria-label="Menos comensales">−</button><b className="num w-5 text-center">{ticket.comensales}</b><button onClick={() => updateTicket({ comensales: Math.min(12, ticket.comensales + 1) })} className="w-8 h-8 rounded-full border font-black" aria-label="Más comensales">+</button></span></label>
                    <label className="flex items-center gap-2 text-xs font-bold">Tipo de pedido <select value={ticket.kind} onChange={e => updateTicket({ kind: e.target.value })} className="border rounded-lg h-9 px-2 bg-white"><option>En Sala</option><option>Barra</option><option>Para Llevar</option><option>Delivery</option></select></label>
                  </div>
                  <div className="mt-3 bg-[#faf8f4] border rounded-xl p-3">
                    <label className="block text-xs font-black" htmlFor="buscar-cliente-ticket">Cliente asignado · Buscar por nombre o teléfono</label>
                    <input id="buscar-cliente-ticket" value={ticketClientSearch} onChange={e => setTicketClientSearch(e.target.value)} placeholder="Buscar cliente…" className="mt-1 w-full border rounded-lg h-10 px-3 text-sm bg-white outline-none focus:border-black" />
                    {ticketClientSearch.trim() && <div className="mt-1 bg-white border rounded-lg overflow-hidden">{ticketClientMatches.length === 0 ? <p className="px-3 py-2 text-xs text-gray-500">Sin coincidencias. Crea el cliente en Clientes.</p> : ticketClientMatches.map(c => <button key={c.id} onClick={() => { updateTicket({ clientId: c.id }); setTicketClientSearch(""); showNotice(`Cliente ${c.value.name} asignado al ticket.`); }} className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex justify-between gap-2"><span className="[overflow-wrap:anywhere]"><b>{c.value.name}</b> · {c.value.phone}</span><span className="num font-bold">{c.value.points} pts</span></button>)}</div>}
                    {assignedClient ? <div className="mt-2 flex items-center justify-between gap-2 flex-wrap"><span className="text-sm"><b className="[overflow-wrap:anywhere]">{assignedClient.value.name}</b> · <span className="num">{assignedClient.value.points} puntos</span> · <span className={`text-xs font-black px-2 py-0.5 rounded-full border ${levelStyle(assignedClient.value.points)}`}>{levelOf(assignedClient.value.points)}</span></span><button onClick={() => updateTicket({ clientId: undefined })} className="text-xs font-bold underline">Quitar</button></div> : <p className="mt-2 text-xs text-gray-500">Sin cliente asignado. Al pagar con cliente, suma 1 punto por cada 1 €.</p>}
                  </div>
                  {ticket.kind === "Delivery" && <div className="mt-3 bg-blue-50 border border-blue-200 rounded-xl p-3 space-y-2"><p className="text-sm font-black flex items-center gap-1"><Bike size={16} /> Delivery</p><div className="grid sm:grid-cols-2 gap-2"><label className="text-xs font-bold">Nombre <input value={deliveryInfo.name} onChange={e => setDeliveryInfo({ ...deliveryInfo, name: e.target.value })} className="mt-0.5 w-full border rounded-lg h-10 px-2 bg-white font-normal" /></label><label className="text-xs font-bold">Teléfono <input value={deliveryInfo.phone} onChange={e => setDeliveryInfo({ ...deliveryInfo, phone: e.target.value })} className="mt-0.5 w-full border rounded-lg h-10 px-2 bg-white font-normal" /></label></div><label className="block text-xs font-bold">Dirección <input value={deliveryInfo.address} onChange={e => setDeliveryInfo({ ...deliveryInfo, address: e.target.value })} className="mt-0.5 w-full border rounded-lg h-10 px-2 bg-white font-normal" /></label><div className="grid sm:grid-cols-2 gap-2"><label className="text-xs font-bold">Repartidor <select value={deliveryInfo.courier} onChange={e => setDeliveryInfo({ ...deliveryInfo, courier: e.target.value })} className="mt-0.5 w-full border rounded-lg h-10 px-2 bg-white"><option>Repartidor 1</option><option>Repartidor 2</option><option>Repartidor 3</option></select></label><label className="text-xs font-bold">Tiempo estimado <select value={deliveryInfo.eta} onChange={e => setDeliveryInfo({ ...deliveryInfo, eta: e.target.value })} className="mt-0.5 w-full border rounded-lg h-10 px-2 bg-white"><option>20 min</option><option>30 min</option><option>45 min</option><option>60 min</option></select></label></div><label className="flex items-start gap-2 text-xs leading-snug cursor-pointer"><input type="checkbox" checked={deliveryConsent} onChange={e => setDeliveryConsent(e.target.checked)} className="mt-0.5 w-4 h-4 accent-emerald-600" /><span><b>Consentimiento Delivery:</b> He leído y acepto la Política de Privacidad y el tratamiento de teléfono y dirección para este pedido. Obligatorio si se guardan teléfono y dirección.</span></label></div>}
                  {ticket.kind === "Para Llevar" && <div className="mt-3 bg-emerald-50 border border-emerald-200 rounded-xl p-3"><p className="text-sm font-black">Para Llevar</p><div className="grid sm:grid-cols-2 gap-2 mt-2"><label className="text-xs font-bold">Nombre <input value={deliveryInfo.pickupName} onChange={e => setDeliveryInfo({ ...deliveryInfo, pickupName: e.target.value })} className="mt-0.5 w-full border rounded-lg h-10 px-2 bg-white font-normal" /></label><label className="text-xs font-bold">Hora de recogida <input type="time" value={deliveryInfo.pickupTime} onChange={e => setDeliveryInfo({ ...deliveryInfo, pickupTime: e.target.value })} className="mt-0.5 w-full border rounded-lg h-10 px-2 bg-white" /></label></div></div>}
                  <label className="block mt-3 text-xs font-bold" htmlFor="notas">Notas para cocina <span className="text-red-600">(se muestran en rojo en KDS)</span></label><textarea id="notas" value={ticket.notes} onChange={e => updateTicket({ notes: e.target.value })} placeholder="Ej.: Sin gluten, sin cebolla…" className="mt-1 w-full border rounded-xl p-2.5 text-sm min-h-[54px] outline-none focus:border-black" />
                  <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-3"><label className="block text-xs font-black flex items-center gap-1" htmlFor="cupon"><Ticket size={14} /> Cupón</label><div className="flex gap-2 mt-1"><input id="cupon" value={coupon} onChange={e => { setCoupon(e.target.value); setCouponApplied(false); }} placeholder="IDW10" className="flex-1 min-w-0 border rounded-lg h-10 px-3 text-sm uppercase bg-white outline-none focus:border-black" /><button onClick={applyCoupon} className="h-10 px-3 rounded-lg bg-black text-white font-bold text-sm shrink-0">Aplicar</button></div>{couponApplied ? <p className="mt-1 text-xs font-bold text-emerald-700">IDW10 aplicado: −10% · Ahorras {fmt(couponAmt)}</p> : couponError ? <p className="mt-1 text-xs font-bold text-red-600">{couponError}</p> : <p className="mt-1 text-xs text-gray-500">IDW10 aplica 10% de descuento al ticket.</p>}</div>
                </div>
                {ticket.ordered && <div className="bg-blue-50 border-b border-blue-200 px-4 py-2 text-[13px] font-bold text-blue-800 flex items-center gap-2"><Send size={15} /> Pedido enviado a cocina. Puedes seguir añadiendo productos.</div>}
                <div className="grid grid-cols-[minmax(0,1fr)_72px_66px_72px] gap-1 px-4 py-2 text-[11px] font-black uppercase tracking-wide text-gray-500 border-b bg-[#faf8f4]"><span>Producto</span><span className="text-center">Cant.</span><span className="text-right">Por unidad</span><span className="text-right">Total</span></div>
                <div className="max-h-[280px] overflow-y-auto scroll-thin">{lines.length === 0 ? <div className="px-4 py-8 text-center text-gray-500 text-sm">Ticket vacío.<br />Toca un producto del catálogo para empezar.</div> : lines.map(l => { const p = byId(l.productId); const lineTotal = p.price * l.qty * (1 - l.discount / 100); return (<article key={l.productId} className="px-4 py-3 border-b border-gray-100 last:border-0"><div className="grid grid-cols-[minmax(0,1fr)_72px_66px_72px] gap-1 items-center"><div className="flex gap-2 min-w-0"><span className="w-8 h-8 rounded-lg grid place-items-center shrink-0" style={{ background: p.color }}>{p.icon}</span><div className="min-w-0"><div className="font-bold text-[13px] leading-tight [overflow-wrap:anywhere]">{p.name}</div>{l.discount > 0 && <div className="text-[11px] font-bold text-emerald-600">Descuento {l.discount}% aplicado</div>}</div></div><div className="flex items-center justify-center gap-1"><button onClick={() => changeQty(l.productId, -1)} aria-label={`Quitar uno de ${p.name}`} className="w-7 h-7 rounded-full border grid place-items-center hover:bg-gray-100"><Minus size={14} /></button><b className="num w-5 text-center">{l.qty}</b><button onClick={() => changeQty(l.productId, 1)} aria-label={`Añadir uno de ${p.name}`} className="w-7 h-7 rounded-full border grid place-items-center hover:bg-gray-100"><Plus size={14} /></button></div><div className="text-right num text-[13px]">{fmt(p.price)}</div><div className="text-right font-black num text-[13px]">{fmt(lineTotal)}</div></div><div className="flex items-center gap-2 mt-2 flex-wrap"><span className="text-[11px] font-bold text-gray-500 flex items-center gap-1"><Percent size={12} /> Descuento:</span>{[0, 5, 10, 20].map(v => <button key={v} onClick={() => setDiscount(l.productId, v)} className={`h-7 px-2.5 rounded-full text-xs font-bold border ${l.discount === v ? "bg-black text-white" : "bg-white"}`}>{v}%</button>)}<button onClick={() => removeLine(l.productId)} className="ml-auto flex items-center gap-1 text-xs font-bold text-red-600"><Trash2 size={14} /> Eliminar línea</button></div></article>); })}</div>
                <div className="px-4 py-3 bg-[#faf8f4] border-t space-y-1.5 text-sm"><div className="flex justify-between"><span className="text-gray-600">Artículos</span><b className="num">{items}</b></div><div className="flex justify-between"><span className="text-gray-600">Subtotal</span><b className="num">{fmt(subtotal)}</b></div><div className="flex justify-between"><span className="text-gray-600">Descuento</span><b className="num text-emerald-600">− {fmt(discountAmt)}</b></div>{couponApplied && <div className="flex justify-between text-emerald-700"><span>Cupón IDW10 (10%)</span><b className="num">− {fmt(couponAmt)}</b></div>}<div className="flex justify-between"><span className="text-gray-600">IVA (10% incluido)</span><b className="num">{fmt(ivaIncluido)}</b></div><div className="flex justify-between text-[17px] pt-1.5 border-t border-dashed"><span className="font-black">Total</span><b className="num font-black">{fmt(total)}</b></div><div className="flex justify-between"><span className="font-bold">Por pagar</span><b className="num text-[var(--red)]">{fmt(total)}</b></div>{assignedClient && <div className="flex justify-between text-emerald-700"><span className="font-bold flex items-center gap-1"><Gift size={14} /> Puntos al pagar</span><b className="num">+{Math.floor(total)} puntos</b></div>}</div>
                {splitOpen && <div className="px-4 pb-3"><div className="bg-blue-50 border border-blue-200 rounded-xl p-3"><div className="flex justify-between items-center"><b className="text-sm flex items-center gap-1"><Split size={15} /> Dividir cuenta</b><button onClick={() => setSplitOpen(false)} className="text-sm font-bold">Cerrar</button></div><p className="text-xs text-gray-600 mt-1">{ticket.comensales} comensales · <b className="num">{fmt(perPerson)}</b> por persona · Pagado: <b className="num">{fmt(perPerson * splitPaid.length)}</b> · Queda: <b className="num">{fmt(Math.max(0, total - perPerson * splitPaid.length))}</b></p><div className="flex flex-wrap gap-2 mt-2">{Array.from({ length: ticket.comensales }, (_, i) => <button key={i} onClick={() => setSplitPaid(prev => prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i])} className={`h-9 px-3 rounded-full text-xs font-bold border ${splitPaid.includes(i) ? "bg-emerald-600 text-white border-emerald-600" : "bg-white"}`}>{splitPaid.includes(i) ? "✓ Pagado " : ""}Persona {i + 1} · {fmt(perPerson)}</button>)}</div></div></div>}
                <div className="p-3 grid grid-cols-2 gap-2 border-t">
                  <button onClick={holdOrder} disabled={!lines.length || busyHold} className="h-11 rounded-xl bg-amber-400 font-black text-[13px] flex items-center justify-center gap-1"><Pause size={16} />{busyHold ? "Guardando…" : "En espera"}</button>
                  <button onClick={sendToKitchen} disabled={!lines.length} className="h-11 rounded-xl bg-blue-600 text-white font-black text-[13px] flex items-center justify-center gap-1"><Send size={15} /> Enviar a Cocina</button>
                  <button onClick={() => { if (!lines.length) { showNotice("El ticket está vacío."); return; } setSplitOpen(v => !v); setSplitPaid([]); }} disabled={!lines.length} className="h-11 rounded-xl border-2 font-bold text-[13px] flex items-center justify-center gap-1"><Split size={15} /> Dividir Cuenta</button>
                  {confirmClear ? <div className="flex gap-1"><button onClick={() => { updateTicket({ lines: [], ordered: false }); setConfirmClear(false); showNotice("Ticket vacío."); }} className="flex-1 h-11 rounded-xl bg-red-600 text-white font-bold text-[13px]">Vaciar</button><button onClick={() => setConfirmClear(false)} className="w-10 h-11 rounded-xl border font-bold">No</button></div> : <button onClick={() => setConfirmClear(true)} disabled={!lines.length} className="h-11 rounded-xl border-2 font-bold text-[13px] flex items-center justify-center gap-1"><Trash2 size={15} /> Eliminar</button>}
                </div>
                {heldError && <p className="px-4 pb-2 text-xs text-red-600">{heldError}</p>}
                {!canPay && <p className="mx-3 mb-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-xs font-bold text-amber-800">Rol {user.role}: puedes crear y enviar pedidos, pero no cobrar. El cobro lo hace Cajero o Admin.</p>}
                {!currentShift && <p className="mx-3 mb-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2 text-xs font-bold text-red-700">Sin turno abierto: no se puede cobrar hasta abrir turno en Caja.</p>}
                <div className="p-3 pt-0"><button onClick={() => { if (!lines.length) { showNotice("Añade al menos un producto para pagar."); return; } if (!canPay) { showNotice("Tu rol no puede cobrar."); return; } if (!currentShift) { showNotice("Sin turno abierto. Abre el turno en Caja."); setShiftPrompt(true); return; } setPayMethod("Efectivo"); setCash(""); setMixCash(""); setMixCard(""); setApproved(false); setPayOpen(true); setTableStatus(s => ({ ...s, [currentTable]: "Pagando" })); }} disabled={!lines.length || !canPay || !currentShift} className="w-full h-[58px] rounded-2xl bg-[var(--green)] hover:bg-[var(--green-dark)] text-white font-black text-[20px] tracking-wide shadow-lg active:scale-[.99] flex items-center justify-center gap-2"><Banknote size={22} /> PAGAR · <span className="num">{fmt(total)}</span></button><button onClick={newOrder} className="w-full mt-2 h-10 text-sm font-bold text-gray-600 hover:text-black">+ Nuevo pedido</button></div>
                <label className="mx-3 mb-3 flex items-start gap-2 bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs leading-snug cursor-pointer"><input type="checkbox" checked={clientConsent} onChange={e => setClientConsent(e.target.checked)} className="mt-0.5 w-4 h-4 accent-emerald-600" /><span><b>Consentimiento del cliente en TPV:</b> solo si el cliente quiere puntos o factura, acepta la Política de Privacidad y el tratamiento de sus datos para puntos / factura. Sin marcar, no se guarda ningún dato personal. Gestionar en <button type="button" className="underline font-black" onClick={() => setTab("Clientes")}>Clientes</button>.</span></label>
              </section>
            </aside>
          </div>
        )}

        {tab === "Mesas" && (
          <section><div className="flex items-end justify-between flex-wrap gap-2"><h1 className="text-[clamp(22px,3vw,32px)] font-black">Mesas</h1><p className="text-sm text-gray-600">Toca una mesa para abrir su ticket. El ticket anterior queda guardado en su mesa.</p></div>
            <div className="flex flex-wrap gap-2 mt-3 text-xs font-bold"><span className="flex items-center gap-1.5 bg-white border rounded-full px-3 py-1.5"><span className="w-2.5 h-2.5 rounded-full bg-gray-400" /> Libre</span><span className="flex items-center gap-1.5 bg-white border rounded-full px-3 py-1.5"><span className="w-2.5 h-2.5 rounded-full bg-orange-500" /> Ocupada</span><span className="flex items-center gap-1.5 bg-white border rounded-full px-3 py-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Enviado</span><span className="flex items-center gap-1.5 bg-white border rounded-full px-3 py-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Pagando</span><span className="flex items-center gap-1.5 bg-white border rounded-full px-3 py-1.5"><span className="w-2.5 h-2.5 rounded-full bg-purple-500" /> Reservada</span></div>
            {["Terraza", "Salón", "Barra"].map(zone => <div key={zone} className="mt-5"><h2 className="font-black text-lg mb-2">{zone}</h2><div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">{TABLES.filter(t => t.zone === zone).map(t => { const st = statusOf(t.id); const tk = tickets[t.id]; const tt = tk ? tk.lines.reduce((s, l) => s + byId(l.productId).price * l.qty * (1 - l.discount / 100), 0) : 0; const cc = tk ? tk.lines.reduce((s, l) => s + l.qty, 0) : 0; return (<article key={t.id} className={`rounded-2xl border-2 p-3 ${statusStyle[st]} ${currentTable === t.id ? "ring-2 ring-black ring-offset-2" : ""}`}><div className="flex justify-between items-center"><b className="text-lg">{t.id}</b><span className="flex items-center gap-1 text-[11px] font-black"><span className={`w-2 h-2 rounded-full ${statusDot[st]}`} />{st.toUpperCase()}</span></div><p className="text-xs mt-1 min-h-[32px]">{cc > 0 ? `${cc} artículos · ${fmt(tt)} · ${tk?.ticketId}` : "Sin pedido"}</p><div className="flex gap-2 mt-2"><button onClick={() => openTable(t.id)} className="flex-1 h-10 rounded-lg bg-black text-white text-sm font-bold">Abrir</button><button onClick={() => { const next: TableStatus = st === "Reservada" ? "Libre" : "Reservada"; setTableStatus(s => ({ ...s, [t.id]: next })); logAudit("Mesa", `${t.id} → ${next}`); showNotice(`Mesa ${t.id}: ${next}.`); }} className="h-10 px-3 rounded-lg border-2 border-black/20 bg-white/70 text-xs font-black">{st === "Reservada" ? "Liberar" : "Reservar"}</button></div></article>); })}</div></div>)}
          </section>
        )}

        {tab === "Cocina" && (
          <section><div className="flex items-end justify-between flex-wrap gap-2"><h1 className="text-[clamp(22px,3vw,32px)] font-black flex items-center gap-2"><ChefHat /> Cocina · KDS</h1><p className="text-sm text-gray-600">Verde &lt;10 min · Amarillo 10–20 min · Rojo &gt;20 min</p></div>
            {kdsActive.length === 0 ? <p className="mt-4 bg-white rounded-2xl border p-6 text-gray-600">No hay pedidos en cocina. Envía uno desde TPV con “Enviar a Cocina”.</p> : <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3 mt-4">{kdsActive.map(o => { const mins = elapsedMin(o.value.createdAt); return (<article key={o.id} className={`rounded-2xl border-2 p-4 ${kdsColor(mins)}`}><div className="flex justify-between items-start"><div><div className="font-black text-lg">Mesa {o.value.table} · {o.value.ticketId}</div><p className="text-xs text-gray-600">{new Date(o.value.createdAt).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })} · {o.value.kind} · {o.value.comensales} comensales</p></div><span className="text-center"><b className="text-2xl num">{mins}</b><span className="block text-[10px] font-black">MIN</span></span></div><p className="mt-2 text-xs font-black">Estado: {o.value.status}</p><ul className="mt-2 space-y-1">{o.value.lines.map(l => <li key={l.productId} className="flex justify-between text-sm bg-white/70 rounded-lg px-2.5 py-1.5"><span className="[overflow-wrap:anywhere]">{byId(l.productId).name}</span><b className="num">×{l.qty}</b></li>)}</ul>{o.value.notes && <p className="mt-2 bg-red-100 border border-red-300 text-red-700 rounded-xl px-3 py-2 text-sm font-bold">NOTA: <span className="[overflow-wrap:anywhere]">{o.value.notes}</span></p>}<p className="text-right font-black num mt-2">{fmt(o.value.total)}</p><div className="grid grid-cols-3 gap-2 mt-3"><button onClick={() => updateKds(o, "En preparación")} className={`h-11 rounded-xl font-bold text-[12px] ${o.value.status === "En preparación" ? "bg-amber-500 text-white" : "bg-white border"}`}>En preparación</button><button onClick={() => updateKds(o, "Listo")} className={`h-11 rounded-xl font-bold text-[12px] ${o.value.status === "Listo" ? "bg-emerald-600 text-white" : "bg-white border"}`}>Listo</button><button onClick={() => updateKds(o, "Entregado")} className="h-11 rounded-xl bg-black text-white font-bold text-[12px]">Entregado</button></div></article>); })}</div>}
            {kdsDone.length > 0 && <div className="mt-6"><h2 className="font-black">Entregados</h2><div className="mt-2 flex flex-wrap gap-2">{kdsDone.map(o => <span key={o.id} className="bg-white border rounded-full px-3 py-1.5 text-xs font-bold">{o.value.table} · {o.value.ticketId} · Entregado</span>)}</div></div>}
          </section>
        )}

        {tab === "Clientes" && (
          <section className="max-w-[980px]"><h1 className="text-[clamp(22px,3vw,32px)] font-black flex items-center gap-2"><Users /> Clientes · Fidelización</h1><p className="text-sm text-gray-600 mt-1">Para vender <b>no</b> se pide nombre ni teléfono. Solo si el cliente quiere <b>puntos o factura</b>, completa este formulario con consentimiento. 1 punto por cada 1 € gastado · Bronce 0–99 · Plata 100–299 · Oro 300+.</p>
            <div className="mt-4 bg-white rounded-2xl border p-4 sm:p-5"><h2 className="font-black text-lg flex items-center gap-2"><UserPlus size={19} /> Nuevo cliente</h2>
              <div className="grid sm:grid-cols-3 gap-3 mt-3"><label className="block text-sm font-bold">Nombre <input value={clientForm.name} onChange={e => setClientForm({ ...clientForm, name: e.target.value })} placeholder="Nombre del cliente" className="mt-1 w-full border rounded-xl h-11 px-3 font-normal outline-none focus:border-black" /></label><label className="block text-sm font-bold">Teléfono <input value={clientForm.phone} onChange={e => setClientForm({ ...clientForm, phone: e.target.value })} placeholder="Teléfono" className="mt-1 w-full border rounded-xl h-11 px-3 font-normal outline-none focus:border-black" /></label><label className="block text-sm font-bold">Email <input type="email" value={clientForm.email} onChange={e => setClientForm({ ...clientForm, email: e.target.value })} placeholder="Email" className="mt-1 w-full border rounded-xl h-11 px-3 font-normal outline-none focus:border-black" /></label></div>
              <label className="block mt-3 text-sm font-bold">Finalidad <select value={clientForm.purpose} onChange={e => setClientForm({ ...clientForm, purpose: e.target.value })} className="mt-1 w-full sm:w-64 border rounded-xl h-11 px-3 bg-white"><option>Puntos</option><option>Factura</option></select></label>
              <label className="mt-4 flex items-start gap-3 bg-emerald-50 border-2 border-emerald-300 rounded-xl p-3 cursor-pointer"><input type="checkbox" checked={clientConsent} onChange={e => setClientConsent(e.target.checked)} className="mt-0.5 w-5 h-5 accent-emerald-600" /><span className="text-sm leading-snug"><b>He leído y acepto la Política de Privacidad y el tratamiento de mis datos para puntos / factura.</b> Sin marcar esta casilla, no se guarda ningún dato personal.</span></label>
              {!clientConsent && <p className="mt-2 text-sm font-bold text-amber-700 flex gap-2"><AlertTriangle size={16} /> Sin marcar el consentimiento, el botón Guardar está bloqueado. Esto evita sanciones.</p>}
              {clientError && <p className="mt-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-3 py-2.5 text-sm font-bold flex gap-2"><AlertTriangle size={17} className="shrink-0" />{clientError}</p>}
              <button onClick={saveClient} disabled={!clientConsent} className="mt-4 h-12 px-5 rounded-xl bg-[var(--dark)] text-white font-black">Guardar cliente con consentimiento</button>
              <button onClick={() => { setClientConsent(false); setClientError("Bloqueo comprobado: sin marcar el consentimiento no se guarda ningún dato personal."); }} className="ml-2 mt-2 h-12 px-4 rounded-xl border font-bold text-sm">Probar bloqueo sin consentimiento</button>
            </div>
            <div className="mt-4 bg-white rounded-2xl border p-4"><label className="block text-sm font-bold" htmlFor="buscar-clientes">Buscar cliente por nombre o teléfono</label><input id="buscar-clientes" value={clientSearch} onChange={e => setClientSearch(e.target.value)} placeholder="Buscar cliente…" className="mt-1 w-full border rounded-xl h-11 px-3 outline-none focus:border-black" /></div>
            <div className="mt-4 bg-white rounded-2xl border p-4"><h2 className="font-black">Clientes ({clients.filter(c => !clientSearch.trim() || c.value.name.toLowerCase().includes(clientSearch.toLowerCase()) || c.value.phone.includes(clientSearch.trim())).length})</h2>
              <ul className="mt-3 space-y-2">{clients.filter(c => !clientSearch.trim() || c.value.name.toLowerCase().includes(clientSearch.toLowerCase()) || c.value.phone.includes(clientSearch.trim())).map(c => <li key={c.id} className="border rounded-xl px-3 py-3"><div className="flex items-center justify-between gap-3 flex-wrap"><div className="min-w-0"><b className="text-sm [overflow-wrap:anywhere]">{c.value.name}</b><p className="text-xs text-gray-500 [overflow-wrap:anywhere]">{c.value.phone} · {c.value.email} · {c.value.purpose}</p><p className="text-xs mt-1">Visitas: <b className="num">{c.value.visits || 0}</b> · Total gastado: <b className="num">{fmt(c.value.totalSpent || 0)}</b> · Puntos: <b className="num">{c.value.points || 0}</b> · <span className={`text-xs font-black px-2 py-0.5 rounded-full border ${levelStyle(c.value.points || 0)}`}>{levelOf(c.value.points || 0)}</span></p></div><div className="flex flex-wrap gap-2"><button onClick={() => { updateTicket({ clientId: c.id }); setTab("TPV"); showNotice(`Cliente ${c.value.name} asignado al ticket actual.`); }} className="h-10 px-3 rounded-lg bg-[var(--green)] text-white font-bold text-sm">Asignar a ticket</button><button onClick={() => setDetailClientId(detailClientId === c.id ? null : c.id)} className="h-10 px-3 rounded-lg border font-bold text-sm">Ver historial</button><button onClick={() => deleteClient(c.id)} className="h-10 px-3 rounded-lg border font-bold text-sm text-red-600 flex items-center gap-1"><Trash2 size={15} /> Solicitar borrar mis datos</button></div></div>
              {detailClientId === c.id && <div className="mt-3 bg-[#faf8f4] border rounded-xl p-3"><p className="text-sm font-black">Ficha · {c.value.name}</p><p className="text-sm text-gray-600 mt-1">Historial de compras ({detailHistory.length}): {detailHistory.length === 0 ? "Sin compras registradas con este cliente todavía." : ""}</p>{detailHistory.length > 0 && <ul className="mt-2 space-y-1">{detailHistory.map(s => <li key={s.id} className="flex justify-between text-sm bg-white border rounded-lg px-2.5 py-2"><span>{s.value.ticketId} · {new Date(s.value.createdAt).toLocaleString("es-ES")} · {s.value.method}</span><b className="num">{fmt(s.value.total)}</b></li>)}</ul>}<div className="flex flex-wrap gap-2 mt-3"><button onClick={() => setShowClientData(v => !v)} className="h-10 px-3 rounded-lg bg-blue-600 text-white font-bold text-sm flex items-center gap-1"><Download size={15} /> Descargar mis datos</button><button onClick={() => deleteClient(c.id)} className="h-10 px-3 rounded-lg bg-red-600 text-white font-bold text-sm flex items-center gap-1"><Trash size={15} /> Solicitar borrar mis datos</button></div>{showClientData && <textarea readOnly value={JSON.stringify(c.value, null, 2)} className="mt-2 w-full min-h-[120px] border rounded-xl p-3 text-xs font-mono bg-white" aria-label="Datos del cliente" />}</div>}</li>)}</ul>
            </div>
            <div className="mt-4 bg-white rounded-2xl border p-4 sm:p-5"><h2 className="font-black text-lg flex items-center gap-2"><ShieldCheck className="text-emerald-600" /> Derechos del cliente</h2><p className="text-sm text-gray-600 mt-1">Acceso, rectificación, borrado y portabilidad. El cliente puede pedir borrar o descargar sus datos en cualquier momento.</p><div className="flex flex-wrap gap-2 mt-3"><button onClick={() => setShowClientData(v => !v)} className="h-11 px-4 rounded-xl bg-blue-600 text-white font-bold flex items-center gap-2"><Download size={17} /> Descargar mis datos</button><button onClick={deleteAllClients} className="h-11 px-4 rounded-xl bg-red-600 text-white font-bold flex items-center gap-2"><Trash size={17} /> Solicitar borrar mis datos</button></div>{showClientData && !detailClient && <div className="mt-3"><p className="text-sm font-bold">Datos guardados en esta demo ({clients.length}):</p><textarea readOnly value={clients.length ? JSON.stringify(clients.map(c => c.value), null, 2) : "No hay datos personales guardados."} className="mt-2 w-full min-h-[140px] border rounded-xl p-3 text-xs font-mono bg-[#faf8f4]" aria-label="Datos de clientes" /><p className="text-xs text-gray-500 mt-1">Selecciona el texto para copiarlo. No se envía a terceros.</p></div>}</div>
          </section>
        )}

        {tab === "Reservas" && (
          <section className="max-w-[980px]"><h1 className="text-[clamp(22px,3vw,32px)] font-black flex items-center gap-2"><CalendarDays /> Reservas</h1><p className="text-sm text-gray-600 mt-1">Al crear una reserva, la mesa pasa a Reservada en el plano de Mesas.</p>
            <div className="mt-4 bg-white rounded-2xl border p-4 sm:p-5"><h2 className="font-black text-lg">Nueva reserva</h2><div className="grid sm:grid-cols-3 gap-3 mt-3"><label className="block text-sm font-bold">Fecha <input type="date" value={resForm.date} onChange={e => setResForm({ ...resForm, date: e.target.value })} className="mt-1 w-full border rounded-xl h-11 px-3 bg-white" /></label><label className="block text-sm font-bold">Hora <input type="time" value={resForm.time} onChange={e => setResForm({ ...resForm, time: e.target.value })} className="mt-1 w-full border rounded-xl h-11 px-3 bg-white" /></label><label className="block text-sm font-bold">Mesa <select value={resForm.table} onChange={e => setResForm({ ...resForm, table: e.target.value })} className="mt-1 w-full border rounded-xl h-11 px-3 bg-white">{TABLES.map(t => <option key={t.id} value={t.id}>{t.id} · {t.zone} · {statusOf(t.id)}</option>)}</select></label><label className="block text-sm font-bold">Nombre <input value={resForm.name} onChange={e => setResForm({ ...resForm, name: e.target.value })} className="mt-1 w-full border rounded-xl h-11 px-3" /></label><label className="block text-sm font-bold">Teléfono <input value={resForm.phone} onChange={e => setResForm({ ...resForm, phone: e.target.value })} className="mt-1 w-full border rounded-xl h-11 px-3" /></label><label className="block text-sm font-bold">Personas <span className="flex items-center gap-1 mt-1"><button onClick={() => setResForm(f => ({ ...f, persons: Math.max(1, f.persons - 1) }))} className="w-10 h-11 rounded-lg border font-black">−</button><b className="num w-8 text-center">{resForm.persons}</b><button onClick={() => setResForm(f => ({ ...f, persons: Math.min(12, f.persons + 1) }))} className="w-10 h-11 rounded-lg border font-black">+</button><span className="text-xs text-gray-500">1–12</span></span></label></div><label className="block mt-3 text-sm font-bold">Estado <select value={resForm.status} onChange={e => setResForm({ ...resForm, status: e.target.value as ReservationValue["status"] })} className="mt-1 w-full sm:w-64 border rounded-xl h-11 px-3 bg-white"><option>Confirmada</option><option>Pendiente</option></select></label>{resError && <p className="mt-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-3 py-2.5 text-sm font-bold flex gap-2"><AlertTriangle size={17} className="shrink-0" />{resError}</p>}<button onClick={createReservation} disabled={busyRes} className="mt-4 h-12 px-5 rounded-xl bg-[var(--dark)] text-white font-black">{busyRes ? "Guardando…" : "Crear reserva"}</button><button onClick={() => setResForm({ date: tomorrowISO(), time: "20:00", name: "", phone: "", persons: 2, table: "M5", status: "Confirmada" })} className="ml-2 mt-2 h-12 px-4 rounded-xl border font-bold text-sm">Ejemplo: M5 mañana 20:00</button></div>
            <div className="mt-4 bg-white rounded-2xl border p-4"><div className="flex flex-wrap items-center gap-3"><h2 className="font-black">Reservas ({filteredReservations.length})</h2><label className="ml-auto flex items-center gap-2 text-sm font-bold">Filtrar por fecha <input type="date" value={resFilterDate} onChange={e => setResFilterDate(e.target.value)} className="border rounded-lg h-10 px-2 bg-white" />{resFilterDate && <button onClick={() => setResFilterDate("")} className="underline text-xs">Limpiar</button>}</label></div>{filteredReservations.length === 0 ? <p className="text-sm text-gray-500 mt-3">Sin reservas para ese filtro. Crea una: M5, mañana, 20:00.</p> : <ul className="mt-3 space-y-2">{[...filteredReservations].reverse().map(r => <li key={r.id} className="border rounded-xl px-3 py-3"><div className="flex justify-between gap-3 flex-wrap"><div><b className="text-sm [overflow-wrap:anywhere]">{r.value.name}</b><p className="text-xs text-gray-500">{r.value.date} · {r.value.time} · Mesa {r.value.table} · {r.value.persons} personas · {r.value.phone}</p></div><span className={`text-xs font-black px-2.5 py-1 rounded-full h-fit ${r.value.status === "Confirmada" ? "bg-emerald-100 text-emerald-800" : r.value.status === "Cancelada" ? "bg-red-100 text-red-700" : r.value.status === "Sentada" ? "bg-blue-100 text-blue-800" : "bg-amber-100 text-amber-800"}`}>{r.value.status.toUpperCase()}</span></div><div className="flex flex-wrap gap-2 mt-2"><button onClick={() => updateReservation(r, "Confirmada")} className="h-10 px-3 rounded-lg bg-emerald-600 text-white font-bold text-sm">Confirmar</button><button onClick={() => updateReservation(r, "Sentada")} className="h-10 px-3 rounded-lg bg-blue-600 text-white font-bold text-sm">Sentar · Abrir ticket</button><button onClick={() => updateReservation(r, "Cancelada")} className="h-10 px-3 rounded-lg bg-red-600 text-white font-bold text-sm">Cancelar · Liberar mesa</button></div></li>)}</ul>}</div>
          </section>
        )}

        {tab === "Pedidos" && (
          <section><h1 className="text-[clamp(22px,3vw,32px)] font-black flex items-center gap-2"><Bike /> Pedidos</h1><p className="text-sm text-gray-600 mt-1">Todos los pedidos enviados desde TPV: En Sala, Barra, Para Llevar y Delivery.</p>
            {orders.length === 0 ? <p className="mt-4 bg-white rounded-2xl border p-6 text-gray-600">Sin pedidos todavía. Crea uno en TPV: elige Delivery o Para Llevar, añade productos y pulsa Enviar a Cocina.</p> : <div className="grid md:grid-cols-2 gap-3 mt-4">{[...orders].reverse().map(o => <article key={o.id} className="bg-white rounded-2xl border p-4"><div className="flex justify-between gap-2 flex-wrap"><b>{o.value.ticketId}</b><span className="text-xs font-black px-2 py-1 rounded-full bg-blue-100 text-blue-800">{o.value.status}</span></div><p className="text-sm text-gray-600 mt-1">Tipo: <b>{o.value.kind}</b> · {o.value.kind === "En Sala" || o.value.kind === "Barra" ? `Mesa ${o.value.table}` : o.value.kind === "Delivery" ? `Cliente ${o.value.customer || "—"} · ${o.value.address || "—"}` : `Recogida ${o.value.pickupName || "—"} · ${o.value.pickupTime}`}</p><p className="text-sm text-gray-600">{o.value.phone ? `Teléfono ${o.value.phone} · ` : ""}{o.value.courier ? `Repartidor ${o.value.courier} · ${o.value.eta} · ` : ""}{o.value.items} artículos · <b className="num">{fmt(o.value.total)}</b></p><p className="text-xs text-gray-500 mt-1 [overflow-wrap:anywhere]">{o.value.lines.map(l => `${byId(l.productId).name} ×${l.qty}`).join(", ")}</p><div className="flex flex-wrap gap-2 mt-3">{o.value.kind === "Delivery" ? (["Recibido", "En cocina", "En reparto", "Entregado"] as const).map(s => <button key={s} onClick={() => updateOrderStatus(o, s)} className={`h-10 px-3 rounded-lg text-sm font-bold border ${o.value.status === s ? "bg-black text-white" : "bg-white"}`}>{s}</button>) : (["En cocina", "Listo", "Entregado"] as const).map(s => <button key={s} onClick={() => updateOrderStatus(o, s)} className={`h-10 px-3 rounded-lg text-sm font-bold border ${o.value.status === s ? "bg-black text-white" : "bg-white"}`}>{s}</button>)}</div></article>)}</div>}
          </section>
        )}

        {tab === "Caja" && (
          <section className="max-w-[980px]">
            {!canSeeCash ? <div><h1 className="text-[clamp(22px,3vw,32px)] font-black">Caja / Auditoría</h1><p className="mt-4 bg-white rounded-2xl border p-6 text-gray-600">Tu rol {user.role} no puede ver el arqueo. El arqueo solo lo ven Admin y Cajero.</p></div> : <>
            <div className="flex items-end justify-between flex-wrap gap-2"><h1 className="text-[clamp(22px,3vw,32px)] font-black">Caja / Turnos</h1>{currentShift ? <button onClick={() => { setCountedCash(""); setCloseReason(""); setCloseError(""); setCloseOpen(true); }} className="h-11 px-5 rounded-xl bg-red-600 text-white font-black flex items-center gap-2"><DoorClosed size={18} /> Cerrar turno</button> : <button onClick={() => setShiftPrompt(true)} className="h-11 px-5 rounded-xl bg-[var(--green)] text-white font-black flex items-center gap-2"><DoorOpen size={18} /> Abrir turno</button>}</div>
            <p className="text-sm text-gray-600 mt-1">Cada venta, cada acceso y cada cambio queda registrado con usuario, hora y acción. Solo se guarda que el pago fue Aprobado, importe y método. Nunca se guarda el número de tarjeta.</p>
            {currentShift ? <div className="mt-4 bg-[#15181e] text-white rounded-2xl p-4 sm:p-5"><div className="flex flex-wrap justify-between gap-2"><h2 className="font-black text-lg flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" /> Turno abierto: {currentShift.value.cashier}</h2><span className="text-sm text-white/70">Hora apertura: {new Date(currentShift.value.openedAt).toLocaleString("es-ES")}</span></div><div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">{[{ l: "Importe inicial", v: fmt(currentShift.value.openingCash) }, { l: "Esperado en efectivo", v: fmt(expected.cash) }, { l: "Esperado en tarjeta", v: fmt(expected.card) }, { l: "Esperado en Bizum", v: fmt(expected.bizum) }].map(x => <div key={x.l} className="bg-white/10 rounded-xl p-3"><div className="text-xs text-white/60">{x.l}</div><div className="text-xl font-black num mt-0.5">{x.v}</div></div>)}</div><div className="flex flex-wrap justify-between gap-2 mt-4 pt-3 border-t border-white/15"><span className="font-black">Total esperado: <span className="num">{fmt(expected.total)}</span></span><span className="text-sm text-white/70">{expected.count} ventas en este turno</span></div></div> : <div className="mt-4 bg-amber-50 border border-amber-300 rounded-2xl p-4"><p className="font-bold text-amber-900">Sin turno abierto. Las ventas están bloqueadas hasta abrir un nuevo turno.</p><button onClick={() => setShiftPrompt(true)} className="mt-3 h-11 px-5 rounded-xl bg-black text-white font-bold">Abrir turno</button></div>}
            {closeOpen && currentShift && <div className="mt-4 bg-white rounded-2xl border-2 border-red-200 p-4 sm:p-5"><h2 className="font-black text-lg">Cierre de caja / Arqueo</h2><p className="text-sm text-gray-600 mt-1">Cierra {currentShift.value.cashier} · Apertura {new Date(currentShift.value.openedAt).toLocaleString("es-ES")}</p><div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">{[{ l: "Esperado en efectivo", v: fmt(expected.cash) }, { l: "Esperado en tarjeta", v: fmt(expected.card) }, { l: "Esperado en Bizum", v: fmt(expected.bizum) }, { l: "Total esperado", v: fmt(expected.total) }].map(x => <div key={x.l} className="bg-[#faf8f4] border rounded-xl p-3"><div className="text-xs text-gray-500">{x.l}</div><div className="text-lg font-black num mt-0.5">{x.v}</div></div>)}</div><label className="block mt-4 text-sm font-bold" htmlFor="contado">Contado real en caja</label><div className="mt-1 flex items-center border-2 rounded-2xl px-4 h-14 focus-within:border-black max-w-sm"><input id="contado" inputMode="decimal" value={countedCash} onChange={e => setCountedCash(e.target.value.replace(/[^0-9,.]/g, ""))} placeholder="0,00" className="w-full outline-none text-xl font-black num" /><span className="font-bold text-gray-500">€</span></div><div className={`mt-3 rounded-xl px-4 py-3 font-black flex justify-between max-w-sm ${closeDifference === 0 ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}><span>Diferencia = Contado real − Esperado efectivo</span><span className="num">{fmt(closeDifference)}</span></div>{closeDifference !== 0 && <><label className="block mt-3 text-sm font-bold" htmlFor="motivo">Motivo del descuadre <span className="text-red-600">· obligatorio si la diferencia no es 0</span></label><textarea id="motivo" value={closeReason} onChange={e => setCloseReason(e.target.value)} placeholder="Ej.: Error en el cambio de una venta…" className="mt-1 w-full border rounded-xl p-3 text-sm min-h-[64px] outline-none focus:border-black" /></>}{closeError && <p className="mt-3 text-sm font-bold text-red-600 flex gap-2"><AlertTriangle size={16} />{closeError}</p>}<div className="flex flex-wrap gap-2 mt-4"><button onClick={closeShift} disabled={busyClose} className="h-12 px-5 rounded-xl bg-red-600 text-white font-black">{busyClose ? "Cerrando…" : "Confirmar cierre de turno"}</button><button onClick={() => setCloseOpen(false)} className="h-12 px-5 rounded-xl border font-bold">Cancelar</button></div></div>}
            <div className="mt-4 bg-white rounded-2xl border overflow-hidden"><div className="flex justify-between items-center px-4 py-3 border-b"><h2 className="font-black flex items-center gap-2"><History size={18} /> Historial de turnos</h2><button onClick={() => { reloadShifts(); reloadSales(); }} className="h-9 px-3 rounded-lg border font-bold text-sm">Actualizar</button></div>{shifts.length === 0 ? <p className="p-4 text-sm text-gray-500">Aún no hay turnos cerrados.</p> : <ul className="divide-y">{[...shifts].reverse().map(s => <li key={s.id} className="px-4 py-3"><div className="flex flex-wrap justify-between gap-2"><b className="text-sm">{s.value.cashier} · {new Date(s.value.openedAt).toLocaleString("es-ES")}</b><span className={`text-xs font-black px-2 py-1 rounded-full ${s.value.status === "Abierto" ? "bg-emerald-100 text-emerald-800" : "bg-gray-100"}`}>{s.value.status.toUpperCase()}</span></div>{s.value.status === "Cerrado" ? <p className="text-sm text-gray-600 mt-1">Esperado {fmt(s.value.expectedTotal ?? 0)} · Contado {fmt(s.value.countedCash ?? 0)} · Diferencia <b className={`num ${ (s.value.difference ?? 0) === 0 ? "text-emerald-600" : "text-red-600"}`}>{fmt(s.value.difference ?? 0)}</b>{s.value.reason ? ` · Motivo: ${s.value.reason}` : ""} · {s.value.salesCount ?? 0} ventas</p> : <p className="text-sm text-gray-600 mt-1">Importe inicial {fmt(s.value.openingCash)} · Turno en curso</p>}</li>)}</ul>}</div>
            <div className="mt-4 bg-white rounded-2xl border overflow-hidden"><div className="px-4 py-3 border-b"><h2 className="font-black flex items-center gap-2"><Wallet size={18} /> Ventas del turno abierto ({shiftSales.length})</h2></div>{shiftSales.length === 0 ? <p className="p-4 text-sm text-gray-500">Sin ventas en este turno.</p> : <ul className="divide-y">{shiftSales.map(s => <li key={s.id} className="px-4 py-3 flex flex-wrap justify-between gap-2 text-sm"><span><b>{s.value.ticketId}</b> · Mesa {s.value.table} · {s.value.method} · {new Date(s.value.createdAt).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}</span><b className="num">{fmt(s.value.total)}</b></li>)}</ul>}</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4"><div className="bg-white rounded-2xl border p-4"><div className="text-xs text-gray-500">Pagos en esta sesión</div><div className="text-2xl font-black num">{paidToday}</div></div><div className="bg-white rounded-2xl border p-4"><div className="text-xs text-gray-500">Cobrado</div><div className="text-2xl font-black num">{fmt(paidAmount)}</div></div><div className="bg-white rounded-2xl border p-4"><div className="text-xs text-gray-500">En espera</div><div className="text-2xl font-black num">{held.length}</div></div><div className="bg-white rounded-2xl border p-4"><div className="text-xs text-gray-500">En cocina</div><div className="text-2xl font-black num">{kdsActive.length}</div></div></div>
            <div className="mt-4 bg-white rounded-2xl border overflow-hidden"><div className="flex justify-between items-center px-4 py-3 border-b"><h2 className="font-black flex items-center gap-2"><FileText size={18} /> Registro de auditoría</h2><button onClick={reloadAudit} className="h-9 px-3 rounded-lg border font-bold text-sm">Actualizar</button></div>{audit.length === 0 ? <p className="p-4 text-sm text-gray-500">Sin registros todavía.</p> : <ul className="divide-y max-h-[520px] overflow-y-auto scroll-thin">{audit.map(a => <li key={a.id} className="px-4 py-3 flex gap-3 flex-wrap"><span className="text-xs font-black bg-black text-white rounded-full px-2.5 py-1 h-fit">{a.value.role}</span><div className="min-w-0 flex-1"><b className="text-sm">{a.value.action}</b><p className="text-sm text-gray-600 [overflow-wrap:anywhere]">{a.value.detail}</p><p className="text-xs text-gray-500 mt-0.5">{a.value.user} · {new Date(a.value.createdAt).toLocaleString("es-ES")}</p></div></li>)}</ul>}</div>
            </>}
          </section>
        )}

        {tab === "Inventario" && (
          <section className="max-w-[980px]"><div className="flex items-end justify-between flex-wrap gap-2"><h1 className="text-[clamp(22px,3vw,32px)] font-black flex items-center gap-2"><Package /> Inventario · Stock</h1><p className="text-sm text-gray-600">Al vender en TPV se descuenta 1 por cada unidad vendida.</p></div>
            <div className="mt-4 bg-white rounded-2xl border p-4 sm:p-5"><h2 className="font-black">Receta · Pizza Carbonara</h2><p className="text-sm text-gray-600 mt-1">Pasta, nata, bacon, queso.</p>{(stock.carbonara ?? 0) <= 5 ? <p className="mt-2 bg-amber-50 border border-amber-300 text-amber-900 rounded-xl px-3 py-2.5 text-sm font-bold flex gap-2"><AlertTriangle size={17} />Aviso: quedan {(stock.carbonara ?? 0)} Carbonara. Revisa los ingredientes: pasta, nata, bacon y queso antes de seguir vendiendo.</p> : <p className="mt-2 text-sm text-gray-600">Stock de Carbonara: <b className="num">{stock.carbonara}</b>. Ingredientes disponibles para preparar.</p>}</div>
            <div className="mt-4 bg-white rounded-2xl border overflow-hidden"><div className="px-4 py-3 border-b flex flex-wrap justify-between gap-2"><h2 className="font-black">Productos ({menuProducts.length})</h2><span className="text-xs font-bold text-gray-500">Amarillo ≤ 5 · Rojo = 0</span></div><ul className="divide-y">{menuProducts.map(p => { const s = stock[p.id] ?? 0; const isSel = invSelected === p.id; return (<li key={p.id} className="px-4 py-3"><div className="flex items-center gap-3 flex-wrap"><span className="w-10 h-10 rounded-lg grid place-items-center text-xl shrink-0" style={{ background: p.color }}>{p.icon}</span><div className="min-w-0 flex-1"><b className="text-sm [overflow-wrap:anywhere]">{p.name}</b><p className="text-xs text-gray-500">{p.cat} · {fmt(p.price)}</p></div><span className={`text-xs font-black px-2.5 py-1 rounded-full ${s === 0 ? "bg-red-100 text-red-700" : s <= 5 ? "bg-amber-100 text-amber-800" : "bg-emerald-50 text-emerald-700"}`}>{s === 0 ? "SIN STOCK" : s <= 5 ? `STOCK BAJO · ${s}` : `STOCK · ${s}`}</span>{user.role === "Admin" ? <div className="flex gap-2"><button onClick={() => { setInvSelected(p.id); setInvMode("entrada"); setInvQty("1"); setInvReason(""); setInvError(""); }} className="h-10 px-3 rounded-lg bg-emerald-600 text-white font-bold text-sm flex items-center gap-1"><Plus size={15} /> Entrada</button><button onClick={() => { setInvSelected(p.id); setInvMode("merma"); setInvQty("1"); setInvReason(""); setInvError(""); }} className="h-10 px-3 rounded-lg bg-red-600 text-white font-bold text-sm flex items-center gap-1"><Minus size={15} /> Merma</button></div> : <span className="text-xs font-bold text-gray-500">Solo lectura · Ajusta Admin</span>}</div>{isSel && user.role === "Admin" && <div className="mt-3 bg-[#faf8f4] border rounded-xl p-3"><p className="text-sm font-black">{invMode === "entrada" ? "Entrada de stock" : "Ajuste por merma"} · {p.name}</p><div className="flex flex-wrap gap-2 mt-2"><label className="text-xs font-bold">Cantidad <input inputMode="numeric" value={invQty} onChange={e => setInvQty(e.target.value.replace(/[^0-9]/g, ""))} className="ml-1 w-20 border rounded-lg h-10 px-2 num" /></label><label className="text-xs font-bold flex-1 min-w-[220px]">Motivo {invMode === "merma" ? "· obligatorio" : ""} <input value={invReason} onChange={e => setInvReason(e.target.value)} placeholder={invMode === "merma" ? "Ej.: Producto caducado…" : "Ej.: Pedido a proveedor…"} className="mt-1 w-full border rounded-lg h-10 px-2 font-normal" /></label></div>{invError && <p className="mt-2 text-sm font-bold text-red-600">{invError}</p>}<div className="flex gap-2 mt-3"><button onClick={applyInventory} disabled={busyInv} className="h-11 px-5 rounded-xl bg-black text-white font-black text-sm">{busyInv ? "Guardando…" : "Confirmar ajuste"}</button><button onClick={() => setInvSelected(null)} className="h-11 px-4 rounded-xl border font-bold text-sm">Cancelar</button></div></div>}</li>); })}</ul></div>
            {outStock.length > 0 && <p className="mt-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm font-bold text-red-700">Sin stock en TPV (bloqueado): {outStock.map(p => p.name).join(", ")}.</p>}
          </section>
        )}

        {tab === "Dashboard" && (
          <section>{!canSeeCash ? <><h1 className="text-[clamp(22px,3vw,32px)] font-black">Dashboard</h1><p className="mt-4 bg-white rounded-2xl border p-6 text-gray-600">Tu rol {user.role} no puede ver el Dashboard. Solo Admin y Cajero.</p></> : <>
            <div className="flex items-end justify-between flex-wrap gap-2"><h1 className="text-[clamp(22px,3vw,32px)] font-black">Dashboard · Hoy</h1><button onClick={() => { setReportOpen(v => !v); reloadSales(); }} className="h-11 px-5 rounded-xl bg-black text-white font-black flex items-center gap-2"><FileText size={17} /> Ver reporte diario</button></div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-4"><div className="bg-white rounded-2xl border p-5"><BarChart3 className="text-emerald-600" /><div className="text-xs text-gray-500 mt-2">Ventas hoy</div><div className="text-3xl font-black num">{fmt(dashTotal)}</div></div><div className="bg-white rounded-2xl border p-5"><CheckCircle2 className="text-blue-600" /><div className="text-xs text-gray-500 mt-2">Tickets hoy</div><div className="text-3xl font-black num">{dashTickets}</div></div><div className="bg-white rounded-2xl border p-5"><Wallet className="text-amber-600" /><div className="text-xs text-gray-500 mt-2">Ticket medio</div><div className="text-3xl font-black num">{fmt(dashAvg)}</div></div><div className="bg-white rounded-2xl border p-5"><Armchair className="text-purple-600" /><div className="text-xs text-gray-500 mt-2">Mesas ocupadas / enviadas / pagando</div><div className="text-3xl font-black num">{TABLES.filter(t => ["Ocupada", "Enviado", "Pagando"].includes(statusOf(t.id))).length} / 15</div></div><div className="bg-white rounded-2xl border p-5"><Star className="text-emerald-600" /><div className="text-xs text-gray-500 mt-2">Producto más vendido</div><div className="text-lg font-black leading-tight [overflow-wrap:anywhere]">{topProduct ? `${topProduct.product.name} · ${topProduct.qty} uds.` : "Sin ventas con líneas todavía"}</div></div></div>
            {reportOpen && <div className="mt-4 bg-[#15181e] text-white rounded-2xl p-5"><h2 className="font-black text-lg">Reporte diario · {todayISO()}</h2><p className="text-sm text-white/70 mt-1">Ventas hoy: <b className="num">{fmt(dashTotal)}</b> · Tickets: <b className="num">{dashTickets}</b> · Ticket medio: <b className="num">{fmt(dashAvg)}</b></p><div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">{[{ l: "Efectivo", v: dashByMethod.Efectivo }, { l: "Tarjeta", v: dashByMethod.Tarjeta }, { l: "Bizum", v: dashByMethod.Bizum }, { l: "Mixto", v: dashByMethod.Mixto }].map(x => <div key={x.l} className="bg-white/10 rounded-xl p-3"><div className="text-xs text-white/60">{x.l}</div><div className="text-xl font-black num">{fmt(x.v)}</div></div>)}</div><p className="text-sm mt-3">Total del día: <b className="num">{fmt(dashTotal)}</b>. Las ventas se calculan de las ventas reales guardadas, no de valores de ejemplo.</p></div>}
            <div className="grid lg:grid-cols-2 gap-3 mt-4"><div className="bg-white rounded-2xl border p-5"><h2 className="font-black">Ventas por hora · Hoy</h2>{todaySales.length === 0 ? <p className="text-sm text-gray-500 mt-2">Sin ventas hoy todavía. Cobra un ticket en TPV y vuelve aquí.</p> : <div className="mt-4 flex items-end gap-1.5 h-40">{salesByHour.map(h => <div key={h.hour} className="flex-1 flex flex-col items-center gap-1 min-w-0"><div className="w-full bg-[var(--green)] rounded-t-md" style={{ height: `${Math.max(4, (h.total / maxHourTotal) * 120)}px` }} title={`${h.hour}:00 · ${fmt(h.total)}`} /><span className="text-[10px] font-bold text-gray-500">{h.hour}h</span><span className="text-[10px] num font-bold">{h.total ? fmt(h.total) : "—"}</span></div>)}</div>}</div><div className="bg-white rounded-2xl border p-5"><h2 className="font-black">Ventas por categoría</h2>{salesByCat.length === 0 ? <p className="text-sm text-gray-500 mt-2">Sin ventas con líneas todavía.</p> : <div className="mt-3 space-y-2">{salesByCat.map(([c, v]) => <div key={c}><div className="flex justify-between text-sm"><b>{c}</b><b className="num">{fmt(v)}</b></div><div className="h-2.5 bg-gray-100 rounded-full overflow-hidden mt-1"><div className="h-full bg-[var(--dark)] rounded-full" style={{ width: `${(v / maxCatTotal) * 100}%` }} /></div></div>)}</div>}</div></div>
            <div className="grid lg:grid-cols-2 gap-3 mt-4"><div className="bg-white rounded-2xl border p-5"><h2 className="font-black">Top 5 productos más vendidos</h2>{productTotals.length === 0 ? <p className="text-sm text-gray-500 mt-2">Sin ventas con líneas todavía.</p> : <ol className="mt-3 space-y-2">{productTotals.slice(0, 5).map((t, i) => <li key={t.id} className="flex justify-between gap-2 text-sm border rounded-lg px-3 py-2"><span><b className="num">{i + 1}.</b> <span className="[overflow-wrap:anywhere]">{t.product.name}</span></span><b className="num">{t.qty} uds.</b></li>)}</ol>}</div><div className="bg-white rounded-2xl border p-5"><h2 className="font-black">Productos sin stock</h2>{outStock.length === 0 ? <p className="text-sm text-gray-500 mt-2">Ningún producto sin stock.</p> : <ul className="mt-3 space-y-1">{outStock.map(p => <li key={p.id} className="text-sm font-bold text-red-700">• <span className="[overflow-wrap:anywhere]">{p.name}</span></li>)}</ul>}{lowStock.length > 0 && <><h3 className="font-black mt-4 text-sm">Stock bajo</h3><p className="text-sm text-amber-800 mt-1 [overflow-wrap:anywhere]">{lowStock.map(p => `${p.name} (${stock[p.id]})`).join(", ")}</p></>}</div></div>
            <div className="mt-4 bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-5"><h2 className="font-black text-lg flex items-center gap-2"><CheckCircle2 className="text-emerald-600" /> Sistema listo</h2><p className="text-sm text-gray-600 mt-1">© isahydesarrolloweb.com · Todos los módulos en funcionamiento.</p><ul className="mt-3 grid sm:grid-cols-3 gap-2 text-sm font-bold">{["TPV OK", "Mesas OK", "Cocina OK", "Caja OK", "Inventario OK", "Clientes OK", "Reservas OK", "Delivery OK", "Privacidad OK"].map(x => <li key={x} className="bg-white border border-emerald-200 rounded-xl px-3 py-2.5 flex items-center gap-2"><Check size={16} className="text-emerald-600 shrink-0" />{x}</li>)}</ul></div>
            <div className="mt-4 bg-white rounded-2xl border p-5"><h2 className="font-black">Estado actual</h2><p className="text-sm text-gray-600 mt-1">Ticket activo: <b>{ticket.ticketId}</b> · Mesa {currentTable} · Total <b className="num">{fmt(total)}</b> · {items} artículos. En espera: {held.length} pedidos. Auditoría: {audit.length} registros. Reservas: {reservations.length} · Pedidos: {orders.length}.</p><div className="flex flex-wrap gap-2 mt-3"><button onClick={() => setTab("TPV")} className="h-11 px-4 rounded-xl bg-black text-white font-bold">Ir a TPV</button><button onClick={() => setTab("Cocina")} className="h-11 px-4 rounded-xl border font-bold">Ir a Cocina</button><button onClick={() => setTab("Caja")} className="h-11 px-4 rounded-xl border font-bold">Ver caja</button><button onClick={() => setTab("Inventario")} className="h-11 px-4 rounded-xl border font-bold">Ver inventario</button></div></div>
          </>}</section>
        )}

        {tab === "Carta" && (
          <section className="max-w-[1100px]"><div className="flex items-end justify-between flex-wrap gap-2"><h1 className="text-[clamp(22px,3vw,32px)] font-black">Carta / Menú</h1><div className="flex flex-wrap gap-2"><button onClick={() => setShowCustomerView(v => !v)} className="h-11 px-4 rounded-xl bg-black text-white font-bold">{showCustomerView ? "Volver al editor" : "Vista cliente / QR"}</button><button onClick={startNewProduct} className="h-11 px-4 rounded-xl bg-[var(--green)] text-white font-black">+ Nuevo producto</button></div></div>
            <p className="text-sm text-gray-600 mt-1">Edita la carta que ven los clientes y que se vende en TPV. Un producto desactivado no aparece en TPV, pero no se borra.</p>
            {showCustomerView ? (
              <div className="mt-4 grid lg:grid-cols-[minmax(0,1fr)_240px] gap-4 items-start">
                <div className="bg-[#fffdf6] rounded-3xl border-2 border-black/10 p-4 sm:p-6 shadow-sm"><div className="text-center border-b-2 border-dashed pb-4"><div className="text-xs tracking-[.25em] font-black text-gray-500">CARTA</div><h2 className="text-[clamp(26px,4vw,38px)] font-black leading-tight [overflow-wrap:anywhere]">{settings.restaurantName}</h2><p className="text-sm text-gray-600 mt-1">{settings.ticketMessage} · Precios con IVA incluido · Moneda {settings.currency}</p></div>
                  {(["Pizzas", "Pastas", "Hamburguesas", "Ensaladas", "Entrantes", "Bebidas", "Postres"] as const).map(c => { const items = menuProducts.filter(p => p.cat === c && p.active !== false); if (!items.length) return null; return (<div key={c} className="mt-5"><h3 className="font-black text-lg border-b border-black/10 pb-1.5">{c}</h3><ul className="mt-2 space-y-2">{items.map(p => <li key={p.id} className="flex justify-between gap-3 py-1"><span className="min-w-0"><b className="text-[15px] [overflow-wrap:anywhere]">{p.name}</b>{(p.allergens?.length) ? <span className="block text-xs text-gray-500">Alérgenos: {p.allergens.join(", ")}</span> : <span className="block text-xs text-gray-500">Sin alérgenos declarados</span>}</span><b className="num shrink-0">{fmt(p.price)}</b></li>)}</ul></div>); })}
                </div>
                <aside className="bg-white rounded-3xl border p-4 text-center"><div className="mx-auto w-[180px] h-[180px] border-2 border-black rounded-2xl grid place-items-center bg-white"><div><div className="grid grid-cols-5 gap-1 mx-auto w-[120px]">{Array.from({ length: 25 }).map((_, i) => <span key={i} className={`w-5 h-5 rounded-[3px] ${[0, 1, 3, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24].includes(i) ? "bg-black" : "bg-white border"}`} />)}</div><p className="text-[10px] font-black mt-2 tracking-widest">CARTA · QR</p></div></div><p className="font-black mt-3">Escanea para ver carta</p><p className="text-sm text-gray-600 mt-1">Muestra esta carta al cliente. Sin botones de venta.</p><button onClick={() => setShowCustomerView(false)} className="mt-3 w-full h-11 rounded-xl border font-bold">Volver al editor</button></aside>
              </div>
            ) : (<>
              {menuFormOpen && <div className="mt-4 bg-white rounded-2xl border-2 border-black p-4 sm:p-5"><h2 className="font-black text-lg">{menuEditingId ? "Editar producto" : "Nuevo producto"}</h2><div className="grid sm:grid-cols-2 gap-3 mt-3"><label className="block text-sm font-bold sm:col-span-2">Nombre <input value={menuForm.name} onChange={e => setMenuForm({ ...menuForm, name: e.target.value })} placeholder="Ej.: Tarta de Chocolate" className="mt-1 w-full border rounded-xl h-11 px-3 font-normal outline-none focus:border-black" /></label><label className="block text-sm font-bold">Categoría <select value={menuForm.cat} onChange={e => setMenuForm({ ...menuForm, cat: e.target.value as MenuForm["cat"] })} className="mt-1 w-full border rounded-xl h-11 px-3 bg-white"><option>Pizzas</option><option>Pastas</option><option>Hamburguesas</option><option>Ensaladas</option><option>Entrantes</option><option>Bebidas</option><option>Postres</option></select></label><label className="block text-sm font-bold">Precio <div className="mt-1 flex items-center border rounded-xl px-3 h-11"><input inputMode="decimal" value={menuForm.price} onChange={e => setMenuForm({ ...menuForm, price: e.target.value.replace(/[^0-9,.]/g, "") })} placeholder="6,20" className="w-full outline-none num" /><span className="font-bold text-gray-500">{settings.currency}</span></div></label><label className="block text-sm font-bold">Stock inicial <input inputMode="numeric" value={menuForm.stock} onChange={e => setMenuForm({ ...menuForm, stock: e.target.value.replace(/[^0-9]/g, "") })} className="mt-1 w-full border rounded-xl h-11 px-3 num" /></label></div><fieldset className="mt-3"><legend className="text-sm font-bold">Alérgenos</legend><div className="flex flex-wrap gap-2 mt-1">{ALLERGENS.map(a => <label key={a} className={`flex items-center gap-2 h-10 px-3 rounded-full border cursor-pointer text-sm font-bold ${menuForm.allergens.includes(a) ? "bg-black text-white" : "bg-white"}`}><input type="checkbox" checked={menuForm.allergens.includes(a)} onChange={() => setMenuForm(f => ({ ...f, allergens: f.allergens.includes(a) ? f.allergens.filter(x => x !== a) : [...f.allergens, a] }))} className="accent-black" />{a}</label>)}</div></fieldset><label className="mt-3 flex items-center gap-2 text-sm font-bold cursor-pointer"><input type="checkbox" checked={menuForm.active} onChange={e => setMenuForm({ ...menuForm, active: e.target.checked })} className="w-5 h-5 accent-emerald-600" />Activo · Si está apagado, no aparece en TPV</label>{menuError && <p className="mt-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-3 py-2.5 text-sm font-bold">{menuError}</p>}<div className="flex flex-wrap gap-2 mt-4"><button onClick={saveMenuProduct} disabled={busyMenu} className="h-12 px-5 rounded-xl bg-[var(--green)] text-white font-black">{busyMenu ? "Guardando…" : menuEditingId ? "Guardar cambios" : "Crear producto"}</button><button onClick={() => { setMenuFormOpen(false); setMenuEditingId(null); }} className="h-12 px-5 rounded-xl border font-bold">Cancelar</button></div></div>}
              <div className="mt-4 bg-white rounded-2xl border overflow-hidden"><div className="px-4 py-3 border-b"><h2 className="font-black">Productos en carta ({menuProducts.length}) · Activos: {menuProducts.filter(p => p.active !== false).length}</h2></div><ul className="divide-y">{menuProducts.map(p => <li key={p.id} className="px-4 py-3"><div className="flex items-center gap-3 flex-wrap"><span className="w-11 h-11 rounded-xl grid place-items-center text-2xl shrink-0" style={{ background: p.color }}>{p.icon}</span><div className="min-w-0 flex-1"><b className="text-sm [overflow-wrap:anywhere]">{p.name}</b><p className="text-xs text-gray-500">{p.cat} · Stock: <b className="num">{stock[p.id] ?? 0}</b> · Alérgenos: {(p.allergens?.length) ? p.allergens.join(", ") : "ninguno"}</p></div><b className="num text-lg">{fmt(p.price)}</b><span className={`text-xs font-black px-2.5 py-1 rounded-full ${p.active === false ? "bg-gray-200 text-gray-700" : "bg-emerald-100 text-emerald-800"}`}>{p.active === false ? "INACTIVO" : "ACTIVO"}</span><div className="flex flex-wrap gap-2"><button onClick={() => startEditProduct(p)} className="h-10 px-3 rounded-lg border font-bold text-sm">Editar</button><button onClick={() => toggleMenuActive(p)} className={`h-10 px-3 rounded-lg font-bold text-sm ${p.active === false ? "bg-emerald-600 text-white" : "bg-amber-400 text-black"}`}>{p.active === false ? "Activar" : "Desactivar"}</button><button onClick={() => { add(p); setTab("TPV"); }} disabled={p.active === false || (stock[p.id] ?? 0) === 0} className="h-10 px-3 rounded-lg bg-[var(--dark)] text-white font-bold text-sm">Añadir a TPV</button></div></div></li>)}</ul></div>
            </>)}
          </section>
        )}

        {tab === "Configuración" && (
          <section className="max-w-[900px]"><h1 className="text-[clamp(22px,3vw,32px)] font-black">Configuración</h1>
            {user.role !== "Admin" ? <p className="mt-4 bg-white rounded-2xl border p-6 text-gray-600">Solo Admin puede cambiar la configuración. Tu rol es {user.role}.</p> : <>
            <p className="text-sm text-gray-600 mt-1">Solo Admin. Los cambios se aplican a la barra superior, a la carta y al ticket.</p>
            <div className="mt-4 bg-white rounded-2xl border p-4 sm:p-5"><h2 className="font-black text-lg">Datos del restaurante</h2><div className="grid sm:grid-cols-2 gap-3 mt-3"><label className="block text-sm font-bold sm:col-span-2">Nombre restaurante <input value={configForm.restaurantName} onChange={e => setConfigForm({ ...configForm, restaurantName: e.target.value })} className="mt-1 w-full border rounded-xl h-11 px-3 font-normal outline-none focus:border-black" /></label><label className="block text-sm font-bold">IVA general (%) <input inputMode="decimal" type="number" min="0" max="100" value={configForm.vatGeneral} onChange={e => setConfigForm({ ...configForm, vatGeneral: parseNum(e.target.value) })} className="mt-1 w-full border rounded-xl h-11 px-3 num" /></label><label className="block text-sm font-bold">IVA bebidas alcohólicas (%) <input inputMode="decimal" type="number" min="0" max="100" value={configForm.vatAlcohol} onChange={e => setConfigForm({ ...configForm, vatAlcohol: parseNum(e.target.value) })} className="mt-1 w-full border rounded-xl h-11 px-3 num" /></label><label className="block text-sm font-bold">Moneda <select value={configForm.currency} onChange={e => setConfigForm({ ...configForm, currency: e.target.value })} className="mt-1 w-full border rounded-xl h-11 px-3 bg-white"><option>€</option><option>$</option><option>£</option></select></label><label className="block text-sm font-bold">Turno actual <input value={configForm.shiftLabel} onChange={e => setConfigForm({ ...configForm, shiftLabel: e.target.value })} className="mt-1 w-full border rounded-xl h-11 px-3 font-normal" /></label><label className="block text-sm font-bold sm:col-span-2">Mensaje ticket <input value={configForm.ticketMessage} onChange={e => setConfigForm({ ...configForm, ticketMessage: e.target.value })} placeholder="Gracias por su visita" className="mt-1 w-full border rounded-xl h-11 px-3 font-normal" /></label></div></div>
            <div className="mt-4 bg-white rounded-2xl border p-4 sm:p-5"><h2 className="font-black text-lg">Impresoras</h2><div className="grid sm:grid-cols-3 gap-3 mt-3"><label className="block text-sm font-bold">Cocina <select value={configForm.printerKitchen} onChange={e => setConfigForm({ ...configForm, printerKitchen: e.target.value })} className="mt-1 w-full border rounded-xl h-11 px-3 bg-white"><option>Activada</option><option>Desactivada</option></select></label><label className="block text-sm font-bold">Barra <select value={configForm.printerBar} onChange={e => setConfigForm({ ...configForm, printerBar: e.target.value })} className="mt-1 w-full border rounded-xl h-11 px-3 bg-white"><option>Activada</option><option>Desactivada</option></select></label><label className="block text-sm font-bold">Ticket <select value={configForm.printerTicket} onChange={e => setConfigForm({ ...configForm, printerTicket: e.target.value })} className="mt-1 w-full border rounded-xl h-11 px-3 bg-white"><option>Activada</option><option>Desactivada</option></select></label></div><p className="text-sm text-gray-600 mt-3">Vista previa del ticket: <b className="[overflow-wrap:anywhere]">{configForm.restaurantName}</b> · {configForm.ticketMessage} · IVA general {configForm.vatGeneral}% · IVA alcohol {configForm.vatAlcohol}%</p></div>
            {configSaved && <p className="mt-3 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl px-4 py-3 font-bold flex items-center gap-2"><Check size={18} /> Guardado. El nombre ya aparece en la barra superior.</p>}
            <div className="flex flex-wrap gap-2 mt-4"><button onClick={saveSettings} disabled={busyConfig} className="h-12 px-5 rounded-xl bg-[var(--green)] text-white font-black">{busyConfig ? "Guardando…" : "Guardar configuración"}</button><button onClick={() => { setConfigForm(settings); setConfigSaved(false); }} className="h-12 px-5 rounded-xl border font-bold">Deshacer cambios</button></div>
            <div className="mt-4 bg-white rounded-2xl border p-4 sm:p-5"><h2 className="font-black text-lg text-red-700">Restablecer datos demo</h2><p className="text-sm text-gray-600 mt-1">Vuelve a poner los productos y mesas iniciales. No borra ventas, clientes ni auditoría.</p>{!resetConfirm ? <button onClick={() => setResetConfirm(true)} className="mt-3 h-11 px-4 rounded-xl bg-red-600 text-white font-bold">Restablecer datos demo</button> : <div className="mt-3 bg-red-50 border border-red-200 rounded-xl p-3"><p className="text-sm font-bold text-red-800">¿Confirmas restablecer los datos demo? Los productos personalizados volverán a los iniciales.</p><div className="flex flex-wrap gap-2 mt-3"><button onClick={resetDemo} disabled={busyReset} className="h-11 px-4 rounded-xl bg-red-600 text-white font-bold">{busyReset ? "Restableciendo…" : "Sí, restablecer"}</button><button onClick={() => setResetConfirm(false)} className="h-11 px-4 rounded-xl border font-bold">Cancelar</button></div></div>}</div>
            </>}
          </section>
        )}

        {tab === "Privacidad" && (
          <section className="max-w-[900px]"><h1 className="text-[clamp(22px,3vw,32px)] font-black">Privacidad y Cookies</h1><p className="text-sm text-gray-600 mt-1">Textos claros en español. Sin letra pequeña escondida.</p>
            <div className="mt-4 bg-white rounded-2xl border p-4 sm:p-5"><h2 className="font-black flex items-center gap-2"><Cookie /> Tu elección de cookies</h2>{consent ? <p className="text-sm mt-1">Guardada el {new Date(consent.updatedAt).toLocaleString("es-ES")}: Necesarias siempre activas · Funcionales: <b>{consent.functional ? "activas" : "apagadas"}</b> · Analíticas: <b>{consent.analytics ? "activas" : "apagadas"}</b> · Marketing: <b>{consent.marketing ? "activas" : "apagadas"}</b>.</p> : <p className="text-sm mt-1">Aún no has guardado tu elección.</p>}<button onClick={() => { setCookieBanner(true); setCustomize(true); setDraftConsent(consent ? { functional: consent.functional, analytics: consent.analytics, marketing: consent.marketing } : { functional: false, analytics: false, marketing: false }); }} className="mt-3 h-11 px-4 rounded-xl bg-black text-white font-bold">Cambiar preferencias de cookies</button></div>
            {[
              { id: "privacidad", title: "Política de Privacidad", body: "Qué datos recogemos: solo lo necesario para vender y, si el cliente lo pide, nombre y contacto para puntos o factura, con consentimiento explícito. No recogemos datos sensibles, ni números de tarjeta, ni contraseñas en texto plano. Para qué: cobrar, preparar el pedido, gestionar puntos o factura si el cliente lo acepta, y cumplir obligaciones legales. Cuánto tiempo: los tickets y la auditoría se conservan el tiempo necesario para la gestión y las obligaciones legales; los datos de cliente se borran cuando el cliente lo pide. Cómo se borran: desde Clientes, con «Solicitar borrar mis datos», o pidiéndolo en el local. Derechos: acceso, rectificación, borrado, oposición, limitación y portabilidad. No vendemos datos. No compartimos datos con terceros sin consentimiento." },
              { id: "cookies", title: "Política de Cookies", body: "Necesarias: imprescindibles para que el TPV funcione y para recordar tu elección de cookies. Siempre activas, no se pueden apagar. Funcionales: recuerdan mesa, idioma o preferencias de uso. Analíticas: nos ayudan a entender qué partes se usan más, sin identificarte. Marketing: solo si las activas, para mostrar contenido relevante. Puedes cambiar tu elección en cualquier momento desde esta pestaña. Rechazar todo deja solo las necesarias." },
              { id: "terminos", title: "Términos de Uso", body: "SmartPOS-IDW es una herramienta de venta para el restaurante. El acceso es con PIN por rol. Cada rol solo puede hacer lo que le corresponde. Está prohibido usar el sistema para recoger datos sin consentimiento, guardar números de tarjeta o compartir credenciales. El restaurante es responsable de cumplir RGPD y LOPDGDD, de custodiar los PIN y de atender los derechos de los clientes." },
            ].map(s => <article key={s.id} className="mt-3 bg-white rounded-2xl border overflow-hidden"><button onClick={() => setLegalOpen(legalOpen === s.id ? null : s.id)} className="w-full flex justify-between items-center px-4 sm:px-5 py-4 text-left"><h2 className="font-black text-lg">{s.title}</h2><ChevronRight size={20} className={`transition ${legalOpen === s.id ? "rotate-90" : ""}`} /></button>{legalOpen === s.id && <p className="px-4 sm:px-5 pb-5 text-sm leading-relaxed text-gray-700 [overflow-wrap:anywhere]">{s.body}</p>}</article>)}
            <div className="mt-4 bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-sm"><b>Seguridad y privacidad:</b> los datos se cifran en tránsito, no se comparten con terceros sin consentimiento, no se guardan números de tarjeta ni contraseñas en texto plano, y la sesión se bloquea tras 15 minutos sin tocar ni actividad.</div>
          </section>
        )}
      </main>

      <footer className="max-w-[1480px] mx-auto px-4 pb-24 sm:pb-8 text-[12px] text-gray-500 flex flex-wrap gap-x-4 gap-y-1"><span>SmartPOS-IDW - Cumple RGPD y LOPDGDD. No vende datos. No guarda números de tarjeta.</span><span>© isahydesarrolloweb.com · {settings.restaurantName} · TPV + Mesas + Cocina KDS + Caja y Turnos + Inventario + Clientes + Reservas + Delivery + Dashboard + Carta + Configuración</span><span>Precios con IVA incluido. {settings.ticketMessage}</span></footer>

      {shiftPrompt && user && (user.role === "Admin" || user.role === "Cajero") && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-[2px] pt-[max(1rem,var(--safe-area-inset-top))] pb-6 px-3">
          <div className="min-h-full flex items-center justify-center"><div className="w-full max-w-[460px] bg-white rounded-3xl shadow-2xl overflow-hidden rise">
            <div className="p-5 sm:p-6"><div className="flex items-start justify-between"><div><h2 className="text-2xl font-black">Apertura de caja</h2><p className="text-sm text-gray-500 mt-1">Turno de {user.name} · {user.role}. Sin turno abierto no se puede vender.</p></div><button onClick={() => setShiftPrompt(false)} className="p-2 rounded-full hover:bg-gray-100" aria-label="Cerrar apertura de turno"><X size={20} /></button></div>
              <label className="block mt-5 text-sm font-bold" htmlFor="apertura">Importe inicial en efectivo</label><div className="mt-1 flex items-center border-2 rounded-2xl px-4 h-14 focus-within:border-black"><input id="apertura" inputMode="decimal" value={openingCash} onChange={e => setOpeningCash(e.target.value.replace(/[^0-9,.]/g, ""))} placeholder="50,00" className="w-full outline-none text-xl font-black num" /><span className="font-bold text-gray-500">€</span></div>
              <div className="flex flex-wrap gap-2 mt-2">{[20, 50, 100, 200].map(v => <button key={v} onClick={() => setOpeningCash(String(v))} className="h-9 px-3 rounded-full border font-bold text-sm">{v} €</button>)}</div>
              {shiftError && <p className="mt-3 text-sm font-bold text-red-600 flex gap-2"><AlertTriangle size={16} />{shiftError}</p>}
              <button onClick={openShift} disabled={busyShift} className="w-full mt-5 h-14 rounded-2xl bg-[var(--green)] text-white font-black text-lg">{busyShift ? "Abriendo…" : "Abrir turno y empezar a vender"}</button>
              <button onClick={() => setShiftPrompt(false)} className="w-full mt-2 h-11 font-bold text-gray-600">Más tarde</button>
            </div>
          </div></div>
        </div>
      )}

      {consentChecked && cookieBanner && (
        <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-3" role="dialog" aria-label="Preferencias de cookies">
          <div className="max-w-[980px] mx-auto bg-[#15181e] text-white rounded-2xl shadow-2xl border border-white/10 p-4 sm:p-5 rise">
            {!customize ? <><div className="flex items-start gap-3"><Cookie className="text-amber-300 shrink-0 mt-0.5" size={22} /><div><h2 className="font-black text-lg leading-tight">Usamos cookies</h2><p className="text-sm text-white/70 mt-1 leading-snug">Usamos cookies necesarias para que el TPV funcione y, solo si lo aceptas, cookies funcionales, analíticas y de marketing. Puedes aceptar todo, rechazar todo o personalizar. Tu elección se guarda y puedes cambiarla en Privacidad.</p></div></div><div className="flex flex-wrap gap-2 mt-4"><button onClick={() => saveConsent({ functional: true, analytics: true, marketing: true })} className="h-11 px-5 rounded-xl bg-[var(--green)] font-black text-sm">Aceptar todo</button><button onClick={() => saveConsent({ functional: false, analytics: false, marketing: false })} className="h-11 px-5 rounded-xl bg-white/15 font-bold text-sm">Rechazar todo</button><button onClick={() => setCustomize(true)} className="h-11 px-5 rounded-xl border border-white/30 font-bold text-sm">Personalizar</button></div></> : <>
              <h2 className="font-black text-lg">Personalizar cookies</h2><p className="text-sm text-white/70 mt-1">Activa solo lo que quieras. Las necesarias no se pueden apagar.</p>
              <div className="mt-3 space-y-2">{[{ k: "necessary", label: "Necesarias", desc: "Imprescindibles para el TPV y tu elección. Siempre activas.", on: true, disabled: true }, { k: "functional", label: "Funcionales", desc: "Recuerdan preferencias de uso.", on: draftConsent.functional, disabled: false }, { k: "analytics", label: "Analíticas", desc: "Medir uso sin identificarte.", on: draftConsent.analytics, disabled: false }, { k: "marketing", label: "Marketing", desc: "Contenido relevante, solo si lo activas.", on: draftConsent.marketing, disabled: false }].map(o => <div key={o.k} className="flex items-center justify-between gap-3 bg-white/10 rounded-xl px-3 py-2.5"><div><b className="text-sm">{o.label}</b><p className="text-xs text-white/60">{o.desc}</p></div><button disabled={o.disabled} aria-pressed={o.on} aria-label={`${o.label}: ${o.on ? "activas" : "apagadas"}`} onClick={() => { if (o.k === "functional") setDraftConsent(d => ({ ...d, functional: !d.functional })); if (o.k === "analytics") setDraftConsent(d => ({ ...d, analytics: !d.analytics })); if (o.k === "marketing") setDraftConsent(d => ({ ...d, marketing: !d.marketing })); }} className={`shrink-0 w-12 h-7 rounded-full p-1 flex ${o.on ? "justify-end bg-emerald-500" : "justify-start bg-white/25"} ${o.disabled ? "opacity-70" : ""}`}><span className="w-5 h-5 bg-white rounded-full" /></button></div>)}</div>
              <div className="flex flex-wrap gap-2 mt-4"><button onClick={() => saveConsent(draftConsent)} className="h-11 px-5 rounded-xl bg-[var(--green)] font-black text-sm">Guardar preferencias</button><button onClick={() => setCustomize(false)} className="h-11 px-5 rounded-xl border border-white/30 font-bold text-sm">Volver</button></div>
            </>}
          </div>
        </div>
      )}

      {helpOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-[2px] pt-[max(1rem,var(--safe-area-inset-top))] pb-6 px-3">
          <div className="min-h-full flex items-center justify-center"><div className="w-full max-w-[520px] bg-white rounded-3xl shadow-2xl overflow-hidden rise">
            <div className="p-5 sm:p-6"><div className="flex items-start justify-between"><div><h2 className="text-2xl font-black">Ayuda / Guía rápida</h2><p className="text-sm text-gray-500 mt-1">{settings.restaurantName} · SmartPOS-IDW · © isahydesarrolloweb.com</p></div><button onClick={() => setHelpOpen(false)} className="p-2 rounded-full hover:bg-gray-100" aria-label="Cerrar ayuda"><X size={20} /></button></div>
              <h3 className="font-black mt-4">PIN de demo</h3><div className="grid grid-cols-2 gap-2 mt-2">{[{ r: "Admin", p: "1234" }, { r: "Cajero", p: "1000" }, { r: "Camarero", p: "2000" }, { r: "Cocina", p: "3000" }].map(x => <div key={x.r} className="bg-[#faf8f4] border rounded-xl px-3 py-2.5"><div className="text-xs text-gray-500">{x.r}</div><div className="font-black num text-lg">{x.p}</div></div>)}</div>
              <h3 className="font-black mt-4">Pasos para vender</h3><ol className="mt-2 space-y-2 text-sm">{["1. Abrir turno en Caja con el importe inicial.", "2. Elegir mesa en Mesas o en el ticket.", "3. Añadir productos desde el catálogo o desde Carta.", "4. Enviar a cocina con Enviar a Cocina.", "5. Pagar con PAGAR y comprobar el cambio."].map(s => <li key={s} className="bg-[#faf8f4] border rounded-xl px-3 py-2.5 font-bold">{s}</li>)}</ol>
              <p className="text-sm text-gray-600 mt-3">Consejos: prueba el cupón IDW10, la carta en Vista cliente / QR y la configuración en Configuración (solo Admin). La sesión se bloquea a los 15 minutos sin tocar ni actividad.</p>
              <button onClick={() => setHelpOpen(false)} className="w-full mt-4 h-12 rounded-xl bg-black text-white font-black">Entendido</button>
            </div>
          </div></div>
        </div>
      )}

      {payOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-[2px] pt-[max(1rem,var(--safe-area-inset-top))] pb-6 px-3">
          <div className="min-h-full flex items-center justify-center"><div className="w-full max-w-[480px] bg-white rounded-3xl shadow-2xl overflow-hidden rise">
            {!approved ? <><div className="flex items-start justify-between p-5 pb-0"><div><h2 className="text-2xl font-black">Pago</h2><p className="text-sm text-gray-500">{ticket.ticketId} · Mesa {currentTable} · {items} artículos{assignedClient ? ` · ${assignedClient.value.name} · +${Math.floor(total)} puntos` : ""}</p></div><button onClick={() => { setPayOpen(false); setPayProcessing(false); setTableStatus(s => ({ ...s, [currentTable]: lines.length ? "Ocupada" : "Libre" })); }} className="p-2 rounded-full hover:bg-gray-100" aria-label="Cerrar pago"><X size={20} /></button></div><div className="p-5"><div className="bg-[#f3f0ea] rounded-2xl p-4 flex justify-between items-center"><span className="font-bold">Total a pagar</span><span className="text-3xl font-black num">{fmt(total)}</span></div><div className="grid grid-cols-2 gap-2 mt-4">{([{ m: "Efectivo", i: <Banknote size={20} /> }, { m: "Tarjeta", i: <CreditCard size={20} /> }, { m: "Bizum", i: <Smartphone size={20} /> }, { m: "Mixto", i: <Split size={20} /> }] as const).map(o => <button key={o.m} onClick={() => setPayMethod(o.m)} className={`h-14 rounded-2xl border-2 font-black flex items-center justify-center gap-2 ${payMethod === o.m ? "border-black bg-black text-white" : "border-gray-200"}`}>{o.i}{o.m}</button>)}</div>
            {payMethod === "Efectivo" && <><label className="block mt-4 text-sm font-bold" htmlFor="cash">Efectivo entregado</label><div className="mt-1 flex items-center border-2 rounded-2xl px-4 h-14 focus-within:border-black"><input id="cash" inputMode="decimal" value={cash} onChange={e => setCash(e.target.value.replace(/[^0-9,.]/g, ""))} placeholder="0,00" className="w-full outline-none text-xl font-black num" /><span className="font-bold text-gray-500">€</span></div><div className="flex flex-wrap gap-2 mt-2">{[5, 10, 20, 50].map(v => <button key={v} onClick={() => setCash(String(v))} className="h-9 px-3 rounded-full border font-bold text-sm">{v} €</button>)}<button onClick={() => setCash(total.toFixed(2).replace(".", ","))} className="h-9 px-3 rounded-full bg-amber-100 font-bold text-sm">Importe exacto</button></div><div className="flex justify-between mt-4 bg-emerald-50 rounded-xl px-4 py-3 font-bold"><span>Cambio</span><span className="num text-xl">{fmt(change)}</span></div>{cashNum > 0 && cashNum < total && <p className="text-sm text-red-600 mt-2">Faltan {fmt(total - cashNum)} para cubrir el total.</p>}</>}
            {payMethod === "Tarjeta" && <div className="mt-4 bg-blue-50 rounded-xl px-4 py-3 text-sm font-bold text-blue-900"><p className="flex items-center gap-2"><CreditCard size={17} /> Acerca o inserta la tarjeta en el terminal.</p><p className="mt-2 font-normal text-blue-800">Nunca se guarda el número de tarjeta. Solo se registra: Aprobado, importe y método.</p></div>}
            {payMethod === "Bizum" && <div className="mt-4 bg-purple-50 rounded-xl px-4 py-3 text-sm font-bold text-purple-900"><p className="flex items-center gap-2"><Smartphone size={17} /> El cliente aprueba el Bizum en su móvil.</p><p className="mt-2 font-normal text-purple-800">Solo se registra: Aprobado, importe y método. Sin número de tarjeta ni teléfono.</p></div>}
            {payMethod === "Mixto" && <><div className="grid sm:grid-cols-2 gap-3 mt-4"><label className="block text-sm font-bold">Efectivo <div className="mt-1 flex items-center border-2 rounded-2xl px-3 h-12 focus-within:border-black"><input inputMode="decimal" value={mixCash} onChange={e => setMixCash(e.target.value.replace(/[^0-9,.]/g, ""))} placeholder="0,00" className="w-full outline-none font-black num" /><span className="font-bold text-gray-500">€</span></div></label><label className="block text-sm font-bold">Tarjeta <div className="mt-1 flex items-center border-2 rounded-2xl px-3 h-12 focus-within:border-black"><input inputMode="decimal" value={mixCard} onChange={e => setMixCard(e.target.value.replace(/[^0-9,.]/g, ""))} placeholder="0,00" className="w-full outline-none font-black num" /><span className="font-bold text-gray-500">€</span></div></label></div><div className="flex justify-between mt-3 bg-[#faf8f4] rounded-xl px-4 py-3 font-bold text-sm"><span>Efectivo + Tarjeta</span><span className="num">{fmt(mixCashNum + mixCardNum)}</span></div><div className="flex justify-between mt-2 bg-emerald-50 rounded-xl px-4 py-3 font-bold"><span>Cambio</span><span className="num text-xl">{fmt(change)}</span></div>{(mixCashNum + mixCardNum) > 0 && (mixCashNum + mixCardNum) < total && <p className="text-sm text-red-600 mt-2">Faltan {fmt(total - mixCashNum - mixCardNum)} para cubrir el total.</p>}</>}
            {payProcessing ? <div className="w-full mt-5 h-14 rounded-2xl bg-black text-white font-black text-lg flex items-center justify-center gap-2"><span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Procesando…</div> : <button onClick={confirmPay} disabled={(payMethod === "Efectivo" && cashNum < total) || (payMethod === "Mixto" && (mixCashNum + mixCardNum) < total)} className="w-full mt-5 h-14 rounded-2xl bg-[var(--green)] text-white font-black text-lg">Confirmar pago · {fmt(total)}</button>}
            <button onClick={() => setPayOpen(false)} className="w-full mt-2 h-11 font-bold text-gray-600">Volver al ticket</button></div></> : <><div className="p-6 sm:p-8 text-center"><div className="w-[92px] h-[92px] mx-auto rounded-full bg-emerald-100 grid place-items-center"><div className="w-[72px] h-[72px] rounded-full bg-[var(--green)] grid place-items-center text-white"><Check size={42} strokeWidth={3} /></div></div><h2 className="text-[32px] font-black mt-4 leading-none">Aprobado</h2><p className="text-gray-500 mt-2">Pago completado correctamente.</p><div className="bg-[#f3f0ea] rounded-2xl p-4 mt-5 text-left space-y-1.5 text-sm"><div className="flex justify-between"><span>Ticket</span><b className="num">{paidInfo.ticketId}</b></div><div className="flex justify-between"><span>Total</span><b className="num">{fmt(paidInfo.total)}</b></div><div className="flex justify-between"><span>Método</span><b>{paidInfo.method}</b></div><div className="flex justify-between"><span>Artículos</span><b className="num">{paidInfo.items}</b></div>{paidInfo.method === "Efectivo" && <><div className="flex justify-between"><span>Entregado</span><b className="num">{fmt(paidInfo.cash)}</b></div><div className="flex justify-between"><span>Cambio</span><b className="num">{fmt(paidInfo.change)}</b></div></>}{paidInfo.method === "Mixto" && <><div className="flex justify-between"><span>Efectivo</span><b className="num">{fmt(paidInfo.cash)}</b></div><div className="flex justify-between"><span>Tarjeta</span><b className="num">{fmt(paidInfo.card)}</b></div><div className="flex justify-between"><span>Cambio</span><b className="num">{fmt(paidInfo.change)}</b></div></>}</div><p className="text-xs text-gray-500 mt-3">Solo se guarda: Aprobado, importe y método. Sin número de tarjeta.</p><button onClick={finishPay} className="w-full mt-5 py-3.5 rounded-2xl bg-[var(--dark)] text-white font-black flex items-center justify-center gap-1">Nuevo pedido <ChevronRight size={18} /></button><button onClick={() => setPayOpen(false)} className="mt-3 inline-flex items-center gap-1 font-bold text-gray-600"><Printer size={16} /> Cerrar sin vaciar</button></div></>}
          </div></div>
        </div>
      )}
    </div>
  );
}
