import { Injectable } from '@angular/core';
export interface Course { id: number; title: string; description: string; teacher: string; direction: string; duration: string; level: string; price: number; }
const initial: Course[] = [
 {id:1,price:14900,title:'Frontend-разработка',description:'Изучите HTML, CSS и JavaScript, научитесь создавать адаптивные и современные веб-интерфейсы.',teacher:'Александр Иванов',direction:'Программирование',duration:'4 месяца',level:'Для начинающих'},
 {id:2,price:17900,title:'Python: от основ до проектов',description:'Освойте один из самых востребованных языков программирования и создайте свои первые приложения.',teacher:'Мария Смирнова',direction:'Программирование',duration:'5 месяцев',level:'Начальный'},
 {id:3,price:12900,title:'Графический дизайн',description:'Работа с композицией, типографикой и цветом. Практика в создании визуальных концепций.',teacher:'Екатерина Волкова',direction:'Дизайн',duration:'3 месяца',level:'Для начинающих'},
 {id:4,price:9900,title:'Основы цифрового маркетинга',description:'Продвижение проектов в интернете: стратегия, аналитика, контент и рекламные инструменты.',teacher:'Дмитрий Орлов',direction:'Маркетинг',duration:'2 месяца',level:'Начальный'},
 {id:5,price:15900,title:'UI/UX-дизайн интерфейсов',description:'Проектирование удобных цифровых продуктов: исследование, прототипирование и дизайн-системы.',teacher:'Анна Кузнецова',direction:'Дизайн',duration:'4 месяца',level:'Средний'},
 {id:6,price:19900,title:'Аналитика данных',description:'Научитесь работать с данными, находить закономерности и представлять результаты исследований.',teacher:'Илья Петров',direction:'Аналитика',duration:'6 месяцев',level:'Средний'}
];
@Injectable({providedIn:'root'}) export class CourseService {
 private key='top-academy-courses';
 getAll(): Course[] { try { const saved=localStorage.getItem(this.key); if (!saved) return initial; const rows=JSON.parse(saved) as Partial<Course>[]; return rows.map(c=>({...c,price:c.price!==undefined&&Number.isFinite(Number(c.price))?Number(c.price):initial.find(x=>x.id===c.id)?.price||12900})) as Course[]; } catch { return initial; } }
 get(id:number): Course|undefined { return this.getAll().find(c=>c.id===id); }
 add(course: Omit<Course,'id'>): void { const all=this.getAll(); all.unshift({...course,id:Date.now()}); this.save(all); }
 remove(id:number): void { this.save(this.getAll().filter(c=>c.id!==id)); }
 private save(courses:Course[]):void { localStorage.setItem(this.key,JSON.stringify(courses)); }
}
