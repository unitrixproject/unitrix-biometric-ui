import { isDevMode } from '@angular/core';

// TODO: replace with the real deployed dashboard-backend URL once it exists.
const PRODUCTION_API_BASE_URL = 'https://unitrix-dashboard-backend.onrender.com';

export const API_BASE_URL = isDevMode() ? 'http://localhost:8100' : PRODUCTION_API_BASE_URL;
