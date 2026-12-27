import React, { ReactElement, ReactNode, VFC } from 'react';
import type { ImageSourcePropType, StyleProp, TextStyle, ViewStyle, Insets } from 'react-native';
import { AvatarHeader, TabbedHeader, DetailsHeader } from './predefinedComponents';
import {
  default as StickyParallaxHeaderComponent,
  StickyParallaxHeaderProps,
} from './StickyParallaxHeaderComponent';
import type {
  AvatarHeaderProps,
  TabbedHeaderProps,
  DetailsHeaderProps,
} from './predefinedComponents';

export type { AvatarHeaderProps };
export type { TabbedHeaderProps };
export type { DetailsHeaderProps };
export type { StickyParallaxHeaderProps };

export interface OnChangeTabArguments {
  from: number;
  i: number;
  ref: any;
}

export type MountedTabType = {
  i: number;
  ref: React.ReactElement | React.ReactFragment | null | undefined;
  from: number;
};

export interface Tab {
  /** Unique identity when the tab list can be reordered or renamed. */
  id?: string;
  testID?: string;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  /** A visible counter. Use badgeLabel for a spoken alternative, e.g. "3 unread". */
  badge?: string | number;
  badgeLabel?: string;
  badgeStyle?: StyleProp<TextStyle>;
  buttonStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  selectedLabelStyle?: StyleProp<TextStyle>;
  numberOfLines?: number;
  allowFontScaling?: boolean;
  maxFontSizeMultiplier?: number;
  /** Extra distance from each measured edge of the underline. */
  indicatorInset?: number;
  hitSlop?: Insets;
  onLongPress?: (index: number) => void;
  /** Overrides the default second tap on an already active tab. */
  onReselect?: (index: number) => void;
  renderLabel?: (active: boolean, index: number) => ReactNode;
  content: ReactElement;
  title?: string;
  icon?: ReactElement | ((isActive: boolean) => ReactElement);
}

export interface SharedPredefinedHeaderProps {
  backgroundColor?: string;
  backgroundImage?: StickyParallaxHeaderProps['backgroundImage'];
  bounces?: StickyParallaxHeaderProps['bounces'];
  horizontalScrollBounces?: StickyParallaxHeaderProps['horizontalScrollBounces'];
  contentContainerStyles?: StickyParallaxHeaderProps['contentContainerStyles'];
  headerHeight?: StickyParallaxHeaderProps['headerHeight'];
  headerSize?: StickyParallaxHeaderProps['headerSize'];
  keyboardShouldPersistTaps?: StickyParallaxHeaderProps['keyboardShouldPersistTaps'];
  onMomentumScrollBegin?: StickyParallaxHeaderProps['onMomentumScrollBegin'];
  onMomentumScrollEnd?: StickyParallaxHeaderProps['onMomentumScrollEnd'];
  parallaxHeight?: StickyParallaxHeaderProps['parallaxHeight'];
  refreshControl?: StickyParallaxHeaderProps['refreshControl'];
  scrollEvent?: StickyParallaxHeaderProps['scrollEvent'];
  scrollRef?: StickyParallaxHeaderProps['scrollRef'];
  snapStartThreshold?: StickyParallaxHeaderProps['snapStartThreshold'];
  snapStopThreshold?: StickyParallaxHeaderProps['snapStopThreshold'];
  snapToEdge?: StickyParallaxHeaderProps['snapToEdge'];
  snapValue?: StickyParallaxHeaderProps['snapValue'];
}

export interface IconProps {
  leftTopIcon?: (() => ReactElement) | ImageSourcePropType;
  leftTopIconOnPress?: () => void;
  rightTopIcon?: (() => ReactElement) | ImageSourcePropType;
  rightTopIconOnPress?: () => void;
}
export interface RenderBody {
  children?: ReactNode;
}

type Props = TabbedHeaderProps | AvatarHeaderProps | DetailsHeaderProps | StickyParallaxHeaderProps;

const StickyParallaxHeader: VFC<Props> = (props: Props) => {
  switch (props.headerType) {
    case 'TabbedHeader':
      return <TabbedHeader {...props} />;
    case 'AvatarHeader':
      return <AvatarHeader {...props} />;
    case 'DetailsHeader':
      return <DetailsHeader {...props} />;
    default:
      return <StickyParallaxHeaderComponent {...props} />;
  }
};

export default StickyParallaxHeader;
