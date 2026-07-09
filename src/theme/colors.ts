const _dynamicOverrides: Record<string, string> = {};

const _defaults: Record<string, string> = {
  primary: '#2196F3',
  primaryDark: '#1976D2',
  primaryLight: '#64B5F6',
  secondary: '#FF9800',
  secondaryDark: '#F57C00',
  background: '#F5F5F5',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  text: '#212121',
  textSecondary: '#757575',
  textLight: '#BDBDBD',
  textOnPrimary: '#FFFFFF',
  error: '#F44336',
  success: '#4CAF50',
  warning: '#FFC107',
  info: '#2196F3',
  border: '#E0E0E0',
  divider: '#EEEEEE',
  disabled: '#9E9E9E',
  disabledBackground: '#E0E0E0',
  gradientStart: '#2196F3',
  gradientEnd: '#64B5F6',
  favorite: '#E91E63',
  rating: '#FFC107',
  admin: '#9C27B0',
  overlay: 'rgba(0,0,0,0.5)',
  shadow: 'rgba(0,0,0,0.1)',
};

const API_KEY_MAP: Record<string, string> = {
  color_primario: 'primary',
  color_secundario: 'secondary',
  color_admin: 'admin',
  color_header: 'header',
  color_bottom_tab: 'bottomTab',
};

export function applyColorOverrides(apiTheme: Record<string, string | undefined>) {
  for (const [apiKey, colorsKey] of Object.entries(API_KEY_MAP)) {
    const val = apiTheme[apiKey];
    if (val && colorsKey) {
      _dynamicOverrides[colorsKey] = val;
      (Colors as any)[colorsKey] = val;
    }
  }
}

export const Colors: Record<string, string> = { ..._defaults };
