"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../utils/api';

interface Category {
    id: string;
    name: string;
    description: string;
}

export default function CategoriesSection() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/categories')
            .then((res) => {
                if (Array.isArray(res.data)) {
                    setCategories(res.data.slice(0, 8)); // Show top 8
                }
            })
            .catch((err) => console.error("Failed to fetch categories", err))
            .finally(() => setLoading(false));
    }, []);

    if (loading || categories.length === 0) return null;

    return (
        <section className="section" style={{ background: 'white' }}>
            <div className="container">
                <h2 className="text-center mb-8" style={{ fontSize: '2rem', fontWeight: 'bold' }}>دسته‌بندی‌های برتر</h2>
                
                <div className="grid grid-cols-2 grid-cols-4">
                    {categories.map((category) => (
                        <Link 
                            key={category.id} 
                            href={`/lessons?category=${category.id}`}
                            className="card"
                            style={{ 
                                padding: '2rem', 
                                textAlign: 'center', 
                                textDecoration: 'none',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: '1rem',
                                transition: 'transform 0.2s',
                            }}
                        >
                            <div style={{ 
                                width: '3.5rem', 
                                height: '3.5rem', 
                                background: 'rgba(37, 99, 235, 0.1)', 
                                color: 'var(--primary)',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '1.5rem'
                            }}>
                                {/* Placeholder icon based on first letter */}
                                {category.name[0].toUpperCase()}
                            </div>
                            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, margin: 0, color: 'var(--text-main)' }}>
                                {category.name}
                            </h3>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
