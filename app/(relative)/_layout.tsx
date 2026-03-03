import { Tabs } from "expo-router";
import TabBar from "@/components/common/TabBar";

export default function TabsLayout() {
  return (
  <Tabs 
      tabBar={props => <TabBar {...props} />}
    >
    <Tabs.Screen
      name="relativemonitorscreen"
      options={{
        headerShown:false,
        title: 'Monitor'
    }}
    />
    <Tabs.Screen
      name="relativealertsscreen"
      options={{
        headerShown:false,
        title: 'Alerts'
    }}
    />
    <Tabs.Screen
      name="relativesettingsscreen"
      options={{
        headerShown:false, 
        title: 'Settings'
    }}
    />
    
  </Tabs>
  )
}
