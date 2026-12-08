import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';

type Course = {
  id: number;
  title: string;
  description: string;
  teacher: string;
  direction: string;
  duration: string;
  level: string;
  price: number;
};
type PurchaseStatus = 'Оплачено' | 'Возврат';
type Purchase = {
  id: number;
  courseId: number;
  courseTitle: string;
  price: number;
  buyerName: string;
  email: string;
  paidAt: string;
  status: PurchaseStatus;
  method: string;
};

const COURSE_KEY = 'top-academy-courses';
const PURCHASE_KEY = 'top-academy-purchases';
const seed: Course[] = [
  { id: 1, title: 'Frontend-разработка', description: 'Изучите HTML, CSS и JavaScript, научитесь создавать адаптивные и современные веб-интерфейсы.', teacher: 'Александр Иванов', direction: 'Программирование', duration: '4 месяца', level: 'Для начинающих', price: 14900 },
  { id: 2, title: 'Python: от основ до проектов', description: 'Освойте один из самых востребованных языков программирования и создайте свои первые приложения.', teacher: 'Мария Смирнова', direction: 'Программирование', duration: '5 месяцев', level: 'Начальный', price: 17900 },
  { id: 3, title: 'Графический дизайн', description: 'Работа с композицией, типографикой и цветом. Практика в создании визуальных концепций.', teacher: 'Екатерина Волкова', direction: 'Дизайн', duration: '3 месяца', level: 'Для начинающих', price: 12900 },
  { id: 4, title: 'Основы цифрового маркетинга', description: 'Продвижение проектов в интернете: стратегия, аналитика, контент и рекламные инструменты.', teacher: 'Дмитрий Орлов', direction: 'Маркетинг', duration: '2 месяца', level: 'Начальный', price: 9900 },
  { id: 5, title: 'UI/UX-дизайн интерфейсов', description: 'Проектирование удобных цифровых продуктов: исследование, прототипирование и дизайн-системы.', teacher: 'Анна Кузнецова', direction: 'Дизайн', duration: '4 месяца', level: 'Средний', price: 15900 },
  { id: 6, title: 'Аналитика данных', description: 'Научитесь работать с данными, находить закономерности и представлять результаты исследований.', teacher: 'Илья Петров', direction: 'Аналитика', duration: '6 месяцев', level: 'Средний', price: 19900 },
];
const money = (value: number) => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(value);
const dateTime = (value: string) => new Date(value).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' });

function readCourses(): Course[] {
  try {
    const saved = localStorage.getItem(COURSE_KEY);
    if (!saved) return seed;
    const parsed = JSON.parse(saved) as Partial<Course>[];
    return parsed.map((course) => { const storedPrice = Number(course.price); return { ...course, price: course.price !== undefined && Number.isFinite(storedPrice) ? storedPrice : seed.find((item) => item.id === course.id)?.price || 12900 }; }) as Course[];
  } catch { return seed; }
}
function readPurchases(): Purchase[] {
  try { return JSON.parse(localStorage.getItem(PURCHASE_KEY) || '[]') as Purchase[]; }
  catch { return []; }
}
function useCourses() {
  const [courses, setCourses] = useState<Course[]>(readCourses);
  useEffect(() => { localStorage.setItem(COURSE_KEY, JSON.stringify(courses)); }, [courses]);
  return {
    courses,
    add: (course: Omit<Course, 'id'>) => setCourses((old) => [{ ...course, id: Date.now() }, ...old]),
    remove: (id: number) => setCourses((old) => old.filter((course) => course.id !== id)),
  };
}
function usePurchases() {
  const [purchases, setPurchases] = useState<Purchase[]>(readPurchases);
  useEffect(() => { localStorage.setItem(PURCHASE_KEY, JSON.stringify(purchases)); }, [purchases]);
  return {
    purchases,
    add: (purchase: Omit<Purchase, 'id' | 'paidAt' | 'status'>) => {
      const created: Purchase = { ...purchase, id: Date.now(), paidAt: new Date().toISOString(), status: 'Оплачено' };
      const next = [created, ...readPurchases()];
      localStorage.setItem(PURCHASE_KEY, JSON.stringify(next));
      setPurchases(next);
      return created;
    },
    toggleRefund: (id: number) => setPurchases((old) => old.map((purchase) => purchase.id === id ? { ...purchase, status: purchase.status === 'Оплачено' ? 'Возврат' : 'Оплачено' } : purchase)),
  };
}
function symbol(direction: string) { return direction === 'Дизайн' ? '✧' : direction === 'Маркетинг' ? '◈' : direction === 'Аналитика' ? '⌁' : '⌘'; }

export default function App() {
  const store = useCourses();
  return <div className="react-courses-module"><Routes>
    <Route path="/courses" element={<Courses courses={store.courses} remove={store.remove} />} />
    <Route path="/courses/add" element={<Add add={store.add} />} />
    <Route path="/courses/:id/buy" element={<Checkout courses={store.courses} />} />
    <Route path="/courses/:id" element={<Detail courses={store.courses} />} />
    <Route path="/payment-success/:id" element={<PaymentSuccess />} />
    <Route path="/admin" element={<Admin courses={store.courses} remove={store.remove} />} />
    <Route path="*" element={<Navigate to="/courses" replace />} />
  </Routes></div>;
}

function Card({ course, remove }: { course: Course; remove?: (id: number) => void }) {
  return <article className="course-card"><div className="card-top"><div className={'course-icon ' + course.direction.toLowerCase()}>{symbol(course.direction)}</div><span className="tag">{course.direction}</span></div>
    <h3>{course.title}</h3><p>{course.description}</p><div className="course-meta"><span>◷ {course.duration}</span><span>♙ {course.teacher}</span></div>
    <div className="course-card-bottom"><strong className="course-price">{money(course.price)}</strong><div className="card-actions"><Link to={`/courses/${course.id}`} className="card-link">Подробнее <b>↗</b></Link>{remove && <button className="delete-btn" onClick={() => { if (window.confirm(`Удалить курс «${course.title}»?`)) remove(course.id); }}>Удалить</button>}</div></div>
  </article>;
}
function Courses({ courses, remove }: { courses: Course[]; remove: (id: number) => void }) {
  const [search, setSearch] = useState('');
  const [direction, setDirection] = useState('Все направления');
  const filtered = useMemo(() => courses.filter((course) => (direction === 'Все направления' || course.direction === direction) && (course.title + ' ' + course.teacher + ' ' + course.description).toLowerCase().includes(search.toLowerCase())), [courses, search, direction]);
  return <><section className="page-heading"><span className="eyebrow">БАЗА ЗНАНИЙ</span><h1>Каталог <em>курсов</em></h1><p>Выбери направление и найди программу, которая подходит именно тебе.</p></section>
    <section className="catalog-tools"><label className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Поиск по названию или преподавателю..." /></label><select value={direction} onChange={(event) => setDirection(event.target.value)}><option>Все направления</option>{['Программирование', 'Дизайн', 'Маркетинг', 'Аналитика'].map((item) => <option key={item}>{item}</option>)}</select><span className="result-count">Найдено: <b>{filtered.length}</b></span></section>
    <section className="course-grid catalog-grid">{filtered.map((course) => <Card key={course.id} course={course} remove={remove} />)}{!filtered.length && <div className="empty-state"><span>⌕</span><h3>Ничего не найдено</h3><p>Попробуй изменить запрос или фильтр.</p></div>}</section></>;
}
function Detail({ courses }: { courses: Course[] }) {
  const { id } = useParams(); const course = courses.find((item) => item.id === Number(id));
  if (!course) return <div className="empty-state"><h2>Курс не найден</h2><Link to="/courses" className="btn primary">Вернуться в каталог</Link></div>;
  return <><Link to="/courses" className="back-link">← Назад к каталогу</Link><section className="detail-layout"><div className="detail-main"><span className="eyebrow">{course.direction}</span><h1>{course.title}</h1><p className="detail-lead">{course.description}</p><div className="detail-block"><h2>О курсе</h2><p>Эта программа поможет системно освоить направление, закрепить знания на практике и получить навыки, которые можно применять в учебных и реальных проектах.</p></div><div className="detail-block"><h2>Чему вы научитесь</h2><ul><li>Разбираться в ключевых инструментах и понятиях направления</li><li>Применять знания на практических задачах</li><li>Создавать собственные проекты и развивать портфолио</li></ul></div></div>
    <aside className="detail-aside"><div className="detail-icon">✦</div><span className="eyebrow">ИНФОРМАЦИЯ О КУРСЕ</span>{[['Преподаватель', course.teacher], ['Направление', course.direction], ['Продолжительность', course.duration], ['Уровень', course.level]].map(([label, value]) => <div className="info-row" key={label}><span>{label}</span><b>{value}</b></div>)}<div className="detail-price">{money(course.price)}</div><Link to={`/courses/${course.id}/buy`} className="btn primary full">Купить курс</Link></aside></section></>;
}
function Add({ add }: { add: (course: Omit<Course, 'id'>) => void }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', teacher: '', direction: '', duration: '', level: 'Для начинающих', price: '12900' });
  function change(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) { setForm({ ...form, [event.target.name]: event.target.value }); }
  function submit(event: FormEvent) { event.preventDefault(); add({ ...form, price: Number(form.price) }); navigate('/courses'); }
  return <><section className="page-heading"><span className="eyebrow">РАСШИРЯЙ КАТАЛОГ</span><h1>Добавить <em>курс</em></h1><p>Заполни информацию о программе обучения.</p></section><form className="form-card" onSubmit={submit}><div className="form-grid">
    <label className="field wide">Название курса<input name="title" value={form.title} onChange={change} required minLength={3} placeholder="Например, Основы веб-разработки" /></label>
    <label className="field">Преподаватель<input name="teacher" value={form.teacher} onChange={change} required placeholder="Имя и фамилия" /></label>
    <label className="field">Направление<select name="direction" value={form.direction} onChange={change} required><option value="" disabled>Выбери направление</option>{['Программирование', 'Дизайн', 'Маркетинг', 'Аналитика'].map((item) => <option key={item}>{item}</option>)}</select></label>
    <label className="field">Продолжительность<input name="duration" value={form.duration} onChange={change} required placeholder="Например, 3 месяца" /></label>
    <label className="field">Уровень<select name="level" value={form.level} onChange={change}><option>Для начинающих</option><option>Средний</option><option>Продвинутый</option></select></label>
    <label className="field">Цена курса, ₽<input name="price" type="number" min="0" step="100" value={form.price} onChange={change} required /></label>
    <label className="field wide">Описание<textarea name="description" value={form.description} onChange={change} required minLength={15} rows={5} placeholder="Расскажи, чему научится студент..." /></label>
  </div><div className="form-footer"><Link to="/courses" className="btn ghost">Отмена</Link><button className="btn primary" type="submit">＋ Добавить курс</button></div></form></>;
}
function Checkout({ courses }: { courses: Course[] }) {
  const { id } = useParams(); const navigate = useNavigate(); const { add } = usePurchases(); const course = courses.find((item) => item.id === Number(id));
  const [buyerName, setBuyerName] = useState(''); const [email, setEmail] = useState(''); const [method, setMethod] = useState('Банковская карта (демо)'); const [done, setDone] = useState(false);
  if (!course) return <div className="empty-state"><h2>Курс не найден</h2><Link to="/courses" className="btn primary">В каталог</Link></div>;
  function pay(event: FormEvent) { event.preventDefault(); const purchase = add({ courseId: course!.id, courseTitle: course!.title, price: course!.price, buyerName, email, method }); setDone(true); navigate(`/payment-success/${purchase.id}`); }
  return <><Link to={`/courses/${course.id}`} className="back-link">← Вернуться к курсу</Link><section className="page-heading"><span className="eyebrow">ОФОРМЛЕНИЕ ЗАКАЗА</span><h1>Покупка <em>курса</em></h1><p>Заполни данные — оплата будет имитирована в демонстрационном режиме.</p></section><div className="checkout-layout"><form className="form-card checkout-form" onSubmit={pay}><h2>Данные покупателя</h2><label className="field">Имя и фамилия<input value={buyerName} onChange={(event) => setBuyerName(event.target.value)} required minLength={2} placeholder="Иван Иванов" /></label><label className="field">Электронная почта<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="student@example.com" /></label><label className="field">Способ оплаты<select value={method} onChange={(event) => setMethod(event.target.value)}><option>Банковская карта (демо)</option><option>СБП (демо)</option><option>Промокод / тестовая оплата</option></select></label><div className="demo-notice"><b>Тестовая оплата</b><span>Это учебная имитация. Реальные деньги не списываются, реквизиты карты не запрашиваются.</span></div><button className="btn primary full" type="submit">Сымитировать оплату · {money(course.price)}</button></form><aside className="detail-aside order-summary"><span className="eyebrow">ВАШ ЗАКАЗ</span><h3>{course.title}</h3><div className="info-row"><span>Преподаватель</span><b>{course.teacher}</b></div><div className="info-row"><span>Длительность</span><b>{course.duration}</b></div><div className="order-total"><span>К оплате</span><b>{money(course.price)}</b></div></aside></div></>;
}
function PaymentSuccess() {
  const { id } = useParams(); const purchase = readPurchases().find((item) => item.id === Number(id));
  if (!purchase) return <div className="empty-state"><h2>Покупка не найдена</h2><Link to="/courses" className="btn primary">В каталог</Link></div>;
  return <section className="success-card"><div className="success-mark">✓</div><span className="eyebrow">ДЕМО-ОПЛАТА ЗАВЕРШЕНА</span><h1>Покупка <em>успешна!</em></h1><p>Курс «{purchase.courseTitle}» добавлен в список приобретений.</p><div className="success-details"><div><span>Покупатель</span><b>{purchase.buyerName}</b></div><div><span>Сумма</span><b>{money(purchase.price)}</b></div><div><span>Номер заказа</span><b>#{purchase.id}</b></div></div><div className="hero-actions"><Link className="btn primary" to="/courses">Вернуться к курсам</Link><Link className="btn ghost" to="/admin">Панель администратора</Link></div><small>Демонстрационная операция: настоящего списания средств не было.</small></section>;
}
function Admin({ courses, remove }: { courses: Course[]; remove: (id: number) => void }) {
  const { purchases, toggleRefund } = usePurchases(); const [tab, setTab] = useState<'purchases' | 'students' | 'courses'>('purchases');
  const paid = purchases.filter((purchase) => purchase.status === 'Оплачено');
  const revenue = paid.reduce((sum, purchase) => sum + purchase.price, 0);
  const students = Array.from(new Map<string, { name: string; email: string; count: number }>(purchases.map((purchase) => [purchase.email.toLowerCase(), { name: purchase.buyerName, email: purchase.email, count: purchases.filter((item) => item.email.toLowerCase() === purchase.email.toLowerCase() && item.status === 'Оплачено').length }] as const)).values());
  return <div className="admin-page"><section className="admin-heading"><div><span className="eyebrow">УПРАВЛЕНИЕ ПЛАТФОРМОЙ</span><h1>Панель <em>администратора</em></h1><p>Статистика и управление продажами Академии TOP.</p></div><span className="admin-demo-badge">● ДЕМО-РЕЖИМ</span></section>
    <div className="admin-stats"><div className="admin-stat"><span>Выручка от успешных оплат</span><b>{money(revenue)}</b><small>Без учёта возвратов</small></div><div className="admin-stat"><span>Покупки</span><b>{purchases.length}</b><small>{paid.length} успешных · {purchases.length - paid.length} возвратов</small></div><div className="admin-stat"><span>Покупатели</span><b>{students.length}</b><small>Уникальные email</small></div><div className="admin-stat"><span>Курсы в каталоге</span><b>{courses.length}</b><small>Доступны для покупки</small></div></div>
    <div className="admin-panel"><div className="admin-tabs"><button className={tab === 'purchases' ? 'selected' : ''} onClick={() => setTab('purchases')}>Покупки <span>{purchases.length}</span></button><button className={tab === 'students' ? 'selected' : ''} onClick={() => setTab('students')}>Студенты <span>{students.length}</span></button><button className={tab === 'courses' ? 'selected' : ''} onClick={() => setTab('courses')}>Курсы <span>{courses.length}</span></button></div>
      {tab === 'purchases' && <div className="table-wrap"><table className="admin-table"><thead><tr><th>Заказ</th><th>Покупатель</th><th>Курс</th><th>Сумма</th><th>Дата</th><th>Статус</th><th>Действие</th></tr></thead><tbody>{purchases.map((purchase) => <tr key={purchase.id}><td>#{purchase.id}</td><td><b>{purchase.buyerName}</b><small>{purchase.email}</small></td><td>{purchase.courseTitle}</td><td>{money(purchase.price)}</td><td>{dateTime(purchase.paidAt)}</td><td><span className={'status-pill ' + (purchase.status === 'Оплачено' ? 'paid' : 'refunded')}>{purchase.status}</span></td><td><button className="table-action" onClick={() => toggleRefund(purchase.id)}>{purchase.status === 'Оплачено' ? 'Оформить возврат' : 'Восстановить оплату'}</button></td></tr>)}</tbody></table>{!purchases.length && <div className="empty-state"><h3>Покупок пока нет</h3><p>Тестовые покупки появятся здесь после оформления курсов.</p><Link to="/courses" className="btn primary">Перейти в каталог</Link></div>}</div>}
      {tab === 'students' && <div className="table-wrap"><table className="admin-table"><thead><tr><th>Студент</th><th>Email</th><th>Активных покупок</th></tr></thead><tbody>{students.map((student) => <tr key={student.email}><td><b>{student.name}</b></td><td>{student.email}</td><td>{student.count}</td></tr>)}</tbody></table>{!students.length && <div className="empty-state"><h3>Студентов пока нет</h3><p>Здесь появятся покупатели после первой тестовой оплаты.</p></div>}</div>}
      {tab === 'courses' && <div className="admin-course-list">{courses.map((course) => <div className="admin-course-row" key={course.id}><div><b>{course.title}</b><small>{course.direction} · {course.teacher}</small></div><strong>{money(course.price)}</strong><button className="delete-btn" onClick={() => { if (window.confirm(`Удалить курс «${course.title}»?`)) remove(course.id); }}>Удалить</button></div>)}{!courses.length && <div className="empty-state">Курсов пока нет.</div>}<Link className="btn primary" to="/courses/add">＋ Добавить курс</Link></div>}
    </div><p className="admin-footnote">Панель демонстрационная: данные хранятся в LocalStorage этого браузера. Для реального запуска потребуются сервер, база данных, авторизация администратора и подключение платёжного провайдера.</p>
  </div>;
}
