export const formatCurrency = (amount) => {
    if (isNaN(amount)) return "PKR 0";
    return `PKR ${parseFloat(amount).toLocaleString()}`;
};

export const formatPhoneNumber = (phoneNumber) => {
    if (!phoneNumber) return "";
    const cleaned = ('' + phoneNumber).replace(/\D/g, '');
    const match = cleaned.match(/^(\d{2,3})(\d{3})(\d{4})$/);
    if (match) {
        return `+${match[1]} ${match[2]} ${match[3]}`;
    }
    return phoneNumber;
};

export const capitalize = (text) => {
    if (!text) return "";
    return text.split(' ').map(s => s.charAt(0).toUpperCase() + s.substring(1).toLowerCase()).join(' ');
};

export const truncateText = (text, length = 30) => {
    if (!text || text.length <= length) return text;
    return text.substring(0, length) + "...";
};

export const formatDateTime = (date) => {
    if (!date) return "";
    const d = new Date(date);
    return `${d.toLocaleDateString()} • ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
};
