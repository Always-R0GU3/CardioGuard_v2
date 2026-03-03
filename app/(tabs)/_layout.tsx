import { Tabs } from "expo-router";
import TabBar from "@/components/common/TabBar";

export default function TabsLayout() {
  return (
  <Tabs 
      tabBar={props => <TabBar {...props} />}
    >
    <Tabs.Screen
      name="monitoringscreen"
      options={{
        headerShown:false,
        title: 'Monitoring'
    }}
    />
    <Tabs.Screen
      name="historyscreen"
      options={{
        headerShown:false,
        title: 'History'
    }}
    />
    <Tabs.Screen
      name="settingsscreen"
      options={{
        headerShown:false, 
        title: 'Settings'
    }}
    />
    
  </Tabs>
  )
}
