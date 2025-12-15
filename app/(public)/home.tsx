import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { useFonts } from 'expo-font';
import { Ionicons } from '@expo/vector-icons';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import { Sparkles, Users } from 'lucide-react-native';
import { useConversation } from '@elevenlabs/react-native';
import { Audio } from 'expo-av';
import { GlassView, GlassContainer, isLiquidGlassAvailable } from 'expo-glass-effect';

interface ModeCard {
  id: string;
  title: string;
  description: string;
  tag: string;
  buttonText: string;
  icon: React.ReactNode;
  color: string;
}

const modes: ModeCard[] = [
  {
    id: 'tutor',
    title: 'Tutor Mode',
    description: 'Learn grammar and vocabulary at your pace with Weave',
    tag: 'Beginner',
    buttonText: 'Start Lesson >',
    icon: <Sparkles size={20} color="#111" />,
    color: '#2749f8',
  },
  {
    id: 'roleplay',
    title: 'Roleplay Mode',
    description: 'Practice speaking in real-life conversations with Weave',
    tag: 'Popular',
    buttonText: 'Start Speaking >',
    icon: <Users size={20} color="#111" />,
    color: '#FF6B6B',
  },
];

// Check if glass effect is available
const isGlassAvailable = isLiquidGlassAvailable();

// Memoized Mode Card Component
const ModeCardComponent = React.memo(({ mode }: { mode: ModeCard }) => {
  const cardContent = (
    <>
      {/* Icon in top right */}
      <View className="absolute top-3 right-3">
        {mode.icon}
      </View>

      <View className="flex-1 pr-8">
        <Text className="text-xl font-bold text-primaryText mb-element-gap">
          {mode.title}
        </Text>
        <Text className="text-sm font-regular text-secondaryText mb-element-gap">
          {mode.description}
        </Text>
        <View className="flex-row items-center gap-3">
          <View className="bg-gray-100 rounded-full px-3 py-1">
            <Text className="text-body-sm font-medium text-secondaryText">
              {mode.tag}
            </Text>
          </View>
          <Pressable>
            <Text className="text-body font-medium text-primaryText">
              {mode.buttonText}
            </Text>
          </Pressable>
        </View>
      </View>
    </>
  );

  if (isGlassAvailable) {
    return (
      <GlassView
        style={[
          styles.glassCard,
          {
            borderRadius: 20,
            padding: 16,
            borderWidth: 1,
            borderColor: '#e5e7eb',
          },
        ]}
        glassEffectStyle="clear"
        tintColor={mode.color}
        isInteractive
      >
        {cardContent}
      </GlassView>
    );
  }

  return (
    <View className="bg-cardBackground rounded-card p-4 border border-gray-100 relative">
      {cardContent}
    </View>
  );
});

ModeCardComponent.displayName = 'ModeCardComponent';

// Memoized Bottom Navigation Component
const BottomNavigation = React.memo(({ activeTab }: { activeTab: string }) => {
  const isActive = (tab: string) => activeTab === tab;
  const activeColor = '#111';
  const inactiveColor = '#6b7280';

  const navContent = (
    <View className="flex-row justify-around items-center">
      <Pressable className="items-center py-2">
        <Ionicons name="mic" size={24} color={isActive('speak') ? activeColor : inactiveColor} />
        <Text className={`text-body-sm font-medium mt-1 ${isActive('speak') ? 'text-primaryText' : 'text-secondaryText'}`}>
          Speak
        </Text>
      </Pressable>
      <Pressable className="items-center py-2">
        <View className={`w-6 h-6 border-2 items-center justify-center ${isActive('vocab') ? 'border-black' : 'border-gray-400'}`}>
          <Text className={`text-xs font-bold ${isActive('vocab') ? 'text-primaryText' : 'text-secondaryText'}`}>
            A
          </Text>
        </View>
        <Text className={`text-body-sm font-medium mt-1 ${isActive('vocab') ? 'text-primaryText' : 'text-secondaryText'}`}>
          Vocab
        </Text>
      </Pressable>
      <Pressable className="items-center py-2">
        <Ionicons name="bar-chart" size={24} color={isActive('progress') ? activeColor : inactiveColor} />
        <Text className={`text-body-sm font-medium mt-1 ${isActive('progress') ? 'text-primaryText' : 'text-secondaryText'}`}>
          Progress
        </Text>
      </Pressable>
    </View>
  );

  if (isGlassAvailable) {
    return (
      <GlassView
        style={[
          styles.glassNav,
          {
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            borderTopWidth: 1,
            borderTopColor: '#e5e7eb',
            paddingHorizontal: 24,
            paddingTop: 8,
            paddingBottom: 32,
          },
        ]}
        glassEffectStyle="regular"
      >
        {navContent}
      </GlassView>
    );
  }

  return (
    <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-screen-x pt-2 pb-bottom-safe">
      {navContent}
    </View>
  );
});

BottomNavigation.displayName = 'BottomNavigation';

export default function HomeScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string>('speak');
  
  const initialMessageSent = useRef(false);
  const conversationRef = useRef<ReturnType<typeof useConversation> | null>(null);

  const [fontsLoaded] = useFonts({
    'GoogleSans-Bold': require('@/assets/fonts/GoogleSans-Bold.ttf'),
    'GoogleSans-Medium': require('@/assets/fonts/GoogleSans-Medium.ttf'),
    'GoogleSans-Regular': require('@/assets/fonts/GoogleSans-Regular.ttf'),
  });

  // Initialize ElevenLabs conversation
  const conversation = useConversation({
    onConnect: ({ conversationId }) => {
      // eslint-disable-next-line no-console
      console.log('✅ Connected to conversation:', conversationId);
    },
    onDisconnect: () => {
      // eslint-disable-next-line no-console
      console.log('❌ Disconnected from conversation');
      initialMessageSent.current = false; // Reset on disconnect
    },
    onError: (error, context) => {
      // eslint-disable-next-line no-console
      console.error('🚨 Conversation error:', error, context);
    },
    onStatusChange: ({ status }) => {
      // eslint-disable-next-line no-console
      console.log('📊 Conversation status:', status);
      
      // CRITICAL: Wait for "connected" status, then delay 2000ms before sending message
      if (status === 'connected' && !initialMessageSent.current) {
        setTimeout(() => {
          if (conversationRef.current && !initialMessageSent.current) {
            // eslint-disable-next-line no-console
            console.log('📤 Sending initial greeting message...');
            conversationRef.current.sendUserMessage('Hello');
            initialMessageSent.current = true;
          }
        }, 2000); // 2-second delay for WebRTC ICE gathering + agent join
      }
    },
    onAudio: (base64Audio: string) => {
      // eslint-disable-next-line no-console
      console.log('🔊 Audio chunk received, length:', base64Audio.length);
      // This confirms audio is being received from agent
    },
    onModeChange: ({ mode }) => {
      // eslint-disable-next-line no-console
      console.log('🎤 Conversation mode:', mode);
      // "speaking" = agent is talking, "listening" = waiting for user
    },
    onMessage: ({ message, source }) => {
      // eslint-disable-next-line no-console
      console.log(`💬 Message [${source}]:`, message);
    },
  });

  // Update conversation ref when conversation object changes
  useEffect(() => {
    conversationRef.current = conversation;
  }, [conversation]);

  // Configure iOS audio session for playback
  useEffect(() => {
    const configureAudio = async () => {
      try {
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
          shouldDuckAndroid: true,
        });
        // eslint-disable-next-line no-console
        console.log('🔊 Audio session configured');
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Failed to configure audio session:', error);
      }
    };
    void configureAudio();
  }, []);

  // Auto-start conversation when component mounts (only once)
  useEffect(() => {
    let isMounted = true;
    
    const startConversation = async () => {
      try {
        // eslint-disable-next-line no-console
        console.log('🚀 Starting conversation session...');
        await conversation.startSession({
          agentId: 'agent_3601kbf0rgekfv4thdn64q8kvvta',
        });
        // Keep microphone unmuted by default
        if (isMounted) {
          conversation.setMicMuted(false);
          // eslint-disable-next-line no-console
          console.log('🎤 Microphone unmuted');
        }
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error('❌ Failed to start conversation:', error);
      }
    };

    void startConversation();

    // Cleanup: end session when component unmounts
    return () => {
      isMounted = false;
      void conversation.endSession();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty deps - only run once on mount

  // Memoize header component
  const headerComponent = useMemo(
    () => {
      const headerContent = (
        <>
          <View className="flex-row items-center gap-2">
            <Text className="text-2xl">🇫🇷</Text>
            <Text className="text-body font-medium text-primaryText">Level 1</Text>
            <Ionicons name="chevron-down" size={16} color="#111" />
          </View>
          <View className="flex-row items-center gap-2">
            <FontAwesome5 name="fire-alt" size={20} color="#6b7280" />
            <Text className="text-body-sm font-medium text-secondaryText">0</Text>
          </View>
        </>
      );

      if (isGlassAvailable) {
        return (
          <GlassView
            style={[
              styles.glassHeader,
              {
                paddingHorizontal: 24,
                paddingVertical: 8,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              },
            ]}
            glassEffectStyle="clear"
            isInteractive
          >
            {headerContent}
          </GlassView>
        );
      }

      return (
        <View className="px-screen-x py-2 flex-row items-center justify-between">
          {headerContent}
        </View>
      );
    },
    []
  );

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <StatusBar style="dark" />
      
      {/* Header */}
      {headerComponent}

      {/* Content */}
      <View className="flex-1 px-screen-x pt-2">
        {/* Main Text */}
        <Text className="text-xl font-bold text-primaryText mb-4 text-center">
          Pick a mode below to get started!
        </Text>

        <ScrollView 
          className="flex-1" 
          showsVerticalScrollIndicator={false}
          contentContainerClassName="pb-[80px]"
        >
          {/* Mode Cards */}
          {isGlassAvailable ? (
            <GlassContainer spacing={12} style={{ gap: 12 }}>
              {modes.map((mode) => (
                <ModeCardComponent key={mode.id} mode={mode} />
              ))}
            </GlassContainer>
          ) : (
            <View className="gap-3">
              {modes.map((mode) => (
                <ModeCardComponent key={mode.id} mode={mode} />
              ))}
            </View>
          )}
        </ScrollView>
      </View>

      {/* Bottom Navigation */}
      <BottomNavigation activeTab={activeTab} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  glassCard: {
    position: 'relative',
  },
  glassNav: {
    // Styles handled inline
  },
  glassHeader: {
    // Styles handled inline
  },
});

