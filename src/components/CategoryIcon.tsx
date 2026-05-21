/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Utensils,
  ShoppingBag,
  Car,
  Clapperboard,
  Home,
  Zap,
  Activity,
  Coins,
  LucideProps,
} from 'lucide-react';

interface CategoryIconProps {
  name: string;
  className?: string;
  size?: number | string;
}

export default function CategoryIcon({ name, className, size }: CategoryIconProps) {
  const props = { className, size };
  switch (name) {
    case 'Utensils':
      return <Utensils {...props} />;
    case 'ShoppingBag':
      return <ShoppingBag {...props} />;
    case 'Car':
      return <Car {...props} />;
    case 'Clapperboard':
      return <Clapperboard {...props} />;
    case 'Home':
      return <Home {...props} />;
    case 'Zap':
      return <Zap {...props} />;
    case 'Activity':
      return <Activity {...props} />;
    case 'Coins':
    default:
      return <Coins {...props} />;
  }
}
