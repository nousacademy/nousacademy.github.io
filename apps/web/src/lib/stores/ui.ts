import { writable } from 'svelte/store';

/** Mobile navigation drawer state, toggled by the header menu button. */
export const mobileSidebarOpen = writable(false);

/** Cart slide-over state, opened from the header cart button. */
export const cartOpen = writable(false);
