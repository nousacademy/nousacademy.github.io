import { writable } from 'svelte/store';

/** Mobile navigation drawer state, toggled by the header menu button. */
export const mobileSidebarOpen = writable(false);
