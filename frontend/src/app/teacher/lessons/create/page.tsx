'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import styles from '../../teacher.module.css';

export default function CreateCourse() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    description: '',
    price: 0,
    categoryId: '',
  });
  const [categories, setCategories] = useState<{ id: string, name: string }[]>([]);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/categories`)
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(err => console.error(err));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = Cookies.get('access_token');
    
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/courses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
            ...formData,
            category: { id: formData.categoryId }
        }),
      });

      if (res.ok) {
        router.push('/teacher/lessons');
      } else {
        alert('ایجاد درس با خطا مواجه شد');
      }
    } catch (error) {
      console.error(error);
      alert('خطا در ایجاد درس');
    }
  };

  return (
    <div className={styles.card} style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h2>ایجاد درس جدید</h2>
      <form onSubmit={handleSubmit}>
        <div className={styles.formGroup}>
          <label className={styles.label}>عنوان درس</label>
          <input 
            type="text" 
            name="title" 
            className={styles.input} 
            value={formData.title} 
            onChange={handleChange} 
            required 
            placeholder="مثال: آموزش جامع ری‌اکت"
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>عنوان فرعی</label>
          <input 
            type="text" 
            name="subtitle" 
            className={styles.input} 
            value={formData.subtitle} 
            onChange={handleChange} 
            placeholder="توضیح کوتاه درباره درس"
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>دسته‌بندی</label>
          <select 
            name="categoryId" 
            className={styles.select} 
            value={formData.categoryId} 
            onChange={handleChange}
            required
          >
            <option value="">انتخاب دسته‌بندی</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>قیمت (تومان)</label>
          <input 
            type="number" 
            name="price" 
            className={styles.input} 
            value={formData.price} 
            onChange={handleChange} 
            min="0"
            step="1000"
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>توضیحات</label>
          <textarea 
            name="description" 
            className={styles.textarea} 
            value={formData.description} 
            onChange={handleChange} 
            placeholder="توضیحات کامل درس را اینجا بنویسید..."
          />
        </div>

        <button type="submit" className={styles.button}>ایجاد درس</button>
      </form>
    </div>
  );
}

