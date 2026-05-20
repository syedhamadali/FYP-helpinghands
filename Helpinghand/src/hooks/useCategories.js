import { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';

export const useCategories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = adminService.subscribeToCategories((data) => {
            // Usually we only want active categories for user selection
            const activeCategories = data.filter(c => c.active !== false);
            setCategories(activeCategories);
            setLoading(false);
        });

        return () => {
            if (typeof unsubscribe === 'function') {
                unsubscribe();
            }
        };
    }, []);

    return { categories, loading };
};
