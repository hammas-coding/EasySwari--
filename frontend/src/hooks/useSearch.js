import { useState, useMemo, useCallback } from 'react';

export const useSearch = (data, searchKeys) => {
    const [searchQuery, setSearchQuery] = useState('');

    const filteredData = useMemo(() => {
        if (!searchQuery) return data;

        const lowerQuery = searchQuery.toLowerCase();
        return data.filter(item => {
            return searchKeys.some(key => {
                const value = item[key];
                if (typeof value === 'string') {
                    return value.toLowerCase().includes(lowerQuery);
                }
                return false;
            });
        });
    }, [data, searchQuery, searchKeys]);

    const handleSearch = useCallback((query) => {
        setSearchQuery(query);
    }, []);

    const clearSearch = useCallback(() => {
        setSearchQuery('');
    }, []);

    return {
        searchQuery,
        filteredData,
        handleSearch,
        clearSearch,
        setSearchQuery
    };
};
