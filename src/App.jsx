import React, { useState, useEffect, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';

const DAYS = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
const CATEGORIES = ['Учеба', 'Спорт', 'Работа', 'Отдых'];

const App = () => {
  const [activities, setActivities] = useState(() => {
    const saved = localStorage.getItem('schedule_data');
    return saved ? JSON.parse(saved) : [];
  });

  // Состояние для формы добавления
  const [newAct, setNewAct] = useState({
    title: '',
    category: CATEGORIES[0],
    day: DAYS[0],
    startTime: '09:00',
    endTime: '10:00'
  });

  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('Все');

  useEffect(() => {
    localStorage.setItem('schedule_data', JSON.stringify(activities));
  }, [activities]);

  // Проверка на пересечение времени
  const checkOverlap = (added) => {
    return activities.some(act => {
      if (act.day !== added.day) return false;
      const s1 = act.startTime.replace(':', '');
      const e1 = act.endTime.replace(':', '');
      const s2 = added.startTime.replace(':', '');
      const e2 = added.endTime.replace(':', '');
      return s2 < e1 && s1 < e2;
    });
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newAct.title) return alert("Введите название!");
    if (newAct.startTime >= newAct.endTime) return alert("Время начала должно быть раньше конца");

    if (checkOverlap(newAct)) {
      alert("Внимание! Это время уже занято другим делом.");
      return;
    }

    setActivities([...activities, { ...newAct, id: uuidv4() }]);
    setNewAct({ ...newAct, title: '' }); // Очистить только название после добавления
  };

  const deleteAct = (id) => setActivities(activities.filter(a => a.id !== id));

  const filtered = activities.filter(a => 
    a.title.toLowerCase().includes(search.toLowerCase()) && 
    (filterCat === 'Все' || a.category === filterCat)
  );

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto', fontFamily: 'Arial' }}>
      <h2>🗓️ Конструктор расписания</h2>

      {/* Статистика */}
      <div style={{ background: '#f4f4f4', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
        <strong>Всего задач: {activities.length}</strong>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '30px' }}>
        
        {/* ЛЕВАЯ КОЛОНКА: ФОРМА И СПИСОК */}
        <section>
          <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '30px', padding: '15px', border: '1px solid #ddd' }}>
            <h4>Добавить занятие</h4>
            <input type="text" placeholder="Название..." value={newAct.title} onChange={e => setNewAct({...newAct, title: e.target.value})} />
            <select value={newAct.category} onChange={e => setNewAct({...newAct, category: e.target.value})}>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <select value={newAct.day} onChange={e => setNewAct({...newAct, day: e.target.value})}>
              {DAYS.map(d => <option key={d}>{d}</option>)}
            </select>
            <div style={{ display: 'flex', gap: '5px' }}>
              <input type="time" value={newAct.startTime} onChange={e => setNewAct({...newAct, startTime: e.target.value})} />
              <input type="time" value={newAct.endTime} onChange={e => setNewAct({...newAct, endTime: e.target.value})} />
            </div>
            <button type="submit" style={{ background: '#28a745', color: '#fff', border: 'none', padding: '8px', cursor: 'pointer' }}>Добавить в сетку</button>
          </form>

          <h4>Поиск и Фильтр</h4>
          <input type="text" placeholder="Искать..." style={{ width: '100%', marginBottom: '5px' }} onChange={e => setSearch(e.target.value)} />
          <select style={{ width: '100%' }} onChange={e => setFilterCat(e.target.value)}>
            <option>Все</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>

          <div style={{ marginTop: '20px' }}>
            {filtered.map(a => (
              <div key={a.id} style={{ fontSize: '14px', padding: '8px', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between' }}>
                <span>{a.title} ({a.day})</span>
                <button onClick={() => deleteAct(a.id)} style={{ color: 'red', border: 'none', background: 'none', cursor: 'pointer' }}>удалить</button>
              </div>
            ))}
          </div>
        </section>

        {/* ПРАВАЯ КОЛОНКА: СЕТКА НЕДЕЛИ */}
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px' }}>
          {DAYS.map(day => (
            <div key={day} style={{ border: '1px solid #eee', borderRadius: '4px', minHeight: '500px', background: '#fafafa' }}>
              <div style={{ background: '#333', color: '#fff', textAlign: 'center', padding: '5px', fontSize: '12px' }}>{day}</div>
              <div style={{ padding: '5px' }}>
                {activities.filter(a => a.day === day).sort((a,b) => a.startTime.localeCompare(b.startTime)).map(act => (
                  <div key={act.id} style={{ 
                    background: '#fff', borderLeft: '4px solid orange', padding: '8px', marginBottom: '8px', borderRadius: '3px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', fontSize: '12px' 
                  }}>
                    <div style={{ fontWeight: 'bold' }}>{act.startTime} - {act.endTime}</div>
                    <div>{act.title}</div>
                    <div style={{ color: '#888', fontSize: '10px' }}>{act.category}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>

      </div>
    </div>
  );
};

export default App;
