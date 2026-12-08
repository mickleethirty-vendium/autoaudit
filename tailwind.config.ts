import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        white: '#FAF9F6', black: '#0B0F1A',
        slate: {50:'#F0EEE9',100:'#E7EBE6',200:'#CAD4D0',300:'#A1B3AF',400:'#607370',500:'#526764',600:'#405653',700:'#304541',800:'#203632',900:'#152824',950:'#0B0F1A'},
        brand: {teal:'#0F5C63',cloud:'#F0EEE9',amber:'#E8A838',ink:'#0B0F1A'},
      },
    },
  },
  plugins: [],
};
export default config;
