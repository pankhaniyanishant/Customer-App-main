import { Linking } from 'react-native';
import { API_URL } from './api';

// Legal pages are served by the backend at /legal (outside /api).
const ORIGIN = API_URL.replace(/\/api\/?$/, '');
export const PRIVACY_URL = `${ORIGIN}/legal/privacy-policy.pdf`;
export const TERMS_URL = `${ORIGIN}/legal/terms.pdf`;

export const openPrivacy = () => Linking.openURL(PRIVACY_URL);
export const openTerms = () => Linking.openURL(TERMS_URL);
