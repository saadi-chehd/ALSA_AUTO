import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                alsa: {
                    black: '#07080a',
                    dark: '#0d0f14',
                    card: '#13161f',
                    steel: '#1e222d',
                    silver: '#c2c7d0',
                    copper: '#e2592d',
                    red: '#e61e2b',
                    'red-dark': '#b0121c',
                    amber: '#f59e0b',
                    blue: '#1D4ED8'
                },
            },
        },
    },

    plugins: [forms],
};
