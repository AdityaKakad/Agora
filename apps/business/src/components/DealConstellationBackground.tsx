import React, { useEffect, useRef } from 'react';
import { View, Animated, Dimensions, Text } from 'react-native';
import Svg, { Circle, Rect, Polygon, Defs, LinearGradient, Stop, G } from 'react-native-svg';
import { getResponsiveStyle } from '../utils/responsive';

const { width, height } = Dimensions.get('window');
const responsive = getResponsiveStyle();

interface DealElement {
  x: number;
  y: number;
  type: 'percent' | 'dollar' | 'tag' | 'shape';
  animatedValue: Animated.Value;
  rotationValue: Animated.Value;
  size: 'small' | 'medium' | 'large';
}

export const DealConstellationBackground: React.FC = () => {
  const fadeAnimation = useRef(new Animated.Value(0)).current;
  const floatAnimation = useRef(new Animated.Value(0)).current;

  // Create deal elements scattered across the screen
  const getDealElements = () => {
    const elements: DealElement[] = [
      // Percentage symbols
      { x: width * 0.15, y: height * 0.2, type: 'percent', animatedValue: new Animated.Value(0), rotationValue: new Animated.Value(0), size: 'medium' },
      { x: width * 0.8, y: height * 0.15, type: 'percent', animatedValue: new Animated.Value(0), rotationValue: new Animated.Value(0), size: 'small' },
      { x: width * 0.25, y: height * 0.7, type: 'percent', animatedValue: new Animated.Value(0), rotationValue: new Animated.Value(0), size: 'large' },
      
      // Dollar signs
      { x: width * 0.9, y: height * 0.3, type: 'dollar', animatedValue: new Animated.Value(0), rotationValue: new Animated.Value(0), size: 'medium' },
      { x: width * 0.1, y: height * 0.6, type: 'dollar', animatedValue: new Animated.Value(0), rotationValue: new Animated.Value(0), size: 'small' },
      { x: width * 0.7, y: height * 0.8, type: 'dollar', animatedValue: new Animated.Value(0), rotationValue: new Animated.Value(0), size: 'medium' },
      
      // Tag shapes
      { x: width * 0.05, y: height * 0.4, type: 'tag', animatedValue: new Animated.Value(0), rotationValue: new Animated.Value(0), size: 'large' },
      { x: width * 0.6, y: height * 0.25, type: 'tag', animatedValue: new Animated.Value(0), rotationValue: new Animated.Value(0), size: 'medium' },
      { x: width * 0.85, y: height * 0.65, type: 'tag', animatedValue: new Animated.Value(0), rotationValue: new Animated.Value(0), size: 'small' },
      
      // Geometric shapes
      { x: width * 0.4, y: height * 0.1, type: 'shape', animatedValue: new Animated.Value(0), rotationValue: new Animated.Value(0), size: 'medium' },
      { x: width * 0.3, y: height * 0.9, type: 'shape', animatedValue: new Animated.Value(0), rotationValue: new Animated.Value(0), size: 'small' },
    ];

    // Add more elements for larger screens
    if (responsive.isDesktop) {
      elements.push(
        { x: width * 0.12, y: height * 0.8, type: 'percent', animatedValue: new Animated.Value(0), rotationValue: new Animated.Value(0), size: 'small' },
        { x: width * 0.95, y: height * 0.5, type: 'dollar', animatedValue: new Animated.Value(0), rotationValue: new Animated.Value(0), size: 'small' },
        { x: width * 0.5, y: height * 0.05, type: 'tag', animatedValue: new Animated.Value(0), rotationValue: new Animated.Value(0), size: 'medium' },
        { x: width * 0.75, y: height * 0.45, type: 'shape', animatedValue: new Animated.Value(0), rotationValue: new Animated.Value(0), size: 'small' }
      );
    }

    return elements;
  };

  const dealElements = getDealElements();

  useEffect(() => {
    // Fade in animation
    Animated.timing(fadeAnimation, {
      toValue: 1,
      duration: 2500,
      useNativeDriver: true,
    }).start();

    // Continuous floating animation
    const float = () => {
      Animated.sequence([
        Animated.timing(floatAnimation, {
          toValue: 1,
          duration: 4000,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnimation, {
          toValue: 0,
          duration: 4000,
          useNativeDriver: true,
        }),
      ]).start(() => float());
    };
    float();

    // Animate individual elements
    dealElements.forEach((element, index) => {
      const animateElement = () => {
        Animated.parallel([
          Animated.sequence([
            Animated.timing(element.animatedValue, {
              toValue: 1,
              duration: 2000 + (index * 300),
              useNativeDriver: true,
            }),
            Animated.timing(element.animatedValue, {
              toValue: 0.4,
              duration: 3000,
              useNativeDriver: true,
            }),
          ]),
          Animated.loop(
            Animated.timing(element.rotationValue, {
              toValue: 1,
              duration: 8000 + (index * 500),
              useNativeDriver: true,
            })
          ),
        ]).start(() => animateElement());
      };
      setTimeout(() => animateElement(), index * 400);
    });
  }, []);

  const getSizeMultiplier = (size: 'small' | 'medium' | 'large') => {
    switch (size) {
      case 'small': return 0.7;
      case 'medium': return 1;
      case 'large': return 1.4;
      default: return 1;
    }
  };

  const renderDealElement = (element: DealElement, index: number) => {
    const sizeMultiplier = getSizeMultiplier(element.size);
    const rotation = element.rotationValue.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '360deg'],
    });

    const translateY = floatAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: [0, -10],
    });

    switch (element.type) {
      case 'percent':
        return (
          <Animated.View
            key={index}
            style={{
              position: 'absolute',
              left: element.x,
              top: element.y,
              opacity: element.animatedValue,
              transform: [
                { rotate: rotation },
                { translateY },
              ],
            }}
          >
            <Text style={{
              fontSize: 24 * sizeMultiplier,
              color: '#4a90e2',
              fontWeight: 'bold',
              opacity: 0.6,
            }}>
              %
            </Text>
          </Animated.View>
        );

      case 'dollar':
        return (
          <Animated.View
            key={index}
            style={{
              position: 'absolute',
              left: element.x,
              top: element.y,
              opacity: element.animatedValue,
              transform: [
                { rotate: rotation },
                { translateY },
              ],
            }}
          >
            <Text style={{
              fontSize: 20 * sizeMultiplier,
              color: '#357abd',
              fontWeight: 'bold',
              opacity: 0.5,
            }}>
              $
            </Text>
          </Animated.View>
        );

      case 'tag':
        return (
          <Animated.View
            key={index}
            style={{
              position: 'absolute',
              left: element.x,
              top: element.y,
              opacity: element.animatedValue,
              transform: [
                { rotate: rotation },
                { translateY },
              ],
            }}
          >
            <Svg width={30 * sizeMultiplier} height={20 * sizeMultiplier}>
              <Defs>
                <LinearGradient id={`tagGradient${index}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <Stop offset="0%" stopColor="#4a90e2" stopOpacity="0.4" />
                  <Stop offset="100%" stopColor="#357abd" stopOpacity="0.2" />
                </LinearGradient>
              </Defs>
              <Polygon
                points={`0,0 ${25 * sizeMultiplier},0 ${30 * sizeMultiplier},${10 * sizeMultiplier} ${25 * sizeMultiplier},${20 * sizeMultiplier} 0,${20 * sizeMultiplier} ${5 * sizeMultiplier},${10 * sizeMultiplier}`}
                fill={`url(#tagGradient${index})`}
                stroke="#4a90e2"
                strokeWidth="1"
                strokeOpacity="0.3"
              />
              <Circle
                cx={8 * sizeMultiplier}
                cy={10 * sizeMultiplier}
                r={2 * sizeMultiplier}
                fill="#357abd"
                opacity="0.6"
              />
            </Svg>
          </Animated.View>
        );

      case 'shape':
        return (
          <Animated.View
            key={index}
            style={{
              position: 'absolute',
              left: element.x,
              top: element.y,
              opacity: element.animatedValue,
              transform: [
                { rotate: rotation },
                { translateY },
              ],
            }}
          >
            <Svg width={20 * sizeMultiplier} height={20 * sizeMultiplier}>
              <Defs>
                <LinearGradient id={`shapeGradient${index}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <Stop offset="0%" stopColor="#555555" stopOpacity="0.5" />
                  <Stop offset="100%" stopColor="#333333" stopOpacity="0.3" />
                </LinearGradient>
              </Defs>
              <Rect
                x="0"
                y="0"
                width={20 * sizeMultiplier}
                height={20 * sizeMultiplier}
                fill={`url(#shapeGradient${index})`}
                stroke="#666666"
                strokeWidth="1"
                strokeOpacity="0.4"
                rx={3 * sizeMultiplier}
              />
            </Svg>
          </Animated.View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={{ 
      position: 'absolute', 
      top: 0, 
      left: 0, 
      right: 0, 
      bottom: 0, 
      zIndex: 0,
      pointerEvents: 'none',
      backgroundColor: 'transparent'
    }}>
      <Animated.View style={{ opacity: fadeAnimation, flex: 1 }}>
        {dealElements.map((element, index) => renderDealElement(element, index))}
      </Animated.View>
    </View>
  );
}; 