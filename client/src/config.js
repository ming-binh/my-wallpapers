const DEFAULT_API_URL = "http://localhost:5000/api/wallpapers";

export const API_BASE_URL = import.meta.env.VITE_API_URL || DEFAULT_API_URL;
export const API_ROOT_URL = API_BASE_URL.replace(/\/api\/wallpapers$/, "");
