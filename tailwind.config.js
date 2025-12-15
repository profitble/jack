const { hairlineWidth } = require('nativewind/theme');

module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: '#2749f8',
        primaryText: '#111',
        secondaryText: '#6b7280',
        background: '#fdfdfd',
        cardBackground: '#fff',
      },
      fontFamily: {
        'bold': ['GoogleSans-Bold'],
        'medium': ['GoogleSans-Medium'],
        'regular': ['GoogleSans-Regular'],
      },
      fontWeight: {
        regular: '400',
        medium: '500',
        bold: '700',
      },
      fontSize: {
        '2xs': '10px',
        'xs': '12px',
        'sm': '14px',
        // Semantic Typography Tokens
        'heading-xl': '48px',      // Main titles
        'heading-lg': '32px',      // Section headers
        'subheading': '18px',      // Taglines/Subtitles
        'button': '20px',          // Button text
        'body': '16px',            // Standard body text
        'body-sm': '14px',         // Small body text
      },
      spacing: {
        '3xs': '2px',
        '2xs': '4px',
        'xs': '6px',
        'sm': '8px',
        // Semantic Layout Tokens
        'screen-x': '24px',        // Horizontal screen padding
        'section-gap': '16px',     // Spacing between major sections/elements
        'element-gap': '8px',      // Spacing between related elements (text lines)
        'button-y': '14px',        // Vertical button padding
        'link-y': '8px',           // Vertical link padding (touch target)
        'bottom-safe': '32px',     // Bottom spacing above safe area
      },
      borderRadius: {
        'button': '9999px',        // Fully rounded buttons
        'card': '20px',            // Standard card border radius
      },
      minHeight: {
        'button': '50px',          // Minimum touch target size
      },
      borderWidth: {
        hairline: hairlineWidth(),
      }
    },
  },
  plugins: [],
}
