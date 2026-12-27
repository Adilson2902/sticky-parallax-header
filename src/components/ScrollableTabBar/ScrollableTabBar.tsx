import React from 'react';
import {
  Animated,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native';
import { frameFor, indicator, offsetFor, keyOf, labelOf, Frame } from './tabGeometry';
import styles from './ScrollableTabBar.styles';
import type { Tab } from 'react-native-sticky-parallax-header';

const UNDERLINE_PADDING = 20;

export type ScrollableTabBarProps = {
  tabs: Tab[];
  activeTab: number;
  goToPage: (index: number) => void;
  scrollValue: Animated.Value;
  tabTextStyle: StyleProp<TextStyle>;
  tabTextActiveStyle: StyleProp<TextStyle>;
  tabTextContainerStyle: StyleProp<ViewStyle>;
  tabTextContainerActiveStyle: StyleProp<ViewStyle>;
  tabsContainerBackgroundColor?: string;
  tabWrapperStyle?: StyleProp<ViewStyle>;
  tabsContainerStyle?: StyleProp<ViewStyle>;
  tabUnderlineColor?: string | null;
  tabsContainerHorizontalPadding?: number;
};
type State = {
  frames: Record<string, Frame>;
  viewport: number;
  content: number;
};

class ScrollableTabBar extends React.PureComponent<ScrollableTabBarProps, State> {
  state: State = { frames: {}, viewport: 0, content: 0 };
  scrollView: ScrollView | null = null;

  componentDidUpdate(prev: ScrollableTabBarProps, previous: State) {
    const { activeTab, tabs } = this.props;
    if (!tabs[activeTab]) return;
    const key = keyOf(tabs[activeTab], activeTab);
    const changed = prev.activeTab !== activeTab;
    if (
      changed ||
      previous.frames[key] !== this.state.frames[key] ||
      previous.viewport !== this.state.viewport ||
      previous.content !== this.state.content
    ) {
      this.scrollToTab(activeTab, changed);
    }
  }

  scrollToTab = (page: number, animated = true) => {
    const { frames, viewport, content } = this.state;
    const tab = this.props.tabs[page];
    if (!tab || !viewport || !content) return;
    const frame = frames[keyOf(tab, page)];
    if (frame) this.scrollView?.scrollTo({ x: offsetFor(frame, viewport, content), animated });
  };

  measure = (key: string, x: number, width: number) => {
    const frame = frameFor(x, width);
    if (!frame) return;
    this.setState(({ frames }) => {
      const old = frames[key];
      return old?.x === frame.x && old.width === frame.width
        ? null
        : { frames: { ...frames, [key]: frame } };
    });
  };

  select = (page: number) => {
    const { activeTab, tabs, goToPage } = this.props;
    if (!tabs[page]) return;
    if (activeTab === page) {
      this.scrollToTab(page);
      const repeat = tabs[page].onReselect;
      if (repeat) {
        repeat(page);
        return;
      }
    }
    goToPage(page);
  };

  renderIndicator() {
    const { tabUnderlineColor, tabs, scrollValue } = this.props;
    if (!tabUnderlineColor) return null;
    const geometry = indicator(tabs, this.state.frames, this.state.viewport);
    if (!geometry) return null;
    const { inputRange, left, width } = geometry;
    // A single page has no adjacent segment to interpolate.
    const position = (outputRange: number[]) =>
      inputRange.length === 1
        ? outputRange[0]
        : scrollValue.interpolate({ inputRange, outputRange, extrapolate: 'clamp' });
    return (
      <Animated.View
        accessible={false}
        pointerEvents="none"
        style={[
          styles.tabUnderlineStyles,
          {
            left: 0,
            width: position(width),
            backgroundColor: tabUnderlineColor,
            transform: [{ translateX: position(left) }],
          },
        ]}
      />
    );
  }

  render() {
    const {
      activeTab,
      tabs,
      tabTextStyle,
      tabTextActiveStyle,
      tabTextContainerStyle,
      tabTextContainerActiveStyle,
      tabsContainerBackgroundColor,
      tabWrapperStyle,
      tabsContainerStyle,
      tabsContainerHorizontalPadding,
    } = this.props;
    const padding = tabsContainerHorizontalPadding ?? UNDERLINE_PADDING;
    return (
      <View
        style={[styles.container, { backgroundColor: tabsContainerBackgroundColor }]}
        onLayout={(e) => this.setState({ viewport: e.nativeEvent.layout.width })}
      >
        <ScrollView
          style={styles.nestedStyle}
          contentContainerStyle={[
            styles.contentContainer,
            tabsContainerStyle,
            styles.noMargins,
            { paddingLeft: padding, paddingRight: padding },
          ]}
          ref={(view) => {
            this.scrollView = view;
          }}
          onContentSizeChange={(width) => this.setState({ content: width })}
          keyboardShouldPersistTaps="handled"
          horizontal
          bounces={false}
          showsHorizontalScrollIndicator={false}
        >
          {tabs.map((tab, page) => {
            const selected = page === activeTab;
            const key = keyOf(tab, page);
            const longPress = tab.onLongPress;
            return (
              <TouchableOpacity
                key={key}
                accessible
                testID={tab.testID}
                accessibilityLabel={labelOf(tab, page)}
                accessibilityHint={tab.accessibilityHint}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                style={[tabWrapperStyle, styles.noMargins, tab.buttonStyle]}
                hitSlop={tab.hitSlop}
                onLayout={(event) => {
                  const { x, width } = event.nativeEvent.layout;
                  this.measure(key, x, width);
                }}
                activeOpacity={0.9}
                onPress={() => this.select(page)}
                onLongPress={longPress ? () => longPress(page) : undefined}
              >
                <View
                  style={[
                    styles.tabContainer,
                    tabTextContainerStyle,
                    selected && tabTextContainerActiveStyle,
                  ]}
                >
                  {typeof tab.icon === 'function' ? tab.icon(selected) : tab.icon}
                  {tab.renderLabel ? (
                    tab.renderLabel(selected, page)
                  ) : tab.title ? (
                    <Text
                      numberOfLines={tab.numberOfLines}
                      allowFontScaling={tab.allowFontScaling}
                      maxFontSizeMultiplier={tab.maxFontSizeMultiplier}
                      style={[
                        styles.tabText,
                        tabTextStyle,
                        tab.labelStyle,
                        selected && tabTextActiveStyle,
                        selected && tab.selectedLabelStyle,
                      ]}
                    >
                      {tab.title}
                    </Text>
                  ) : null}
                  {tab.badge != null && tab.badge !== '' && (
                    <Text
                      style={[
                        {
                          marginHorizontal: 4,
                          paddingHorizontal: 6,
                          borderRadius: 8,
                          backgroundColor: '#233a61',
                          color: '#fff',
                          fontSize: 12,
                        },
                        tab.badgeStyle,
                      ]}
                    >
                      {tab.badge}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
          {this.renderIndicator()}
        </ScrollView>
      </View>
    );
  }
}
export default ScrollableTabBar;
