import { useEffect, useMemo, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import AuthPage from '@/components/AuthPage';
import BrandLogo from '@/components/BrandLogo';
import ClientView from '@/components/ClientView';
import ThemeToggle, { type Theme } from '@/components/ThemeToggle';
import {
  Activity,
  ArrowLeft,
  ArrowUpLeft,
  BarChart3,
  Bell,
  Box,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  Clock3,
  CreditCard,
  FileText,
  Filter,
  HeartPulse,
  LayoutDashboard,
  Menu,
  MoreHorizontal,
  PackageCheck,
  Pill,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Stethoscope,
  Trash2,
  TrendingUp,
  Truck,
  Users,
  X,
} from 'lucide-react';

type NavKey = 'overview' | 'orders' | 'products' | 'customers' | 'reports';
type ProductCategory = 'مسكنات' | 'فيتامينات' | 'عناية شخصية' | 'أدوية مزمنة';
type AppView = 'auth' | 'pharmacy' | 'client';

type Product = {
  id: number;
  name: string;
  subtitle: string;
  price: number;
  oldPrice?: number;
  category: ProductCategory;
  badge?: string;
  icon: LucideIcon;
  tone: string;
};

type Order = {
  id: string;
  customer: string;
  initials: string;
  items: string;
  amount: number;
  status: 'جديد' | 'قيد التجهيز' | 'تم التسليم' | 'ملغي';
  date: string;
};

const navItems: { id: NavKey; label: string; icon: LucideIcon }[] = [
  { id: 'overview', label: 'نظرة عامة', icon: LayoutDashboard },
  { id: 'orders', label: 'الطلبات', icon: ClipboardList },
  { id: 'products', label: 'المنتجات', icon: ShoppingBag },
  { id: 'customers', label: 'العملاء', icon: Users },
  { id: 'reports', label: 'التقارير', icon: BarChart3 },
];

const products: Product[] = [
  { id: 1, name: 'بانا دول إكسترا', subtitle: 'مسكن وخافض للحرارة · 24 قرص', price: 18.5, oldPrice: 22, category: 'مسكنات', badge: 'الأكثر مبيعًا', icon: Pill, tone: 'tone-green' },
  { id: 2, name: 'فيتامين D3', subtitle: 'دعم المناعة والعظام · 30 كبسولة', price: 42, category: 'فيتامينات', icon: Activity, tone: 'tone-yellow' },
  { id: 3, name: 'سيتافيل غسول لطيف', subtitle: 'للبشرة الحساسة · 236 مل', price: 67, category: 'عناية شخصية', badge: 'جديد', icon: Sparkles, tone: 'tone-blue' },
  { id: 4, name: 'أوميجا 3 بلس', subtitle: 'صحة القلب والدماغ · 60 كبسولة', price: 55, category: 'فيتامينات', icon: HeartPulse, tone: 'tone-orange' },
  { id: 5, name: 'كونجستال', subtitle: 'لأعراض البرد والإنفلونزا · 20 قرص', price: 15, category: 'مسكنات', icon: Stethoscope, tone: 'tone-navy' },
  { id: 6, name: 'مرطب سيرافي', subtitle: 'ترطيب عميق · 177 مل', price: 89, category: 'عناية شخصية', icon: Box, tone: 'tone-lilac' },
];

const orders: Order[] = [
  { id: '#DG-1048', customer: 'سارة أحمد', initials: 'سأ', items: '3 منتجات', amount: 138.5, status: 'جديد', date: 'منذ 12 دقيقة' },
  { id: '#DG-1047', customer: 'محمد إبراهيم', initials: 'مإ', items: '5 منتجات', amount: 265, status: 'قيد التجهيز', date: 'منذ 38 دقيقة' },
  { id: '#DG-1046', customer: 'نورا خالد', initials: 'نك', items: 'منتجان', amount: 94, status: 'تم التسليم', date: 'اليوم، 10:42 ص' },
  { id: '#DG-1045', customer: 'عبدالله سامح', initials: 'عس', items: 'منتج واحد', amount: 42, status: 'تم التسليم', date: 'اليوم، 09:18 ص' },
  { id: '#DG-1044', customer: 'ريهام حسن', initials: 'رح', items: '4 منتجات', amount: 183, status: 'ملغي', date: 'أمس، 08:11 م' },
];

const statusStyles: Record<Order['status'], string> = {
  'جديد': 'status-new',
  'قيد التجهيز': 'status-progress',
  'تم التسليم': 'status-success',
  'ملغي': 'status-cancelled',
};

const formatPrice = (value: number) => `${value.toFixed(value % 1 ? 2 : 0)} ج.م`;

const getInitialView = (): AppView => {
  if (window.location.hash === '#auth') return 'auth';
  if (window.location.hash === '#client') return 'client';
  if (window.location.hash === '#pharmacy') return 'pharmacy';
  const savedRole = localStorage.getItem('userRole');
  if (savedRole === 'customer') return 'client';
  if (savedRole === 'pharmacy') return 'pharmacy';
  return 'auth';
};

const getInitialTheme = (): Theme => {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark' || savedTheme === 'light') return savedTheme;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

function App() {
  const [view, setView] = useState<AppView>(getInitialView);
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [activeNav, setActiveNav] = useState<NavKey>('overview');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'الكل' | ProductCategory>('الكل');
  const [cartItems, setCartItems] = useState<Record<number, number>>({ 1: 1, 3: 1 });
  const [cartOpen, setCartOpen] = useState(false);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [orderFilter, setOrderFilter] = useState<'الكل' | Order['status']>('الكل');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  const cartProducts = useMemo(
    () => products.filter((product) => cartItems[product.id]),
    [cartItems],
  );
  const cartCount = Object.values(cartItems).reduce((sum, count) => sum + count, 0);
  const cartTotal = cartProducts.reduce((sum, product) => sum + product.price * (cartItems[product.id] ?? 0), 0);

  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = selectedCategory === 'الكل' || product.category === selectedCategory;
      const matchesSearch = !normalizedSearch || `${product.name} ${product.subtitle}`.toLowerCase().includes(normalizedSearch);
      return matchesCategory && matchesSearch;
    });
  }, [search, selectedCategory]);

  const filteredOrders = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = orderFilter === 'الكل' || order.status === orderFilter;
      const matchesSearch = !normalizedSearch || `${order.id} ${order.customer}`.toLowerCase().includes(normalizedSearch);
      return matchesStatus && matchesSearch;
    });
  }, [orderFilter, search]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  };

  const navigateToView = (nextView: AppView) => {
    if (nextView === 'auth') localStorage.removeItem('userRole');
    window.history.replaceState(null, '', `#${nextView}`);
    setView(nextView);
  };

  const addToCart = (productId: number) => {
    setCartItems((current) => ({ ...current, [productId]: (current[productId] ?? 0) + 1 }));
    const product = products.find((item) => item.id === productId);
    showToast(`تمت إضافة ${product?.name ?? 'المنتج'} إلى السلة`);
  };

  const changeQuantity = (productId: number, delta: number) => {
    setCartItems((current) => {
      const nextCount = (current[productId] ?? 0) + delta;
      if (nextCount <= 0) {
        const next = { ...current };
        delete next[productId];
        return next;
      }
      return { ...current, [productId]: nextCount };
    });
  };

  const selectNav = (nav: NavKey) => {
    setActiveNav(nav);
    setMobileMenuOpen(false);
    setSearch('');
  };

  const confirmOrder = () => {
    setOrderModalOpen(false);
    setCartOpen(false);
    setCartItems({});
    showToast('تم إنشاء الطلب بنجاح · رقم الطلب #DG-1049');
  };

  const currentTitle = navItems.find((item) => item.id === activeNav)?.label ?? 'نظرة عامة';

  if (view === 'auth') {
    return (
      <AuthPage
        theme={theme}
        onToggleTheme={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
        onAuthenticate={(role) => navigateToView(role === 'client' ? 'client' : 'pharmacy')}
      />
    );
  }

  if (view === 'client') {
    return (
      <ClientView
        theme={theme}
        onToggleTheme={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
        onOpenPharmacy={() => navigateToView('pharmacy')}
        onOpenAuth={() => navigateToView('auth')}
      />
    );
  }

  return (
    <div className="app-shell" dir="rtl">
      <aside className={`sidebar ${mobileMenuOpen ? 'sidebar-open' : ''}`}>
        <BrandLogo className="brand-lockup" variant={theme === 'dark' ? 'greenWhite' : 'black'} />

        <div className="sidebar-section-label">القائمة الرئيسية</div>
        <nav className="sidebar-nav" aria-label="القائمة الرئيسية">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`nav-item ${activeNav === id ? 'active' : ''}`} onClick={() => selectNav(id)} type="button">
              <Icon size={19} strokeWidth={activeNav === id ? 2.5 : 2} />
              <span>{label}</span>
              {id === 'orders' && <em>4</em>}
            </button>
          ))}
        </nav>

        <div className="sidebar-section-label settings-label">إعدادات الحساب</div>
        <button className="nav-item" onClick={() => showToast('الإعدادات هتكون متاحة قريبًا')} type="button">
          <Settings size={19} />
          <span>الإعدادات</span>
        </button>
        <button className="nav-item" onClick={() => showToast('نقدر نساعدك')} type="button">
          <CircleHelp size={19} />
          <span>مركز المساعدة</span>
        </button>

        <div className="sidebar-spacer" />
        <div className="help-card">
          <div className="help-icon"><Sparkles size={17} /></div>
          <strong>محتاج مساعدة؟</strong>
          <p>فريقنا موجود علشان يساعدك طول اليوم.</p>
          <button type="button" onClick={() => showToast('هنكلمك قريبًا')}>تواصل معنا <ArrowLeft size={14} /></button>
        </div>
        <button className="profile-card" type="button" onClick={() => navigateToView('auth')}>
          <div className="avatar avatar-store">ش</div>
          <div className="profile-copy"><strong>صيدلية الشفاء</strong><span>الفرع الرئيسي</span></div>
          <MoreHorizontal size={18} />
        </button>
      </aside>

      <div className="mobile-backdrop" onClick={() => setMobileMenuOpen(false)} />
      <main className="main-content">
        <header className="topbar">
          <div className="topbar-start">
            <button className="icon-button menu-button" type="button" onClick={() => setMobileMenuOpen((open) => !open)} aria-label="فتح القائمة"><Menu size={21} /></button>
            <div className="breadcrumb"><span>الرئيسية</span><ArrowLeft size={14} /><strong>{currentTitle}</strong></div>
          </div>
          <div className="topbar-actions">
            <ThemeToggle theme={theme} onToggle={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')} />
            <button className="pharmacy-switch admin-view-switch" type="button" onClick={() => navigateToView('client')}><ShoppingBag size={15} /> واجهة العميل</button>
            <div className="top-search">
              <Search size={17} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ابحث عن طلب أو منتج..." aria-label="البحث" />
              {search && <button type="button" onClick={() => setSearch('')} aria-label="مسح البحث"><X size={14} /></button>}
            </div>
            <button className="icon-button notification-button" type="button" onClick={() => showToast('لديك 3 إشعارات جديدة')} aria-label="الإشعارات">
              <Bell size={19} /><i />
            </button>
            <button className="top-profile" type="button" onClick={() => navigateToView('auth')}>
              <div className="avatar avatar-user">أ</div>
              <div><strong>أحمد محمد</strong><span>مدير الصيدلية</span></div>
              <ChevronDown size={15} />
            </button>
          </div>
        </header>

        <div className="page-content">
          {activeNav === 'overview' && (
            <>
              <div className="page-heading">
                <div><p className="eyebrow">الأحد، 24 نوفمبر 2024</p><h1>صباح الخير، أحمد <span>•</span></h1><p className="heading-subtitle">إليك نظرة سريعة على أداء صيدليتك اليوم.</p></div>
                <button className="primary-button" type="button" onClick={() => setActiveNav('products')}><Plus size={18} /> طلب جديد</button>
              </div>
              <section
                className="hero-banner"
                style={theme === 'dark' ? {
                  background: 'linear-gradient(145deg, #071711, #0d211c 58%, #102820)',
                } : undefined}
              >
                <div className="hero-pattern pattern-one" /><div className="hero-pattern pattern-two" />
                <div className="hero-copy"><div className="hero-kicker"><Sparkles size={15} /> نظرة اليوم</div><h2>رعاية أفضل،<br /><span>بكل بساطة.</span></h2><p>تابع طلباتك وأدر منتجاتك من مكان واحد.</p><button type="button" onClick={() => setActiveNav('orders')}>استعرض الطلبات <ArrowLeft size={15} /></button></div>
                <div className="hero-stat"><span>إجمالي مبيعات اليوم</span><strong>4,820 <small>ج.م</small></strong><div className="trend-up"><TrendingUp size={14} /> 12.8% <span>مقارنة بالأمس</span></div></div>
                <div className="hero-illustration"><div className="floating-card fc-one"><PackageCheck size={18} /><span>وصل طلب جديد</span><b>+ 180 ج.م</b></div><div className="medicine-shape"><Pill size={50} /></div><div className="floating-card fc-two"><div className="mini-avatar">س</div><span>سارة أحمد</span><b>تم التسليم</b></div></div>
              </section>
              <section className="stats-grid">
                <StatCard icon={ClipboardList} label="إجمالي الطلبات" value="128" change="8.4%" accent="green" helper="منذ بداية الشهر" />
                <StatCard icon={Clock3} label="طلبات قيد التنفيذ" value="12" change="3.2%" accent="orange" helper="تحتاج المتابعة" />
                <StatCard icon={Users} label="عملاء جدد" value="36" change="14.6%" accent="blue" helper="منذ بداية الشهر" />
                <StatCard icon={CreditCard} label="متوسط قيمة الطلب" value="86.40" suffix="ج.م" change="5.8%" accent="navy" helper="مقارنة بالشهر الماضي" />
              </section>
              <div className="dashboard-grid">
                <section className="panel orders-panel">
                  <PanelHeading title="آخر الطلبات" subtitle="تابع أحدث عمليات الشراء" action="عرض كل الطلبات" onAction={() => setActiveNav('orders')} />
                  <OrdersTable rows={orders.slice(0, 4)} compact onSelect={() => setActiveNav('orders')} />
                </section>
                <section className="panel quick-panel">
                  <PanelHeading title="إجراءات سريعة" subtitle="كل ما تحتاجه في متناولك" />
                  <div className="quick-actions">
                    <QuickAction icon={Plus} label="إضافة منتج" color="green" onClick={() => setActiveNav('products')} />
                    <QuickAction icon={FileText} label="وصفة جديدة" color="blue" onClick={() => showToast('هنفتح نموذج الوصفة قريبًا')} />
                    <QuickAction icon={Truck} label="تتبع التوصيل" color="orange" onClick={() => setActiveNav('orders')} />
                    <QuickAction icon={BarChart3} label="تقرير المبيعات" color="navy" onClick={() => setActiveNav('reports')} />
                  </div>
                  <div className="inventory-alert"><div className="alert-icon"><Activity size={17} /></div><div><strong>تنبيه المخزون</strong><p>4 منتجات قاربت على النفاد.</p></div><button type="button" onClick={() => setActiveNav('products')}>مراجعة</button></div>
                </section>
              </div>
              <section className="panel products-panel"><PanelHeading title="منتجات مقترحة" subtitle="الأكثر طلبًا هذا الأسبوع" action="عرض الكل" onAction={() => setActiveNav('products')} /><ProductGrid items={products.slice(0, 4)} onAdd={addToCart} /></section>
            </>
          )}

          {activeNav === 'orders' && <OrdersPage rows={filteredOrders} filter={orderFilter} onFilter={setOrderFilter} onSelect={() => showToast('تفاصيل الطلب ستكون متاحة قريبًا')} />}
          {activeNav === 'products' && <ProductsPage items={filteredProducts} category={selectedCategory} onCategory={setSelectedCategory} onAdd={addToCart} onNew={() => showToast('نموذج إضافة المنتج جاهز للربط')} />}
          {activeNav === 'customers' && <CustomersPage onAction={() => showToast('إدارة العملاء هتكون متاحة قريبًا')} />}
          {activeNav === 'reports' && <ReportsPage />}
        </div>
      </main>

      <button className="cart-fab" type="button" onClick={() => setCartOpen(true)} aria-label="فتح سلة الطلب">
        <ShoppingCart size={20} /><span>{cartCount}</span>
      </button>
      {cartOpen && <CartDrawer products={cartProducts} quantities={cartItems} total={cartTotal} onClose={() => setCartOpen(false)} onChange={changeQuantity} onCheckout={() => setOrderModalOpen(true)} />}
      {orderModalOpen && <OrderModal total={cartTotal} onClose={() => setOrderModalOpen(false)} onConfirm={confirmOrder} />}
      {toast && <div className="toast"><span className="toast-check"><Check size={15} /></span>{toast}</div>}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, suffix, change, accent, helper }: { icon: LucideIcon; label: string; value: string; suffix?: string; change: string; accent: string; helper: string }) {
  return <div className="stat-card"><div className={`stat-icon stat-${accent}`}><Icon size={19} /></div><div className="stat-details"><span>{label}</span><strong>{value} {suffix && <small>{suffix}</small>}</strong><div><span className="stat-change"><ArrowUpLeft size={12} />{change}</span><span className="stat-helper">{helper}</span></div></div></div>;
}

function PanelHeading({ title, subtitle, action, onAction }: { title: string; subtitle: string; action?: string; onAction?: () => void }) {
  return <div className="panel-heading"><div><h2>{title}</h2><p>{subtitle}</p></div>{action && <button type="button" onClick={onAction}>{action}<ArrowLeft size={14} /></button>}</div>;
}

function OrdersTable({ rows, compact = false, onSelect }: { rows: Order[]; compact?: boolean; onSelect: () => void }) {
  return <div className={`orders-table-wrap ${compact ? 'compact-table' : ''}`}><table><thead><tr><th>رقم الطلب</th><th>العميل</th><th>التفاصيل</th><th>القيمة</th><th>الحالة</th><th>التاريخ</th><th aria-label="إجراء" /></tr></thead><tbody>{rows.map((order) => <tr key={order.id} onClick={onSelect}><td><strong className="order-id">{order.id}</strong></td><td><div className="customer-cell"><div className="avatar avatar-customer">{order.initials}</div><strong>{order.customer}</strong></div></td><td className="muted-cell">{order.items}</td><td><strong>{formatPrice(order.amount)}</strong></td><td><span className={`status-pill ${statusStyles[order.status]}`}><i />{order.status}</span></td><td className="date-cell">{order.date}</td><td><button className="row-more" type="button" onClick={(event) => { event.stopPropagation(); onSelect(); }}><MoreHorizontal size={17} /></button></td></tr>)}</tbody></table>{rows.length === 0 && <div className="empty-state"><ClipboardList size={27} /><strong>لا توجد طلبات مطابقة</strong><span>جرّب تغيير البحث أو الفلتر.</span></div>}</div>;
}

function QuickAction({ icon: Icon, label, color, onClick }: { icon: LucideIcon; label: string; color: string; onClick: () => void }) {
  return <button className="quick-action" type="button" onClick={onClick}><span className={`quick-icon quick-${color}`}><Icon size={19} /></span><strong>{label}</strong><ArrowLeft size={15} /></button>;
}

function ProductGrid({ items, onAdd }: { items: Product[]; onAdd: (id: number) => void }) {
  return <div className="product-grid">{items.map((product) => <ProductCard key={product.id} product={product} onAdd={onAdd} />)}</div>;
}

function ProductCard({ product, onAdd }: { product: Product; onAdd: (id: number) => void }) {
  const Icon = product.icon;
  return <article className="product-card"><div className={`product-visual ${product.tone}`}>{product.badge && <span className="product-badge">{product.badge}</span>}<div className="product-art"><Icon size={42} strokeWidth={1.5} /><span>{product.category}</span></div><button className="heart-button" type="button" aria-label="إضافة للمفضلة"><HeartPulse size={16} /></button></div><div className="product-info"><div><h3>{product.name}</h3><p>{product.subtitle}</p></div><div className="product-buy"><strong>{formatPrice(product.price)}</strong>{product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}<button type="button" onClick={() => onAdd(product.id)} aria-label={`إضافة ${product.name}`}><Plus size={17} /></button></div></div></article>;
}

function OrdersPage({ rows, filter, onFilter, onSelect }: { rows: Order[]; filter: 'الكل' | Order['status']; onFilter: (value: 'الكل' | Order['status']) => void; onSelect: () => void }) {
  return <><div className="page-heading inner-heading"><div><p className="eyebrow">إدارة العمليات</p><h1>الطلبات <span className="heading-count">128</span></h1><p className="heading-subtitle">راجع الطلبات وتابع حالة التوصيل من مكان واحد.</p></div><button className="primary-button" type="button" onClick={() => onSelect()}><Plus size={18} /> إنشاء طلب</button></div><section className="panel full-panel"><div className="table-toolbar"><div className="filter-tabs">{(['الكل', 'جديد', 'قيد التجهيز', 'تم التسليم', 'ملغي'] as const).map((item) => <button key={item} className={filter === item ? 'selected' : ''} type="button" onClick={() => onFilter(item)}>{item}{item === 'جديد' && <em>4</em>}</button>)}</div><button className="outline-button" type="button"><Filter size={16} /> تصفية متقدمة</button></div><OrdersTable rows={rows} onSelect={onSelect} /></section></>;
}

function ProductsPage({ items, category, onCategory, onAdd, onNew }: { items: Product[]; category: 'الكل' | ProductCategory; onCategory: (value: 'الكل' | ProductCategory) => void; onAdd: (id: number) => void; onNew: () => void }) {
  return <><div className="page-heading inner-heading"><div><p className="eyebrow">كتالوج الصيدلية</p><h1>المنتجات <span className="heading-count">246</span></h1><p className="heading-subtitle">أدر مخزونك واعرض منتجاتك للعملاء بسهولة.</p></div><button className="primary-button" type="button" onClick={onNew}><Plus size={18} /> إضافة منتج</button></div><section className="panel full-panel"><div className="catalog-toolbar"><div className="category-tabs">{(['الكل', 'مسكنات', 'فيتامينات', 'عناية شخصية', 'أدوية مزمنة'] as const).map((item) => <button className={category === item ? 'selected' : ''} key={item} type="button" onClick={() => onCategory(item)}>{item}</button>)}</div><span className="result-count">{items.length} منتجات معروضة</span></div><ProductGrid items={items} onAdd={onAdd} />{items.length === 0 && <div className="empty-state"><Search size={27} /><strong>لم نجد هذا المنتج</strong><span>حاول البحث باسم مختلف.</span></div>}</section></>;
}

function CustomersPage({ onAction }: { onAction: () => void }) {
  const customers = [{ name: 'سارة أحمد', phone: '010 XXXX 4291', orders: 12, total: '1,248 ج.م', initials: 'سأ' }, { name: 'محمد إبراهيم', phone: '011 XXXX 1820', orders: 8, total: '920 ج.م', initials: 'مإ' }, { name: 'نورا خالد', phone: '012 XXXX 0834', orders: 6, total: '680 ج.م', initials: 'نك' }, { name: 'ريهام حسن', phone: '015 XXXX 7102', orders: 4, total: '412 ج.م', initials: 'رح' }];
  return <><div className="page-heading inner-heading"><div><p className="eyebrow">علاقات العملاء</p><h1>العملاء <span className="heading-count">842</span></h1><p className="heading-subtitle">تعرف على عملائك وقدم لهم تجربة أفضل.</p></div><button className="primary-button" type="button" onClick={onAction}><Plus size={18} /> إضافة عميل</button></div><section className="panel full-panel"><PanelHeading title="عملاؤك النشطون" subtitle="العملاء الأكثر تفاعلًا مع صيدليتك" action="تصدير القائمة" onAction={onAction} /><div className="customers-grid">{customers.map((customer) => <button className="customer-card" key={customer.name} type="button" onClick={onAction}><div className="customer-card-head"><div className="avatar avatar-customer">{customer.initials}</div><div><strong>{customer.name}</strong><span>{customer.phone}</span></div><MoreHorizontal size={17} /></div><div className="customer-card-stats"><span><b>{customer.orders}</b> طلبات</span><span><b>{customer.total}</b> إجمالي الإنفاق</span></div></button>)}</div></section></>;
}

function ReportsPage() {
  const bars = [48, 66, 54, 78, 62, 88, 73, 96, 82, 68, 90, 78];
  return <><div className="page-heading inner-heading"><div><p className="eyebrow">تحليل الأداء</p><h1>التقارير</h1><p className="heading-subtitle">راقب نمو صيدليتك واتخذ قرارات أذكى.</p></div><button className="outline-button report-period" type="button"><CalendarDays size={16} /> آخر 30 يومًا <ChevronDown size={15} /></button></div><div className="report-grid"><section className="panel chart-panel"><PanelHeading title="نمو المبيعات" subtitle="إجمالي المبيعات خلال آخر 30 يومًا" action="هذا الشهر" /><div className="chart-summary"><strong>18,640 <small>ج.م</small></strong><span className="positive-label"><TrendingUp size={14} /> 18.6%</span></div><div className="chart"><div className="chart-lines"><i /><i /><i /><i /></div><div className="bars">{bars.map((height, index) => <div className="bar-group" key={index}><span className="bar" style={{ height: `${height}%` }} /><small>{index % 2 === 0 ? `${index + 1} ن` : ''}</small></div>)}</div></div></section><section className="panel breakdown-panel"><PanelHeading title="مصادر الطلبات" subtitle="كيف يصل عملاؤك إليك؟" /><div className="donut-wrap"><div className="donut"><div><strong>842</strong><span>طلب</span></div></div><div className="legend"><span><i className="legend-green" />تطبيق DawaGO <b>64%</b></span><span><i className="legend-blue" />الطلبات المباشرة <b>24%</b></span><span><i className="legend-yellow" />وصفات طبية <b>12%</b></span></div></div></section></div><section className="panel insight-panel"><div className="insight-icon"><Sparkles size={20} /></div><div><strong>نصيحة اليوم</strong><p>المنتجات الصحية والعناية الشخصية تحقق نموًا أعلى بنسبة 22% هذا الشهر. جرّب إبرازها في واجهة متجرك.</p></div><ArrowLeft size={18} /></section></>;
}

function CartDrawer({ products: items, quantities, total, onClose, onChange, onCheckout }: { products: Product[]; quantities: Record<number, number>; total: number; onClose: () => void; onChange: (id: number, delta: number) => void; onCheckout: () => void }) {
  return <><div className="drawer-backdrop" onClick={onClose} /><aside className="cart-drawer"><div className="drawer-header"><div><span className="eyebrow">طلب سريع</span><h2>سلة المشتريات <em>{Object.values(quantities).reduce((sum, count) => sum + count, 0)}</em></h2></div><button className="icon-button" type="button" onClick={onClose} aria-label="إغلاق السلة"><X size={19} /></button></div>{items.length === 0 ? <div className="drawer-empty"><ShoppingCart size={35} /><strong>السلة فارغة</strong><p>أضف المنتجات التي تحتاجها للبدء.</p></div> : <><div className="cart-items">{items.map((product) => <div className="cart-item" key={product.id}><div className={`cart-thumb ${product.tone}`}><product.icon size={22} /></div><div className="cart-item-info"><strong>{product.name}</strong><span>{formatPrice(product.price)}</span><div className="quantity-control"><button type="button" onClick={() => onChange(product.id, -1)}>-</button><b>{quantities[product.id]}</b><button type="button" onClick={() => onChange(product.id, 1)}>+</button></div></div><button className="remove-item" type="button" onClick={() => onChange(product.id, -quantities[product.id])} aria-label="حذف المنتج"><Trash2 size={15} /></button></div>)}</div><div className="drawer-summary"><div><span>المجموع الفرعي</span><strong>{formatPrice(total)}</strong></div><div><span>التوصيل</span><strong className="free-delivery">مجاني</strong></div><div className="summary-total"><span>الإجمالي</span><strong>{formatPrice(total)}</strong></div><button className="primary-button checkout-button" type="button" onClick={onCheckout}>إتمام الطلب <ArrowLeft size={16} /></button></div></>}</aside></>;
}

function OrderModal({ total, onClose, onConfirm }: { total: number; onClose: () => void; onConfirm: () => void }) {
  return <div className="modal-backdrop"><div className="confirm-modal"><button className="modal-close" type="button" onClick={onClose} aria-label="إغلاق"><X size={18} /></button><div className="modal-icon"><Truck size={25} /></div><span className="eyebrow">تأكيد الطلب</span><h2>هل تريد إرسال الطلب؟</h2><p>سيتم تجهيز طلبك وتوصيله إلى الفرع الرئيسي. إجمالي الطلب <strong>{formatPrice(total)}</strong>.</p><div className="delivery-preview"><div className="mini-icon"><MapPinIcon /></div><div><span>عنوان التوصيل</span><strong>الفرع الرئيسي · شارع التحرير، القاهرة</strong></div><ChevronDown size={16} /></div><div className="modal-actions"><button className="outline-button" type="button" onClick={onClose}>العودة للسلة</button><button className="primary-button" type="button" onClick={onConfirm}>تأكيد الطلب <Check size={16} /></button></div></div></div>;
}

function MapPinIcon() {
  return <span className="map-pin">●</span>;
}

export default App;
