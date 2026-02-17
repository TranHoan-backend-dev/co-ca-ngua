import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                "neo-red": "#BC5D58", // Muted Terra Cotta
                "neo-blue": "#5E748B", // Slate Blue
                "neo-green": "#7A8B78", // Sage Green
                "neo-yellow": "#D4A373", // Warm Oak/Gold
                "neo-wood-light": "#FAEDCD", // Light board wood
                "neo-wood-dark": "#6F4E37", // Coffee/Dark Wood frame
                "neo-ivory": "#FEFAE0",
            },
            backgroundImage: {
                "wood-pattern": "url('/wood-texture.png')", // Placeholder if we had one
            },
            boxShadow: {
                'inner-lg': 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.3)',
            }
        },
    },
    plugins: [],
};
export default config;
