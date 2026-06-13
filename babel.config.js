const isDev = process.env.NODE_ENV === 'development';

module.exports = {
  presets: ['next/babel'],
  plugins: isDev ? ['@react-dev-inspector/babel-plugin'] : [],
};
