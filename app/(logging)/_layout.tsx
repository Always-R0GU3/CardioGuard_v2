import { Stack } from "expo-router";

export default function LoggingLayout() {
  return (
  <Stack screenOptions={{headerShown:false}}>
    <Stack.Screen
      name="signin"
      options={{headerShown:false, title: ''}}
    />
    <Stack.Screen
      name="signup"
      options={{headerShown:false, title: ''}}
    />
    <Stack.Screen
      name="otpverification"
      options={{headerShown:false, title: ''}}
    />
  </Stack>
  )
}
