import { useState, useCallback } from 'react';

export const useRefresh = (refreshCallback) => {
    const [refreshing, setRefreshing] = useState(false);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        if (refreshCallback) {
            try {
                await refreshCallback();
            } catch (error) {
                console.error("Refresh error:", error);
            }
        }
        setRefreshing(false);
    }, [refreshCallback]);

    return {
        refreshing,
        onRefresh
    };
};
