import { Linking } from 'react-native';
import { API_ORIGIN } from './api';

// Legal pages are served by the backend at /legal (outside /api).
export const PRIVACY_URL = `${API_ORIGIN}/legal/privacy-policy.pdf`;
export const TERMS_URL = `${API_ORIGIN}/legal/terms.pdf`;

// Update this URL with your official GRUUTO YouTube demo video or channel link.
export const DEMO_YOUTUBE_URL = 'https://www.youtube.com/watch?v=CzCEd4WnEmw';

export const openPrivacy = () => Linking.openURL(PRIVACY_URL);
export const openTerms = () => Linking.openURL(TERMS_URL);
export const openDemo = () => Linking.openURL(DEMO_YOUTUBE_URL);
