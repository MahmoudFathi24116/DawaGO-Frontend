import { useEffect, useRef, useState, type FormEvent } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Store,
  UserRound,
} from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';
import ThemeToggle, { type Theme } from '@/components/ThemeToggle';

export type AuthRole = 'client' | 'pharmacy';

type AuthPageProps = {
  theme: Theme;
  onToggleTheme: () => void;
  onAuthenticate: (role: AuthRole) => void;
};

type Coordinates = {
  latitude: number;
  longitude: number;
};

const governorates = [
  'القاهرة', 'الجيزة', 'الإسكندرية', 'الدقهلية', 'البحر الأحمر', 'البحيرة',
  'الفيوم', 'الغربية', 'الإسماعيلية', 'المنوفية', 'المنيا', 'القليوبية',
  'الوادي الجديد', 'السويس', 'الشرقية', 'أسوان', 'أسيوط', 'بني سويف',
  'بورسعيد', 'دمياط', 'جنوب سيناء', 'كفر الشيخ', 'مطروح', 'الأقصر',
  'قنا', 'شمال سيناء', 'سوهاج',
];

export default function AuthPage({ theme, onToggleTheme, onAuthenticate }: AuthPageProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [role, setRole] = useState<AuthRole>('client');
  const [showPassword, setShowPassword] = useState(false);
  const [coordinates, setCoordinates] = useState<Coordinates>({
    latitude: 30.0444,
    longitude: 31.2357,
  });
  const [error, setError] = useState('');

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    const form = event.currentTarget;
    const formData = new FormData(form);

    if (mode === 'signup') {
      const phone = String(formData.get('phone') ?? '').trim();
      const password = String(formData.get('password') ?? '');
      const confirmPassword = String(formData.get('confirmPassword') ?? '');

      if (!/^01[0125][0-9]{8}$/.test(phone)) {
        setError('ادخل رقم موبايل مصري صحيح من 11 رقم.');
        return;
      }

      if (password !== confirmPassword) {
        setError('كلمتا المرور غير متطابقتين.');
        return;
      }

      if (role === 'pharmacy') {
        const requiredPharmacyFields = ['pharmacyName', 'governorate', 'city', 'district'];
        if (requiredPharmacyFields.some((field) => !String(formData.get(field) ?? '').trim())) {
          setError('اكمل بيانات الصيدلية والعنوان.');
          return;
        }
      }
    }

    localStorage.setItem('userRole', role === 'client' ? 'customer' : 'pharmacy');
    onAuthenticate(role);
  };

  return (
    <div className="auth-page" dir="rtl">
      <div className="auth-shell">
        <section className="auth-form-side">
          <header className="auth-header">
            <BrandLogo variant={theme === 'dark' ? 'greenWhite' : 'black'} />
            <div className="auth-header-actions">
              <span className="auth-secure"><LockKeyhole size={14} /> عرض تجريبي آمن</span>
              <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            </div>
          </header>

          <div className="auth-form-wrap">
            <div className="auth-heading">
              <span className="auth-kicker">{mode === 'signin' ? 'أهلاً بيك تاني' : 'ابدأ معانا دلوقتي'}</span>
              <h1>{mode === 'signin' ? 'تسجيل الدخول' : 'إنشاء حساب جديد'}</h1>
              <p>{mode === 'signin' ? 'اختر نوع الحساب وادخل بياناتك للعرض التجريبي.' : 'الحساب التجريبي هيوفر لك تجربة كاملة من غير اتصال حقيقي.'}</p>
            </div>

            <div className="auth-role-tabs" aria-label="نوع الحساب">
              <button type="button" className={role === 'client' ? 'selected' : ''} onClick={() => setRole('client')}>
                <UserRound size={18} /><span><strong>عميل</strong><small>ابحث واحجز الدواء</small></span>
              </button>
              <button type="button" className={role === 'pharmacy' ? 'selected' : ''} onClick={() => setRole('pharmacy')}>
                <Store size={18} /><span><strong>صيدلية</strong><small>إدارة المخزون والطلبات</small></span>
              </button>
            </div>

            <div className="auth-mode-tabs">
              <button type="button" className={mode === 'signin' ? 'selected' : ''} onClick={() => setMode('signin')}>تسجيل الدخول</button>
              <button type="button" className={mode === 'signup' ? 'selected' : ''} onClick={() => setMode('signup')}>حساب جديد</button>
            </div>

            <form className="auth-form" onSubmit={submit}>
              {mode === 'signup' && (
                <>
                  <label>
                    <span>الاسم بالكامل</span>
                    <div className="auth-input"><UserRound size={17} /><input name="fullName" type="text" placeholder="مثال: سارة أحمد" required /></div>
                  </label>
                  <label>
                    <span>البريد الإلكتروني</span>
                    <div className="auth-input"><Mail size={17} /><input name="email" type="email" placeholder="name@example.com" required /></div>
                  </label>
                  <label>
                    <span>رقم الهاتف</span>
                    <div className="auth-input"><Phone size={17} /><input name="phone" type="tel" inputMode="tel" placeholder="01012345678" required /></div>
                  </label>
                  {role === 'pharmacy' && (
                    <div className="auth-pharmacy-fields">
                      <div className="auth-section-title"><Store size={16} /> بيانات الصيدلية والعنوان</div>
                      <label>
                        <span>اسم الصيدلية</span>
                        <div className="auth-input"><Store size={17} /><input name="pharmacyName" type="text" placeholder="مثال: صيدلية الشفاء" required /></div>
                      </label>
                      <div className="auth-field-grid">
                        <label>
                          <span>المحافظة</span>
                          <div className="auth-input auth-select"><MapPin size={17} /><select name="governorate" defaultValue="" required><option value="" disabled>اختر المحافظة</option>{governorates.map((governorate) => <option key={governorate} value={governorate}>{governorate}</option>)}</select></div>
                        </label>
                        <label>
                          <span>المركز / المدينة</span>
                          <div className="auth-input"><MapPin size={17} /><input name="city" type="text" placeholder="المركز أو المدينة" required /></div>
                        </label>
                      </div>
                      <label>
                        <span>الحي / القرية / اسم الشارع</span>
                        <div className="auth-input"><MapPin size={17} /><input name="district" type="text" placeholder="الحي أو القرية أو الشارع" required /></div>
                      </label>
                      <label>
                        <span>رابط Google Maps (اختياري)</span>
                        <div className="auth-input"><Navigation size={17} /><input name="googleMaps" type="url" placeholder="https://maps.google.com/..." /></div>
                      </label>
                    </div>
                  )}
                  <LocationPicker coordinates={coordinates} onChange={setCoordinates} />
                </>
              )}

              {mode === 'signin' && (
                <label>
                  <span>البريد الإلكتروني</span>
                  <div className="auth-input"><Mail size={17} /><input name="email" type="email" placeholder="name@example.com" required /></div>
                </label>
              )}

              <label>
                <span>كلمة المرور</span>
                <div className="auth-input"><LockKeyhole size={17} /><input name="password" type={showPassword ? 'text' : 'password'} placeholder="••••••••" required /><button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
              </label>

              {mode === 'signup' && (
                <label>
                  <span>تأكيد كلمة المرور</span>
                  <div className="auth-input"><LockKeyhole size={17} /><input name="confirmPassword" type={showPassword ? 'text' : 'password'} placeholder="••••••••" required /></div>
                </label>
              )}

              {error && <div className="auth-error" role="alert">{error}</div>}
              {mode === 'signin' && <button className="auth-forgot" type="button">نسيت كلمة المرور؟</button>}
              <button className="auth-submit" type="submit">{mode === 'signin' ? 'دخول تجريبي' : 'إنشاء الحساب'} <ArrowLeft size={17} /></button>
            </form>

            <div className="auth-terms">
              <Check size={14} />
              <span>هذا عرض تفاعلي: لا يتم إرسال بيانات أو مصادقة حقيقية.</span>
            </div>
          </div>
        </section>

        <aside
          className="auth-visual"
          style={theme === 'dark' ? {
            background: 'linear-gradient(145deg, #071711, #0d211c 58%, #102820)',
          } : undefined}
        >
          <div className="auth-orb auth-orb-one" />
          <div className="auth-orb auth-orb-two" />
          <BrandLogo variant="white" className="auth-visual-logo" />
          <div className="auth-visual-copy">
            <span className="auth-visual-kicker">{role === 'client' ? 'للعميل' : 'للصيدلية'}</span>
            <h2>{role === 'client' ? 'دواؤك أقرب لك،' : 'إدارة أسهل،'}<br /><span>{role === 'client' ? 'من غير تعقيد.' : 'ورعاية أفضل.'}</span></h2>
            <p>{role === 'client' ? 'ابحث عن الدواء، اعرف أقرب صيدلية، وتابع طلبك بسهولة.' : 'تابع الطلبات، أدر المخزون، وخلّي يومك أنظم.'}</p>
          </div>
          <div className="auth-preview">
            <div className="auth-preview-top"><span /><span /><span /></div>
            <div className="auth-preview-content">
              <div className="auth-preview-icon">{role === 'client' ? <UserRound size={25} /> : <Store size={25} />}</div>
              <strong>{role === 'client' ? 'ابحث عن دوائك' : 'لوحة الصيدلية'}</strong>
              <span>{role === 'client' ? 'نتائج أقرب صيدلية مع بيانات الحجز.' : 'كل الطلبات والمخزون في مكان واحد.'}</span>
              <div className="auth-preview-line"><i /><i /><i /></div>
            </div>
          </div>
          <div className="auth-benefits">
            <span><Check size={14} /> عرض سريع</span>
            <span><Check size={14} /> بيانات وهمية</span>
          </div>
        </aside>
      </div>
    </div>
  );
}

function LocationPicker({ coordinates, onChange }: { coordinates: Coordinates; onChange: (coordinates: Coordinates) => void }) {
  const mapElement = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const marker = useRef<L.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  const initialCoordinates = useRef(coordinates);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!mapElement.current || map.current) return;

    const nextMap = L.map(mapElement.current).setView(
      [initialCoordinates.current.latitude, initialCoordinates.current.longitude],
      13,
    );
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
    }).addTo(nextMap);

    const nextMarker = L.marker(
      [initialCoordinates.current.latitude, initialCoordinates.current.longitude],
      { draggable: true },
    ).addTo(nextMap);
    const updateLocation = (latitude: number, longitude: number) => {
      onChangeRef.current({ latitude, longitude });
    };

    nextMarker.on('dragend', () => {
      const position = nextMarker.getLatLng();
      updateLocation(position.lat, position.lng);
    });
    nextMap.on('click', (event) => {
      nextMarker.setLatLng(event.latlng);
      updateLocation(event.latlng.lat, event.latlng.lng);
    });

    map.current = nextMap;
    marker.current = nextMarker;
    window.setTimeout(() => nextMap.invalidateSize(), 100);

    return () => {
      nextMap.remove();
      map.current = null;
      marker.current = null;
    };
  }, []);

  const locateMe = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((position) => {
      const nextCoordinates = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
      onChange(nextCoordinates);
      map.current?.flyTo([nextCoordinates.latitude, nextCoordinates.longitude], 15);
      marker.current?.setLatLng([nextCoordinates.latitude, nextCoordinates.longitude]);
    });
  };

  return (
    <div className="auth-location">
      <div className="auth-location-head">
        <span><Navigation size={15} /> تحديد الموقع على الخريطة</span>
        <button type="button" onClick={locateMe}><MapPin size={14} /> موقعي الحالي</button>
      </div>
      <div ref={mapElement} className="auth-map" />
      <small>{coordinates.latitude.toFixed(5)}, {coordinates.longitude.toFixed(5)}</small>
    </div>
  );
}
