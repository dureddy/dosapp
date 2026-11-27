import React from 'react';

import ArrowRight from 'lucide-react-native/icons/arrow-right';
import Building2 from 'lucide-react-native/icons/building-2';
import CheckCircle2 from 'lucide-react-native/icons/check-circle-2';
import Circle from 'lucide-react-native/icons/circle';
import Languages from 'lucide-react-native/icons/languages';
import MapPin from 'lucide-react-native/icons/map-pin';
import Search from 'lucide-react-native/icons/search';
import TriangleAlert from 'lucide-react-native/icons/triangle-alert';
import Truck from 'lucide-react-native/icons/truck';
import Warehouse from 'lucide-react-native/icons/warehouse';
import X from 'lucide-react-native/icons/x';

export type AppIconName =
  | 'arrow-right'
  | 'building'
  | 'close'
  | 'languages'
  | 'location'
  | 'search'
  | 'selected'
  | 'truck'
  | 'unselected'
  | 'warehouse'
  | 'warning';

interface AppIconProps {
  name: AppIconName;
  size?: number;
  color: string;
  strokeWidth?: number;
}

const iconComponents = {
  'arrow-right': ArrowRight,
  building: Building2,
  close: X,
  languages: Languages,
  location: MapPin,
  search: Search,
  selected: CheckCircle2,
  truck: Truck,
  unselected: Circle,
  warehouse: Warehouse,
  warning: TriangleAlert,
};

export default function AppIcon({
  name,
  size = 24,
  color,
  strokeWidth = 2,
}: AppIconProps) {
  const IconComponent = iconComponents[name];

  return (
    <IconComponent
      size={size}
      color={color}
      strokeWidth={strokeWidth}
    />
  );
}