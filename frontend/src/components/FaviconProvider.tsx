'use client';

import { useEffect } from 'react';
import api from '../utils/api';

export default function FaviconProvider() {
    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const response = await api.get('/school/settings');
                const settings = response.data || {};
                
                if (settings.faviconUrl) {
                    const faviconUrl = api.defaults.baseURL?.replace('/api', '') + settings.faviconUrl;
                    
                    // Update favicon
                    let link: HTMLLinkElement | null = document.querySelector("link[rel~='icon']");
                    if (!link) {
                        link = document.createElement('link');
                        link.rel = 'icon';
                        document.getElementsByTagName('head')[0].appendChild(link);
                    }
                    link.href = faviconUrl;
                }
            } catch (error) {
                console.error('Failed to fetch settings for favicon:', error);
            }
        };

        fetchSettings();
    }, []);

    return null;
}

