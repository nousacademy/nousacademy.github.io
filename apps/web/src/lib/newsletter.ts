import { PUBLIC_BUTTONDOWN_USERNAME } from '$env/static/public';

export const BUTTONDOWN_USERNAME = PUBLIC_BUTTONDOWN_USERNAME.trim();

export const BUTTONDOWN_ACTION = `https://buttondown.com/api/emails/embed-subscribe/${encodeURIComponent(BUTTONDOWN_USERNAME)}`;
