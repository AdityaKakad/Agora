import React, { useEffect, useRef } from 'react';
import { View, Animated, Dimensions } from 'react-native';
import Svg, { Line, Circle, Defs, LinearGradient, Stop, G } from 'react-native-svg';
import { getResponsiveStyle } from '../utils/responsive';

const { width, height } = Dimensions.get('window');
const responsive = getResponsiveStyle();

interface ConnectionPoint {
  x: number;
  y: number;
  animatedValue: Animated.Value;
}

const AnimatedSvg = Animated.createAnimatedComponent(Svg);
const AnimatedG = Animated.createAnimatedComponent(G);

export const ConnectionWebBackground: React.FC = () => {
  const fadeAnimation = useRef(new Animated.Value(0)).current;
  const pulseAnimation = useRef(new Animated.Value(0)).current;

  // Create connection points scattered across the screen with depth layers
  // Adjust density based on screen size
  const getConnectionPoints = () => {
    const basePoints = [
      // Far background layer (smaller, more transparent)
      { x: width * 0.05, y: height * 0.1, animatedValue: new Animated.Value(0) },
      { x: width * 0.95, y: height * 0.15, animatedValue: new Animated.Value(0) },
      { x: width * 0.1, y: height * 0.9, animatedValue: new Animated.Value(0) },
      { x: width * 0.9, y: height * 0.85, animatedValue: new Animated.Value(0) },
      
      // Mid layer
      { x: width * 0.2, y: height * 0.3, animatedValue: new Animated.Value(0) },
      { x: width * 0.8, y: height * 0.35, animatedValue: new Animated.Value(0) },
      { x: width * 0.3, y: height * 0.7, animatedValue: new Animated.Value(0) },
      { x: width * 0.7, y: height * 0.65, animatedValue: new Animated.Value(0) },
      
      // Close layer (more prominent)
      { x: width * 0.4, y: height * 0.2, animatedValue: new Animated.Value(0) },
      { x: width * 0.6, y: height * 0.8, animatedValue: new Animated.Value(0) },
    ];

    // Add more points for larger screens
    if (responsive.isDesktop) {
      basePoints.push(
        { x: width * 0.15, y: height * 0.4, animatedValue: new Animated.Value(0) },
        { x: width * 0.85, y: height * 0.6, animatedValue: new Animated.Value(0) },
        { x: width * 0.25, y: height * 0.55, animatedValue: new Animated.Value(0) },
        { x: width * 0.75, y: height * 0.45, animatedValue: new Animated.Value(0) },
      );
    }

    return basePoints;
  };

  const connectionPoints = getConnectionPoints();

  // Define connections between points with depth layers
  const getConnections = () => {
    const baseConnections = [
      // Far layer connections
      [0, 1], [2, 3],
      // Mid layer connections
      [4, 5], [6, 7],
      // Close layer connections
      [8, 9],
      // Cross-layer connections for depth
      [0, 4], [1, 5], [2, 6], [3, 7], [4, 8], [5, 9]
    ];

    // Add more connections for desktop screens with additional points
    if (responsive.isDesktop && connectionPoints.length > 10) {
      baseConnections.push(
        [10, 11], [12, 13],  // New point connections
        [4, 10], [5, 11], [6, 12], [7, 13],  // Connect to mid layer
        [8, 10], [9, 13]  // Connect to close layer
      );
    }

    return baseConnections;
  };

  const connections = getConnections();

  useEffect(() => {
    // Fade in animation
    Animated.timing(fadeAnimation, {
      toValue: 1,
      duration: 2000,
      useNativeDriver: true,
    }).start();

    // Continuous pulse animation
    const pulse = () => {
      Animated.sequence([
        Animated.timing(pulseAnimation, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnimation, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: true,
        }),
      ]).start(() => pulse());
    };
    pulse();

    // Animate individual connection points
    connectionPoints.forEach((point, index) => {
      const animate = () => {
        Animated.sequence([
          Animated.timing(point.animatedValue, {
            toValue: 1,
            duration: 2000 + (index * 200),
            useNativeDriver: true,
          }),
          Animated.timing(point.animatedValue, {
            toValue: 0.3,
            duration: 2000,
            useNativeDriver: true,
          }),
        ]).start(() => animate());
      };
      setTimeout(() => animate(), index * 300);
    });
  }, []);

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
        <Svg width={width} height={height} style={{ position: 'absolute' }}>
          <Defs>
            {/* Far background layer gradients */}
            <LinearGradient id="farLineGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#222222" stopOpacity="0.3" />
              <Stop offset="50%" stopColor="#333333" stopOpacity="0.2" />
              <Stop offset="100%" stopColor="#222222" stopOpacity="0.1" />
            </LinearGradient>
            <LinearGradient id="farPulseGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#4a90e2" stopOpacity="0.2" />
              <Stop offset="100%" stopColor="#357abd" stopOpacity="0.1" />
            </LinearGradient>
            
            {/* Mid layer gradients */}
            <LinearGradient id="midLineGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#333333" stopOpacity="0.5" />
              <Stop offset="50%" stopColor="#444444" stopOpacity="0.4" />
              <Stop offset="100%" stopColor="#333333" stopOpacity="0.2" />
            </LinearGradient>
            <LinearGradient id="midPulseGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#4a90e2" stopOpacity="0.4" />
              <Stop offset="100%" stopColor="#357abd" stopOpacity="0.2" />
            </LinearGradient>
            
            {/* Close layer gradients */}
            <LinearGradient id="closeLineGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#444444" stopOpacity="0.8" />
              <Stop offset="50%" stopColor="#555555" stopOpacity="0.6" />
              <Stop offset="100%" stopColor="#444444" stopOpacity="0.4" />
            </LinearGradient>
            <LinearGradient id="closePulseGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#4a90e2" stopOpacity="0.7" />
              <Stop offset="100%" stopColor="#357abd" stopOpacity="0.4" />
            </LinearGradient>
          </Defs>

          {/* Render connection lines */}
          {connections.map((connection, index) => {
            const startIdx = connection[0];
            const endIdx = connection[1];
            
            if (typeof startIdx !== 'number' || typeof endIdx !== 'number' || 
                startIdx >= connectionPoints.length || endIdx >= connectionPoints.length) {
              return null;
            }
            
            const start = connectionPoints[startIdx];
            const end = connectionPoints[endIdx];
            
            if (!start || !end) return null;
            
            // Determine depth layer based on point indices
            let strokeGradient = "url(#midLineGradient)";
            let strokeWidth = "1";
            if (startIdx < 4 || endIdx < 4) {
              strokeGradient = "url(#farLineGradient)";
              strokeWidth = "0.5";
            } else if (startIdx >= 8 || endIdx >= 8) {
              strokeGradient = "url(#closeLineGradient)";
              strokeWidth = "1.5";
            }
            
            return (
              <AnimatedG key={index} opacity={pulseAnimation}>
                <Line
                  x1={start.x}
                  y1={start.y}
                  x2={end.x}
                  y2={end.y}
                  stroke={strokeGradient}
                  strokeWidth={strokeWidth}
                  strokeDasharray="5,10"
                />
              </AnimatedG>
            );
          })}

          {/* Render connection points */}
          {connectionPoints.map((point, index) => {
            // Determine depth layer based on point index
            let fillGradient = "url(#midPulseGradient)";
            let radius = "2.5";
            let pulseRadius = "7";
            let strokeOpacity = "0.3";
            
            if (index < 4) {
              // Far layer
              fillGradient = "url(#farPulseGradient)";
              radius = "1.5";
              pulseRadius = "5";
              strokeOpacity = "0.2";
            } else if (index >= 8) {
              // Close layer
              fillGradient = "url(#closePulseGradient)";
              radius = "3.5";
              pulseRadius = "10";
              strokeOpacity = "0.5";
            }
            
            return (
              <AnimatedG key={index} opacity={point.animatedValue}>
                <Circle
                  cx={point.x}
                  cy={point.y}
                  r={radius}
                  fill={fillGradient}
                />
                <AnimatedG opacity={pulseAnimation}>
                  <Circle
                    cx={point.x}
                    cy={point.y}
                    r={pulseRadius}
                    fill="none"
                    stroke="#4a90e2"
                    strokeWidth="1"
                    strokeOpacity={strokeOpacity}
                  />
                </AnimatedG>
              </AnimatedG>
            );
          })}
        </Svg>
      </Animated.View>
    </View>
  );
}; 