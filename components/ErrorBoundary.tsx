import React, { useEffect } from 'react';
import { ErrorBoundary as ReactErrorBoundary } from 'react-error-boundary';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import * as Sentry from '@sentry/react-native';

function clearMemory() {
  const array = new Array(100).fill('dummy');
  array.length = 0;
  if (global.gc) {
    global.gc();
  }
}

function ErrorFallback({ error, resetErrorBoundary }: { error: Error, resetErrorBoundary: () => void }) {
  useEffect(() => {
    try {
      void SplashScreen.hideAsync();
    } catch (e) {
    }
  }, []);

  const handleReset = () => {
    try {
      clearMemory();
      resetErrorBoundary();
    } catch (e) {
      setTimeout(() => {
        throw new Error('Force reload');
      }, 100);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <StatusBar style="dark" />
      <View className="flex-1 items-center justify-center px-screen-x">
        <View className="mb-6">
          <FontAwesome5 name="exclamation-circle" size={48} color="#2749f8" />
        </View>
        <Text className="text-heading-lg font-bold text-center mb-4 text-primaryText">
          Something Went Wrong
      </Text>
        <Text className="text-body text-center mb-8 text-secondaryText">
          Please try again.
      </Text>
      <Pressable
          className="w-full rounded-button items-center justify-center bg-primary py-button-y min-h-button"
        onPress={handleReset}
      >
          <Text className="text-button text-white font-bold">
          Try Again
        </Text>
      </Pressable>
    </View>
    </SafeAreaView>
  );
}

export function ErrorBoundary({ children }: { children: React.ReactNode }) {
  return (
    <ReactErrorBoundary
      FallbackComponent={ErrorFallback}
      onError={(error, errorInfo) => {
        try {
          console.warn('Error caught by boundary:', error.message);
          console.warn('Error info:', errorInfo);
          
          Sentry.captureException(error, {
            contexts: {
              react: {
                componentStack: errorInfo.componentStack
              }
            }
          });
        } catch (e) {
        }
      }}
      onReset={() => {
        try {
          clearMemory();
        } catch (e) {
        }
      }}
    >
      {children}
    </ReactErrorBoundary>
  );
}
