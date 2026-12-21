import { useEffect, useMemo, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';
import ThemeToggle, { type Theme } from '@/components/ThemeToggle';
import {
  Activity,
  ArrowLeft,
  Bell,
  Box,
  Check,
  CheckCircle2,
  ChevronDown,
  Heart,
  HeartPulse,
  LayoutDashboard,
  Menu,
  Minus,
  PackageCheck,
  Pill,
  Plus,
  Receipt,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Stethoscope,
  Store,
  X,
} from 'lucide-react';

type ClientViewProps = {
  theme: Theme;
  onToggleTheme: () => void;
  onOpenPharmacy: () => void;
  onOpenAuth: () => void;
};
type ClientCategory = 'الكل' | 'مسكنات' | 'فيتامينات' | 'عناية شخصية' | 'عناية الطفل';

type ClientProduct = {
  id: number;
  name: string;
  subtitle: string;
  price: number;
  oldPrice?: number;
  category: Exclude<ClientCategory, 'الكل'>;
  badge?: string;
  rating: number;
  icon: LucideIcon;
  tone: string;
  source?: 'api' | 'fake';
};

const clientProducts: ClientProduct[] = [
  { id: 1, name: 'بانا دول إكسترا', subtitle: 'مسكن وخافض للحرارة · 24 قرص', price: 18.5, oldPrice: 22, category: 'مسكنات', badge: 'الأكثر مبيعًا', rating: 4.9, icon: Pill, tone: 'tone-green' },
  { id: 2, name: 'فيتامين D3', subtitle: 'دعم المناعة والعظام · 30 كبسولة', price: 42, category: 'فيتامينات', rating: 4.8, icon: Activity, tone: 'tone-yellow' },
  { id: 3, name: 'سيتافيل غسول لطيف', subtitle: 'للبشرة الحساسة · 236 مل', price: 67, category: 'عناية شخصية', badge: 'جديد', rating: 4.7, icon: Sparkles, tone: 'tone-blue' },
  { id: 4, name: 'أوميجا 3 بلس', subtitle: 'صحة القلب والدماغ · 60 كبسولة', price: 55, category: 'فيتامينات', rating: 4.9, icon: HeartPulse, tone: 'tone-orange' },
  { id: 5, name: 'كونجستال', subtitle: 'لأعراض البرد والإنفلونزا · 20 قرص', price: 15, category: 'مسكنات', rating: 4.6, icon: Stethoscope, tone: 'tone-navy' },
  { id: 6, name: 'مرطب سيرافي', subtitle: 'ترطيب عميق · 177 مل', price: 89, category: 'عناية شخصية', rating: 4.8, icon: Box, tone: 'tone-lilac' },
  { id: 7, name: 'بيبانثين كريم', subtitle: 'ترطيب وحماية البشرة · 30 جم', price: 31, category: 'عناية الطفل', rating: 4.9, icon: Heart, tone: 'tone-pink' },
  { id: 8, name: 'مولتي فيتامين', subtitle: 'دعم يومي متكامل · 60 قرص', price: 73, category: 'فيتامينات', rating: 4.7, icon: PackageCheck, tone: 'tone-mint' },
];

const categories: { label: ClientCategory; icon: LucideIcon }[] = [
  { label: 'الكل', icon: ShoppingBag },
  { label: 'مسكنات', icon: Pill },
  { label: 'فيتامينات', icon: Activity },
  { label: 'عناية شخصية', icon: Sparkles },
  { label: 'عناية الطفل', icon: Heart },
];

const formatPrice = (value: number) => `${value.toFixed(value % 1 ? 2 : 0)} ج.م`;

export default function ClientView({ theme, onToggleTheme, onOpenPharmacy, onOpenAuth }: ClientViewProps) {
  const [category, setCategory] = useState<ClientCategory>('الكل');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<Record<number, number>>({ 1: 1, 3: 1 });
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [productDetail, setProductDetail] = useState<ClientProduct | null>(null);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [toast, setToast] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [apiProducts, setApiProducts] = useState<ClientProduct[] | null>(null);
  const [searchStatus, setSearchStatus] = useState('');

  const visibleProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    const fallbackProducts = clientProducts.filter((product) => {
      const matchesCategory = category === 'الكل' || product.category === category;
      const matchesSearch = !term || `${product.name} ${product.subtitle}`.toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    });
    return apiProducts ?? fallbackProducts;
  }, [apiProducts, category, search]);
  const cartProducts = useMemo(() => clientProducts.filter((product) => cart[product.id]), [cart]);
  const cartCount = Object.values(cart).reduce((sum, value) => sum + value, 0);
  const cartTotal = cartProducts.reduce((sum, product) => sum + product.price * (cart[product.id] ?? 0), 0);

  useEffect(() => {
    const query = search.trim();
    if (query.length < 2) {
      setApiProducts(null);
      setSearchStatus('');
      return;
    }

    let cancelled = false;
    setSearchStatus('جاري البحث في API...');
    const timeout = window.setTimeout(async () => {
      try {
        const response = await fetch(`https://mahmoud2albehwar.pythonanywhere.com/api/public/search-medications?query=${encodeURIComponent(query)}`);
        const result = await response.json();
        if (cancelled) return;

        if (result.status === 'success' && Array.isArray(result.data) && result.data.length > 0) {
          const mapped = result.data.map((item: Record<string, unknown>, index: number): ClientProduct => {
            const pharmacyName = String(item.pharmacy_name ?? 'صيدلية قريبة');
            const address = String(item.full_address ?? '');
            const availableStock = Number(item.available_stock ?? 0);
            const unitsPerPackage = Number(item.units_per_package ?? 1);
            const packages = Math.floor(availableStock / unitsPerPackage);
            const extraUnits = availableStock % unitsPerPackage;
            const stockText = availableStock > 0
              ? `${packages > 0 ? `${packages} علبة` : ''}${packages > 0 && extraUnits > 0 ? ' و ' : ''}${extraUnits > 0 ? `${extraUnits} وحدة` : ''}`
              : 'نفذت الكمية';

            return {
              id: Number(item.inventory_id ?? index + 100),
              name: String(item.med_name ?? item.name ?? query),
              subtitle: `${pharmacyName} · ${address || stockText}`,
              price: Number(item.unit_price ?? item.price ?? 0),
              category: 'مسكنات',
              badge: availableStock > 0 ? 'متوفر الآن' : 'قائمة انتظار',
              rating: 4.8,
              icon: Pill,
              tone: 'tone-green',
              source: 'api',
            };
          });
          setApiProducts(mapped);
          setSearchStatus(`تم العثور على ${mapped.length} نتيجة من API`);
        } else {
          setApiProducts(null);
          setSearchStatus('لا توجد نتائج في API، تم عرض بيانات تجريبية');
        }
      } catch {
        if (!cancelled) {
          setApiProducts(null);
          setSearchStatus('تعذر الاتصال بـ API، تم عرض بيانات تجريبية');
        }
      }
    }, 450);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [search]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  };

  const addToCart = (productId: number) => {
    setCart((current) => ({ ...current, [productId]: (current[productId] ?? 0) + 1 }));
    const product = clientProducts.find((item) => item.id === productId);
    showToast(`تمت إضافة ${product?.name ?? 'المنتج'} إلى سلتك`);
  };

  const changeQuantity = (productId: number, delta: number) => {
    setCart((current) => {
      const nextValue = (current[productId] ?? 0) + delta;
      if (nextValue <= 0) {
        const next = { ...current };
        delete next[productId];
        return next;
      }
      return { ...current, [productId]: nextValue };
    });
  };

  const confirmOrder = () => {
    setCart({});
    setCheckoutOpen(false);
    setCartOpen(false);
    setOrderPlaced(true);
  };

  const selectCategory = (nextCategory: ClientCategory) => {
    setCategory(nextCategory);
    document.getElementById('client-products')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="client-app" dir="rtl">
      <header className="client-header">
        <div className="client-header-inner">
          <button className="client-brand" type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <BrandLogo compact variant={theme === 'dark' ? 'greenWhite' : 'black'} />
          </button>
          <nav className={`client-nav ${mobileMenuOpen ? 'client-nav-open' : ''}`}>
            <button className="client-nav-active" type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>الرئيسية</button>
            <button type="button" onClick={() => selectCategory('الكل')}>تسوق الآن</button>
            <button type="button" onClick={() => showToast('خدمة الوصفة الطبية قادمة قريبًا')}>الوصفات الطبية</button>
            <button type="button" onClick={() => showToast('تابع حالة طلبك من هنا بعد إتمامه')}>حالة الطلب</button>
          </nav>
          <div className="client-header-actions">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <button className="pharmacy-switch" type="button" onClick={onOpenPharmacy}><LayoutDashboard size={15} /> لوحة الصيدلية</button>
            <button className="client-icon-button" type="button" onClick={() => showToast('لديك إشعاران جديدان')} aria-label="الإشعارات"><Bell size={19} /><i /></button>
            <button className="client-icon-button cart-button" type="button" onClick={() => setCartOpen(true)} aria-label="السلة"><ShoppingCart size={19} /><em>{cartCount}</em></button>
            <button className="client-account" type="button" onClick={onOpenAuth}><span className="client-avatar">س</span><span className="client-account-copy"><strong>سارة أحمد</strong><small>تسجيل الخروج</small></span><ChevronDown size={15} /></button>
            <button className="client-mobile-menu" type="button" onClick={() => setMobileMenuOpen((open) => !open)} aria-label="فتح القائمة"><Menu size={20} /></button>
          </div>
        </div>
      </header>

      <main>
        <section
          className="client-hero"
          style={theme === 'dark' ? {
            background: 'linear-gradient(110deg, #071711, #0d211c 58%, #102820)',
          } : undefined}
        >
          <div className="client-hero-inner">
            <div className="client-hero-copy">
              <div className="client-eyebrow"><Sparkles size={14} /> رعاية صحية أقرب إليك</div>
              <h1>كل ما تحتاجه لصحتك،<br /><span>في مكان واحد.</span></h1>
              <p>اختار المنتجات اللي محتاجها، واطلبها من أقرب صيدلية واستلمها بسهولة.</p>
              <div className="client-search-box"><Search size={19} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ابحث عن دواء، فيتامين أو منتج عناية..." aria-label="البحث عن منتج" />{search && <button type="button" onClick={() => setSearch('')} aria-label="مسح البحث"><X size={15} /></button>}<button type="button" onClick={() => document.getElementById('client-products')?.scrollIntoView({ behavior: 'smooth' })}>بحث</button></div>
              {searchStatus && <div className="client-search-status">{searchStatus}</div>}
              <div className="client-trust-row"><span><ShieldCheck size={15} /> منتجات أصلية</span><span><Store size={15} /> استلام سريع</span><span><CheckCircle2 size={15} /> دفع آمن</span></div>
            </div>
            <div className="client-hero-art">
              <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
              <div className="hero-bottle"><div className="bottle-cap" /><div className="bottle-label"><span>Dawa</span><strong>GO</strong><small>CARE</small></div></div>
              <div className="hero-float hero-float-top"><div className="float-icon"><PackageCheck size={17} /></div><span>استلام من الصيدلية</span><strong>جاهز خلال دقائق</strong></div>
              <div className="hero-float hero-float-bottom"><div className="float-icon green-float"><Check size={16} /></div><span>طلبك بأمان</span><strong>تحت رعاية DawaGO</strong></div>
            </div>
          </div>
        </section>

        <div className="client-container">
          <section className="client-categories-section">
            <div className="client-section-heading"><div><span className="client-section-kicker">اكتشف مجموعتنا</span><h2>تسوق حسب الفئة</h2></div><button type="button" onClick={() => selectCategory('الكل')}>عرض كل المنتجات <ArrowLeft size={15} /></button></div>
            <div className="client-category-row">{categories.map(({ label, icon: Icon }) => <button className={`client-category ${category === label ? 'selected' : ''}`} key={label} type="button" onClick={() => selectCategory(label)}><span><Icon size={22} /></span><strong>{label}</strong><small>{label === 'الكل' ? '246 منتج' : 'متوفر الآن'}</small></button>)}</div>
          </section>

          <section className="client-products-section" id="client-products">
            <div className="client-section-heading"><div><span className="client-section-kicker">اختياراتنا لك</span><h2>{category === 'الكل' ? 'الأكثر طلبًا' : category}</h2></div><div className="client-sort"><span>{visibleProducts.length} منتجات</span><button type="button" onClick={() => showToast('الترتيب حسب الأكثر طلبًا')} >الأكثر طلبًا <ChevronDown size={14} /></button></div></div>
            {visibleProducts.length > 0 ? <div className="client-product-grid">{visibleProducts.map((product) => <ClientProductCard key={product.id} product={product} onAdd={addToCart} onOpen={() => setProductDetail(product)} />)}</div> : <div className="client-empty"><Search size={28} /><strong>لم نجد منتجات بهذا الاسم</strong><span>جرّب البحث بكلمة مختلفة أو اختر فئة أخرى.</span></div>}
          </section>

          <section className="client-services">
            <div className="service-card service-main"><div className="service-copy"><span>خدمة الوصفات الطبية</span><strong>متشيلش هم الروشتة<br />نحن نهتم بالباقي.</strong><p>ارفع روشتتك وسيقوم فريقنا بتجهيز طلبك.</p><button type="button" onClick={() => showToast('سيتم تفعيل رفع الوصفة قريبًا')}>ارفع وصفتك <ArrowLeft size={15} /></button></div><div className="service-document"><Receipt size={34} /><span>وصفة طبية</span><i><Check size={13} /></i></div></div>
            <div className="service-card service-track"><div className="service-icon"><Store size={23} /></div><div><span>طلبك الحالي</span><strong>جاهز للاستلام</strong><p>استلمه من صيدلية الشفاء</p></div><button type="button" onClick={() => showToast('طلبك جاهز للاستلام من صيدلية الشفاء')}><ArrowLeft size={17} /></button></div>
          </section>
        </div>
      </main>

      <footer className="client-footer"><div className="client-footer-inner"><span>© 2024 DawaGO</span><span>صحتك أولويتنا، دائمًا.</span><div><button type="button" onClick={() => showToast('سياسة الخصوصية قادمة قريبًا')}>الخصوصية</button><button type="button" onClick={() => showToast('تواصل معنا على مدار الساعة')}>تواصل معنا</button></div></div></footer>

      {cartOpen && <ClientCartDrawer products={cartProducts} quantities={cart} total={cartTotal} onClose={() => setCartOpen(false)} onChange={changeQuantity} onCheckout={() => setCheckoutOpen(true)} />}
      {checkoutOpen && <ClientCheckout total={cartTotal} onClose={() => setCheckoutOpen(false)} onConfirm={confirmOrder} />}
      {productDetail && <ClientProductModal product={productDetail} onClose={() => setProductDetail(null)} onAdd={() => { addToCart(productDetail.id); setProductDetail(null); }} />}
      {orderPlaced && <ClientSuccess onClose={() => setOrderPlaced(false)} />}
      {toast && <div className="toast client-toast"><span className="toast-check"><Check size={15} /></span>{toast}</div>}
    </div>
  );
}

function ClientProductCard({ product, onAdd, onOpen }: { product: ClientProduct; onAdd: (id: number) => void; onOpen: () => void }) {
  const Icon = product.icon;
  return <article className="client-product-card" onClick={onOpen}><div className={`client-product-visual ${product.tone}`}>{product.badge && <span className="client-product-badge">{product.badge}</span>}<button className="client-favorite" type="button" onClick={(event) => { event.stopPropagation(); }} aria-label="إضافة للمفضلة"><Heart size={17} /></button><div className="client-product-art"><Icon size={54} strokeWidth={1.4} /><span>{product.category}</span></div></div><div className="client-product-info"><h3>{product.name}</h3><p>{product.subtitle}</p><div className="client-rating"><Star size={12} fill="currentColor" /><b>{product.rating}</b><span>(120 تقييم)</span></div><div className="client-product-bottom"><div><strong>{formatPrice(product.price)}</strong>{product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}</div><button type="button" onClick={(event) => { event.stopPropagation(); onAdd(product.id); }}><Plus size={17} /> أضف للسلة</button></div></div></article>;
}

function ClientCartDrawer({ products, quantities, total, onClose, onChange, onCheckout }: { products: ClientProduct[]; quantities: Record<number, number>; total: number; onClose: () => void; onChange: (id: number, delta: number) => void; onCheckout: () => void }) {
  const count = Object.values(quantities).reduce((sum, value) => sum + value, 0);
  return <><div className="client-overlay" onClick={onClose} /><aside className="client-cart-drawer"><div className="client-drawer-head"><div><span className="client-section-kicker">مشترياتك</span><h2>سلة التسوق <em>{count}</em></h2></div><button className="client-close" type="button" onClick={onClose} aria-label="إغلاق"><X size={19} /></button></div>{products.length === 0 ? <div className="client-cart-empty"><ShoppingCart size={38} /><strong>سلتك فارغة</strong><span>ابدأ بإضافة المنتجات التي تحتاجها.</span></div> : <><div className="client-cart-list">{products.map((product) => { const Icon = product.icon; return <div className="client-cart-item" key={product.id}><div className={`client-cart-thumb ${product.tone}`}><Icon size={25} /></div><div className="client-cart-item-copy"><strong>{product.name}</strong><span>{formatPrice(product.price)}</span><div className="client-quantity"><button type="button" onClick={() => onChange(product.id, -1)}><Minus size={13} /></button><b>{quantities[product.id]}</b><button type="button" onClick={() => onChange(product.id, 1)}><Plus size={13} /></button></div></div><button className="client-remove" type="button" onClick={() => onChange(product.id, -quantities[product.id])} aria-label="حذف المنتج"><X size={15} /></button></div>; })}</div><div className="client-cart-summary"><div><span>المجموع الفرعي</span><strong>{formatPrice(total)}</strong></div><div className="client-total"><span>الإجمالي</span><strong>{formatPrice(total)}</strong></div><button className="client-primary-button" type="button" onClick={onCheckout}>إتمام الطلب <ArrowLeft size={16} /></button><small><ShieldCheck size={13} /> بياناتك محمية وآمنة</small></div></>}</aside></>;
}

function ClientCheckout({ total, onClose, onConfirm }: { total: number; onClose: () => void; onConfirm: () => void }) {
  return <div className="client-modal-overlay"><div className="client-checkout-modal"><button className="client-close" type="button" onClick={onClose} aria-label="إغلاق"><X size={19} /></button><div className="checkout-heading"><span className="checkout-number">1</span><div><span className="client-section-kicker">الخطوة الأخيرة</span><h2>أكمل طلبك</h2></div></div><div className="checkout-field-group"><label>صيدلية الاستلام</label><button className="checkout-address" type="button"><span className="checkout-address-icon"><Store size={17} /></span><span><strong>صيدلية الشفاء</strong><small>شارع التحرير، القاهرة</small></span><ChevronDown size={16} /></button></div><div className="checkout-field-group"><label>طريقة الدفع</label><button className="checkout-address" type="button"><span className="checkout-address-icon card-icon"><Receipt size={17} /></span><span><strong>الدفع عند الاستلام</strong><small>ادفع نقدًا عند استلام طلبك</small></span><ChevronDown size={16} /></button></div><div className="checkout-note"><Store size={16} /><span>استلام الطلب من الصيدلية: <strong>اليوم، خلال 30 دقيقة</strong></span></div><div className="checkout-final"><span>الإجمالي المستحق</span><strong>{formatPrice(total)}</strong></div><button className="client-primary-button" type="button" onClick={onConfirm}>تأكيد الطلب <Check size={17} /></button></div></div>;
}

function ClientProductModal({ product, onClose, onAdd }: { product: ClientProduct; onClose: () => void; onAdd: () => void }) {
  const Icon = product.icon;
  return <div className="client-modal-overlay"><div className="client-product-modal"><button className="client-close" type="button" onClick={onClose} aria-label="إغلاق"><X size={19} /></button><div className={`client-modal-product-art ${product.tone}`}><Icon size={70} strokeWidth={1.3} /></div><div className="client-modal-product-copy"><span className="client-section-kicker">{product.category}</span><h2>{product.name}</h2><p>{product.subtitle}</p><div className="client-rating modal-rating"><Star size={14} fill="currentColor" /><b>{product.rating}</b><span>تقييمات العملاء</span></div><div className="client-modal-price"><strong>{formatPrice(product.price)}</strong>{product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}</div><div className="client-modal-actions"><button className="client-primary-button" type="button" onClick={onAdd}><ShoppingCart size={16} /> أضف إلى السلة</button><button className="client-secondary-button" type="button" onClick={onClose}>متابعة التسوق</button></div></div></div></div>;
}

function ClientSuccess({ onClose }: { onClose: () => void }) {
  return <div className="client-modal-overlay"><div className="client-success-modal"><div className="success-check"><Check size={28} /></div><span className="client-section-kicker">تم بنجاح</span><h2>طلبك جاهز للاستلام</h2><p>شكرًا لاختيارك DawaGO. استلم طلبك من صيدلية الشفاء لما يكون جاهز.</p><div className="success-order"><div><span>رقم الطلب</span><strong>#DG-1049</strong></div><div><span>مكان الاستلام</span><strong>صيدلية الشفاء</strong></div></div><button className="client-primary-button" type="button" onClick={onClose}>العودة للتسوق <ArrowLeft size={16} /></button></div></div>;
}
