module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
      // Design tokens (kept in sync with src/styles/design-tokens.css)
      colors: {
        primary: '#6C63FF',
        'primary-dark': '#3B35D6',
        accent: '#00E5FF',
        success: '#34D399',
        warning: '#FFB020',
        danger: '#FF4D4F',
        bg: '#0B0E14',
        surface: '#0F1724',
        'surface-2': 'rgba(255,255,255,0.03)',
        muted: '#94A3B8',
        'border-subtle': 'rgba(255,255,255,0.06)'
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial'],
      },
      spacing: {
        '1': '8px',
        '2': '16px',
        '3': '24px',
        '4': '32px',
        '5': '40px'
      },
      borderRadius: {
        sm: '6px',
        md: '12px',
        lg: '18px',
        pill: '999px'
      },
      boxShadow: {
        soft: '0 8px 30px rgba(0,0,0,0.6)',
        glow: '0 6px 28px rgba(108,99,255,0.18)'
      }
        'lg': '16px'
      },
      boxShadow: {
        'soft': '0 6px 20px rgba(0,0,0,0.08)'
      }
    }
  },
  plugins: []
};
