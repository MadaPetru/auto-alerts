import { createElement, type ReactNode } from 'react';
import { View } from 'react-native';

export type IconName =
  | 'search-outline'
  | 'car-outline'
  | 'notifications-outline'
  | 'person-outline'
  | 'stats-chart-outline'
  | 'shield-checkmark-outline'
  | 'car-sport-outline';

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function glyph(name: IconName): ReactNode {
  switch (name) {
    case 'search-outline':
      return [
        createElement('circle', { key: 'c', cx: 11, cy: 11, r: 6.5, ...stroke }),
        createElement('path', { key: 'p', d: 'M16.2 16.2 20.5 20.5', ...stroke }),
      ];
    case 'car-outline':
    case 'car-sport-outline':
      return [
        createElement('path', { key: 'b', d: 'M4.5 15.5 6.2 10h11.6l1.7 5.5', ...stroke }),
        createElement('path', { key: 'r', d: 'M3.5 15.5h17v3.2h-17z', ...stroke }),
        createElement('circle', { key: 'l', cx: 7.2, cy: 18.7, r: 1.3, ...stroke }),
        createElement('circle', { key: 'rr', cx: 16.8, cy: 18.7, r: 1.3, ...stroke }),
      ];
    case 'notifications-outline':
      return [
        createElement('path', {
          key: 'b',
          d: 'M6.2 9.2a5.8 5.8 0 0 1 11.6 0c0 6.2 2.4 6.4 2.4 8.3H3.8c0-1.9 2.4-2.1 2.4-8.3Z',
          ...stroke,
        }),
        createElement('path', { key: 'c', d: 'M10 20.2a2 2 0 0 0 4 0', ...stroke }),
      ];
    case 'person-outline':
      return [
        createElement('circle', { key: 'h', cx: 12, cy: 8, r: 3.2, ...stroke }),
        createElement('path', { key: 'b', d: 'M5.2 19.5c1.4-3.3 3.8-5 6.8-5s5.4 1.7 6.8 5', ...stroke }),
      ];
    case 'stats-chart-outline':
      return [
        createElement('path', { key: 'a', d: 'M6 18V11', ...stroke }),
        createElement('path', { key: 'b', d: 'M12 18V6', ...stroke }),
        createElement('path', { key: 'c', d: 'M18 18v-5', ...stroke }),
      ];
    case 'shield-checkmark-outline':
      return [
        createElement('path', {
          key: 's',
          d: 'M12 3.4 19.2 6v5.4c0 4.4-3 7.3-7.2 8.4-4.2-1.1-7.2-4-7.2-8.4V6L12 3.4Z',
          ...stroke,
        }),
        createElement('path', { key: 'k', d: 'M8.8 12.1 11 14.3 15.4 9.8', ...stroke }),
      ];
  }
}

export function Icon({
  name,
  size = 24,
  color,
}: {
  name: IconName;
  size?: number;
  color: string;
}) {
  return (
    <View
      style={{ width: size, height: size }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {createElement(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          color,
          'aria-hidden': true,
          focusable: false,
        },
        glyph(name),
      )}
    </View>
  );
}
