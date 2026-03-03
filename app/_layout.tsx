import "./global.css"
import { Stack } from "expo-router";
import { Provider } from "react-redux";
import {persistor, store} from '../store/index'
import { PersistGate } from "redux-persist/integration/react";
import { Text } from "react-native";

export default function RootLayout() {
  return (
  <Provider store={store}>
    <PersistGate loading={<Text>Loading...</Text>} persistor={persistor}>
      <Stack screenOptions={{headerShown:false}}>
        <Stack.Screen
          name="index"
          options={{headerShown:false}}
        />
        <Stack.Screen
          name="splash"
          options={{headerShown:false}}
        />
      </Stack>
    </PersistGate>
  </Provider>
  )
}
