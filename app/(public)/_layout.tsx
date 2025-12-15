import { Stack } from 'expo-router';

export const unstable_settings = {
  initialRouteName: 'home',
};

export default function PublicLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#fdfdfd' },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen
        name="home"
      />
    </Stack>
  );
}

